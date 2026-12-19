import * as cheerio from 'cheerio';

/**
 * Extracts structured SEO signals from raw HTML using Cheerio.
 */
export function analyzePageHtml(html, pageUrl) {
  const $ = cheerio.load(html);

  const title = $('title').first().text().trim();
  const metaDescription = $('meta[name="description"]').attr('content')?.trim() || '';
  const canonical = $('link[rel="canonical"]').attr('href')?.trim() || '';
  const viewport = $('meta[name="viewport"]').attr('content')?.trim() || '';
  const robotsMeta = $('meta[name="robots"]').attr('content')?.trim().toLowerCase() || '';

  const h1Elements = $('h1');
  const h1Count = h1Elements.length;
  const h1Text = h1Elements.first().text().trim();
  const h2Count = $('h2').length;

  // Open Graph & Structured Data
  const ogTitle = $('meta[property="og:title"]').attr('content')?.trim() || '';
  const ogDescription = $('meta[property="og:description"]').attr('content')?.trim() || '';
  const hasJsonLd = $('script[type="application/ld+json"]').length > 0;

  // Word count from visible body text
  const bodyClone = $('body').clone();
  bodyClone.find('script, style, noscript').remove();
  const bodyText = bodyClone.text().replace(/\s+/g, ' ').trim();
  const wordCount = bodyText ? bodyText.split(' ').length : 0;

  // Image alt attribute coverage
  const images = $('img');
  const totalImages = images.length;
  let imagesWithAlt = 0;
  images.each((_i, img) => {
    const alt = $(img).attr('alt');
    if (typeof alt === 'string' && alt.trim().length > 0) {
      imagesWithAlt += 1;
    }
  });

  // Internal vs external links
  let internalLinks = 0;
  let externalLinks = 0;
  let originHostname = '';
  try {
    originHostname = new URL(pageUrl).hostname;
  } catch {
    // ignore
  }

  $('a[href]').each((_i, el) => {
    const href = $(el).attr('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    try {
      const resolved = new URL(href, pageUrl);
      if (resolved.hostname === originHostname) internalLinks += 1;
      else externalLinks += 1;
    } catch {
      // ignore
    }
  });

  return {
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    canonical,
    hasViewport: viewport.length > 0,
    isNoIndex: robotsMeta.includes('noindex'),
    h1Count,
    h1Text,
    h2Count,
    hasOpenGraph: Boolean(ogTitle && ogDescription),
    hasJsonLd,
    wordCount,
    totalImages,
    imagesWithAlt,
    internalLinks,
    externalLinks,
  };
}
