import * as cheerio from 'cheerio';
import pLimit from 'p-limit';
import { validatePublicUrl } from './ssrfGuard.js';

const FETCH_TIMEOUT_MS = 8000;
const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB cap per page
const MAX_REDIRECTS = 3;
const USER_AGENT = 'SEOScopeBot/1.0 (+https://localhost; educational-seo-audit)';

const SKIP_EXTENSIONS = /\.(pdf|jpg|jpeg|png|gif|webp|svg|ico|css|js|json|xml|zip|mp4|mp3|woff2?)$/i;

/**
 * Performs a safe HTTP GET with manual redirect validation (SSRF-safe),
 * strict timeout, and response size cap.
 */
async function safeFetch(targetUrl, redirectCount = 0) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const start = Date.now();

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location || redirectCount >= MAX_REDIRECTS) {
        return { ok: false, status: response.status, ttfbMs: Date.now() - start };
      }
      const nextUrl = new URL(location, targetUrl).toString();
      const check = await validatePublicUrl(nextUrl);
      if (!check.ok) {
        return { ok: false, status: 403, ttfbMs: Date.now() - start };
      }
      return safeFetch(check.url.toString(), redirectCount + 1);
    }

    const ttfbMs = Date.now() - start;
    const contentType = response.headers.get('content-type') || '';

    const reader = response.body?.getReader();
    if (!reader) {
      return { ok: true, status: response.status, contentType, text: '', finalUrl: targetUrl, ttfbMs };
    }

    const chunks = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_HTML_BYTES) {
        reader.cancel();
        break;
      }
      chunks.push(value);
    }

    const text = Buffer.concat(chunks).toString('utf8');
    return {
      ok: true,
      status: response.status,
      contentType,
      text,
      finalUrl: targetUrl,
      ttfbMs,
    };
  } catch {
    return { ok: false, status: 0, ttfbMs: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Checks robots.txt and sitemap.xml availability and extracts initial sitemap URLs.
 */
async function fetchSiteMeta(origin) {
  const [robotsRes, sitemapRes] = await Promise.all([
    safeFetch(`${origin}/robots.txt`),
    safeFetch(`${origin}/sitemap.xml`),
  ]);

  const hasRobotsTxt = robotsRes.ok && robotsRes.status === 200 && robotsRes.text.trim().length > 0;
  const hasSitemapXml =
    sitemapRes.ok &&
    sitemapRes.status === 200 &&
    (sitemapRes.text.includes('<urlset') || sitemapRes.text.includes('<sitemapindex'));

  const sitemapUrls = [];
  if (hasSitemapXml) {
    const $ = cheerio.load(sitemapRes.text, { xmlMode: true });
    $('url > loc').each((_i, el) => {
      const loc = $(el).text().trim();
      if (loc) sitemapUrls.push(loc);
    });
  }

  return {
    hasRobotsTxt,
    hasSitemapXml,
    isHttps: origin.startsWith('https://'),
    sitemapUrls: sitemapUrls.slice(0, 20),
  };
}

/**
 * Extracts normalized same-origin HTML links from a page.
 */
function extractInternalLinks(html, baseUrl, originHostname) {
  const $ = cheerio.load(html);
  const links = new Set();

  $('a[href]').each((_i, el) => {
    const href = $(el).attr('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      return;
    }
    try {
      const resolved = new URL(href, baseUrl);
      if (resolved.hostname !== originHostname) return;
      if (SKIP_EXTENSIONS.test(resolved.pathname)) return;
      resolved.hash = '';
      links.add(resolved.toString());
    } catch {
      // Ignore malformed hrefs
    }
  });

  return Array.from(links);
}

/**
 * Crawls up to `maxPages` internal HTML pages starting from the target URL.
 */
export async function crawlSite(startUrl, maxPages = 10) {
  const origin = startUrl.origin;
  const originHostname = startUrl.hostname;
  const siteMeta = await fetchSiteMeta(origin);

  const visited = new Set();
  const queue = [startUrl.toString(), ...siteMeta.sitemapUrls];
  const pages = [];
  const limit = pLimit(4);

  // Crawl homepage first to discover navigation links
  const firstUrl = queue.shift();
  visited.add(firstUrl);
  const homeRes = await safeFetch(firstUrl);

  if (homeRes.ok && homeRes.contentType.includes('text/html')) {
    pages.push({
      url: firstUrl,
      finalUrl: homeRes.finalUrl,
      status: homeRes.status,
      ttfbMs: homeRes.ttfbMs,
      html: homeRes.text,
    });
    const discovered = extractInternalLinks(homeRes.text, homeRes.finalUrl, originHostname);
    for (const link of discovered) {
      if (!visited.has(link)) queue.push(link);
    }
  }

  // Build unique batch up to maxPages
  const batch = [];
  for (const candidate of queue) {
    if (pages.length + batch.length >= maxPages) break;
    if (visited.has(candidate)) continue;
    try {
      const parsed = new URL(candidate);
      if (parsed.hostname !== originHostname) continue;
      visited.add(candidate);
      batch.push(candidate);
    } catch {
      // Skip invalid URL
    }
  }

  const results = await Promise.all(
    batch.map((url) =>
      limit(async () => {
        const res = await safeFetch(url);
        if (!res.ok || !res.contentType.includes('text/html')) return null;
        return {
          url,
          finalUrl: res.finalUrl,
          status: res.status,
          ttfbMs: res.ttfbMs,
          html: res.text,
        };
      })
    )
  );

  for (const item of results) {
    if (item) pages.push(item);
  }

  return { siteMeta, pages };
}
