function getGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

/**
 * Evaluates a single page and produces:
 * - Numeric score (0–100)
 * - Category scores
 * - Detailed checks with "whyThisScore" and "whyThisIsBetter" explanations
 */
function scoreSinglePage(page, siteMeta) {
  const s = page.signals;
  const checks = [];

  // 1. Title Tag (12 pts)
  if (s.titleLength >= 30 && s.titleLength <= 60) {
    checks.push({
      id: 'title',
      category: 'On-Page & Meta',
      label: 'Title Tag',
      status: 'pass',
      pointsEarned: 12,
      maxPoints: 12,
      whyThisScore: `Title is ${s.titleLength} characters ("${s.title.slice(0, 50)}${s.title.length > 50 ? '...' : ''}"), which fits search result snippets cleanly.`,
      whyThisIsBetter: 'Keeping titles between 30–60 characters prevents Google from truncating your headline and maximizes click-through rate.',
    });
  } else if (s.titleLength > 0) {
    checks.push({
      id: 'title',
      category: 'On-Page & Meta',
      label: 'Title Tag',
      status: 'warn',
      pointsEarned: 6,
      maxPoints: 12,
      whyThisScore: `Title exists (${s.titleLength} chars) but is ${s.titleLength < 30 ? 'too short' : 'too long'}.`,
      whyThisIsBetter: 'A 30–60 character title gives search engines clear context without getting cut off in mobile or desktop SERPs.',
    });
  } else {
    checks.push({
      id: 'title',
      category: 'On-Page & Meta',
      label: 'Title Tag',
      status: 'fail',
      pointsEarned: 0,
      maxPoints: 12,
      whyThisScore: 'Missing <title> tag on this page (-12 pts).',
      whyThisIsBetter: 'The <title> tag is one of the strongest on-page ranking signals and is the main clickable headline shown in Google search results.',
    });
  }

  // 2. Meta Description (10 pts)
  if (s.metaDescriptionLength >= 110 && s.metaDescriptionLength <= 160) {
    checks.push({
      id: 'meta-desc',
      category: 'On-Page & Meta',
      label: 'Meta Description',
      status: 'pass',
      pointsEarned: 10,
      maxPoints: 10,
      whyThisScore: `Meta description is well-sized at ${s.metaDescriptionLength} characters.`,
      whyThisIsBetter: 'A 110–160 character meta description gives searchers a compelling summary, improving organic click-through rates.',
    });
  } else if (s.metaDescriptionLength > 0) {
    checks.push({
      id: 'meta-desc',
      category: 'On-Page & Meta',
      label: 'Meta Description',
      status: 'warn',
      pointsEarned: 5,
      maxPoints: 10,
      whyThisScore: `Meta description is ${s.metaDescriptionLength} chars (${s.metaDescriptionLength < 110 ? 'too brief' : 'may be truncated'}).`,
      whyThisIsBetter: 'Aiming for 110–160 characters ensures your full value proposition is visible without search engines auto-generating random snippets.',
    });
  } else {
    checks.push({
      id: 'meta-desc',
      category: 'On-Page & Meta',
      label: 'Meta Description',
      status: 'fail',
      pointsEarned: 0,
      maxPoints: 10,
      whyThisScore: 'No <meta name="description"> tag found (-10 pts).',
      whyThisIsBetter: 'Adding a clear meta description increases user trust and click-through rate from search results.',
    });
  }

  // 3. H1 & Heading Structure (13 pts)
  if (s.h1Count === 1 && s.h2Count > 0) {
    checks.push({
      id: 'headings',
      category: 'On-Page & Meta',
      label: 'Heading Hierarchy',
      status: 'pass',
      pointsEarned: 13,
      maxPoints: 13,
      whyThisScore: `Exactly 1 H1 tag and ${s.h2Count} H2 subheadings found.`,
      whyThisIsBetter: 'A single H1 supported by H2s helps both search crawlers and screen readers understand the page topic and structure.',
    });
  } else if (s.h1Count === 1) {
    checks.push({
      id: 'headings',
      category: 'On-Page & Meta',
      label: 'Heading Hierarchy',
      status: 'warn',
      pointsEarned: 9,
      maxPoints: 13,
      whyThisScore: '1 H1 tag found, but no H2 subheadings to structure the content.',
      whyThisIsBetter: 'Breaking sections with H2 tags improves scannability for users and helps search engines index subtopics.',
    });
  } else {
    checks.push({
      id: 'headings',
      category: 'On-Page & Meta',
      label: 'Heading Hierarchy',
      status: 'fail',
      pointsEarned: s.h1Count > 1 ? 5 : 0,
      maxPoints: 13,
      whyThisScore: s.h1Count === 0 ? 'Missing H1 heading (-13 pts).' : `Found ${s.h1Count} H1 tags; pages should have a single primary H1.`,
      whyThisIsBetter: 'Using one clear H1 per page establishes a single primary topic, avoiding diluted keyword relevance.',
    });
  }

  // 4. HTTP Status & Indexability (10 pts)
  if (page.status === 200 && !s.isNoIndex) {
    checks.push({
      id: 'status',
      category: 'Technical & Speed',
      label: 'HTTP Status & Indexability',
      status: 'pass',
      pointsEarned: 10,
      maxPoints: 10,
      whyThisScore: 'Returned HTTP 200 OK and allows search indexing.',
      whyThisIsBetter: 'Clean 200 OK responses ensure search engines can crawl and index the page without wasting crawl budget.',
    });
  } else {
    checks.push({
      id: 'status',
      category: 'Technical & Speed',
      label: 'HTTP Status & Indexability',
      status: 'fail',
      pointsEarned: 0,
      maxPoints: 10,
      whyThisScore: page.status !== 200 ? `Returned HTTP ${page.status} (-10 pts).` : 'Page has a noindex directive (-10 pts).',
      whyThisIsBetter: 'Live public pages should return 200 OK without noindex so they can appear in search results.',
    });
  }

  // 5. Server Response Time / TTFB (10 pts)
  if (page.ttfbMs <= 800) {
    checks.push({
      id: 'speed',
      category: 'Technical & Speed',
      label: 'Response Speed (TTFB)',
      status: 'pass',
      pointsEarned: 10,
      maxPoints: 10,
      whyThisScore: `Fast server response in ${page.ttfbMs} ms.`,
      whyThisIsBetter: 'Fast Time-to-First-Byte (<800 ms) improves Core Web Vitals, user retention, and Google crawl efficiency.',
    });
  } else if (page.ttfbMs <= 1800) {
    checks.push({
      id: 'speed',
      category: 'Technical & Speed',
      label: 'Response Speed (TTFB)',
      status: 'warn',
      pointsEarned: 5,
      maxPoints: 10,
      whyThisScore: `Moderate server response time (${page.ttfbMs} ms).`,
      whyThisIsBetter: 'Reducing server response under 800 ms (via caching or CDN) directly boosts page experience rankings.',
    });
  } else {
    checks.push({
      id: 'speed',
      category: 'Technical & Speed',
      label: 'Response Speed (TTFB)',
      status: 'fail',
      pointsEarned: 0,
      maxPoints: 10,
      whyThisScore: `Slow server response (${page.ttfbMs} ms, -10 pts).`,
      whyThisIsBetter: 'Slow TTFB delays everything else on the page and increases bounce rates on mobile networks.',
    });
  }

  // 6. Mobile Viewport & Canonical (10 pts)
  const techPts = (s.hasViewport ? 5 : 0) + (s.canonical ? 5 : 0);
  checks.push({
    id: 'mobile-canonical',
    category: 'Technical & Speed',
    label: 'Mobile Viewport & Canonical',
    status: techPts === 10 ? 'pass' : techPts === 5 ? 'warn' : 'fail',
    pointsEarned: techPts,
    maxPoints: 10,
    whyThisScore: `${s.hasViewport ? 'Viewport meta present' : 'Missing viewport meta'}; ${s.canonical ? 'canonical tag set' : 'missing canonical URL'}.`,
    whyThisIsBetter: 'A viewport tag ensures mobile-first indexing compatibility, while a canonical tag prevents duplicate-content penalties.',
  });

  // 7. Content Depth (10 pts)
  if (s.wordCount >= 300) {
    checks.push({
      id: 'content',
      category: 'Content & Media',
      label: 'Content Depth',
      status: 'pass',
      pointsEarned: 10,
      maxPoints: 10,
      whyThisScore: `Page contains ${s.wordCount} words, providing solid topical depth.`,
      whyThisIsBetter: 'Pages with 300+ meaningful words give search engines enough context to rank for relevant queries.',
    });
  } else if (s.wordCount >= 120) {
    checks.push({
      id: 'content',
      category: 'Content & Media',
      label: 'Content Depth',
      status: 'warn',
      pointsEarned: 5,
      maxPoints: 10,
      whyThisScore: `Relatively light content (${s.wordCount} words).`,
      whyThisIsBetter: 'Expanding helpful, original copy beyond 300 words helps avoid "thin content" classification.',
    });
  } else {
    checks.push({
      id: 'content',
      category: 'Content & Media',
      label: 'Content Depth',
      status: 'fail',
      pointsEarned: 0,
      maxPoints: 10,
      whyThisScore: `Thin content detected (${s.wordCount} words, -10 pts).`,
      whyThisIsBetter: 'Search engines struggle to rank pages with very little text; adding clear explanations improves relevance.',
    });
  }

  // 8. Image Alt Coverage (10 pts)
  if (s.totalImages === 0 || s.imagesWithAlt === s.totalImages) {
    checks.push({
      id: 'images',
      category: 'Content & Media',
      label: 'Image Alt Attributes',
      status: 'pass',
      pointsEarned: 10,
      maxPoints: 10,
      whyThisScore: s.totalImages === 0 ? 'No images requiring alt text.' : `All ${s.totalImages} images have descriptive alt text.`,
      whyThisIsBetter: 'Alt attributes improve accessibility for screen readers and help images rank in Google Image Search.',
    });
  } else {
    const ratio = s.imagesWithAlt / s.totalImages;
    const pts = Math.round(ratio * 10);
    checks.push({
      id: 'images',
      category: 'Content & Media',
      label: 'Image Alt Attributes',
      status: ratio >= 0.5 ? 'warn' : 'fail',
      pointsEarned: pts,
      maxPoints: 10,
      whyThisScore: `${s.totalImages - s.imagesWithAlt} of ${s.totalImages} images are missing alt text.`,
      whyThisIsBetter: 'Adding concise alt descriptions makes your site WCAG-accessible and gives crawlers image context.',
    });
  }

  // 9. Social & Structured Data + HTTPS (15 pts)
  const socialPts =
    (s.hasOpenGraph ? 5 : 0) +
    (s.hasJsonLd ? 5 : 0) +
    (siteMeta.isHttps ? 5 : 0);

  checks.push({
    id: 'social-schema',
    category: 'Social & Security',
    label: 'HTTPS, Open Graph & Schema',
    status: socialPts === 15 ? 'pass' : socialPts >= 10 ? 'warn' : 'fail',
    pointsEarned: socialPts,
    maxPoints: 15,
    whyThisScore: [
      siteMeta.isHttps ? 'HTTPS active' : 'Not using HTTPS',
      s.hasOpenGraph ? 'Open Graph tags present' : 'Missing Open Graph tags',
      s.hasJsonLd ? 'JSON-LD schema found' : 'No JSON-LD structured data',
    ].join(' · '),
    whyThisIsBetter: 'HTTPS is a confirmed ranking signal, Open Graph controls how links look when shared, and JSON-LD enables rich snippets.',
  });

  const totalScore = checks.reduce((sum, c) => sum + c.pointsEarned, 0);
  const failedOrWarn = checks.filter((c) => c.status !== 'pass');
  const passed = checks.filter((c) => c.status === 'pass');

  let verdict = 'Strong SEO foundation across on-page, technical, and content signals.';
  if (failedOrWarn.length > 0) {
    const topIssues = failedOrWarn.slice(0, 2).map((c) => c.label.toLowerCase());
    verdict = `Scored ${totalScore}/100. Main areas to improve: ${topIssues.join(' and ')}.`;
  }

  return {
    url: page.finalUrl || page.url,
    status: page.status,
    ttfbMs: page.ttfbMs,
    score: totalScore,
    grade: getGrade(totalScore),
    verdict,
    passedCount: passed.length,
    issueCount: failedOrWarn.length,
    metrics: {
      wordCount: s.wordCount,
      titleLength: s.titleLength,
      metaDescriptionLength: s.metaDescriptionLength,
      totalImages: s.totalImages,
      imagesWithAlt: s.imagesWithAlt,
      internalLinks: s.internalLinks,
    },
    checks,
  };
}

/**
 * Aggregates per-page scores into a full website SEO report.
 */
export function scoreWebsite({ targetUrl, siteMeta, analyzedPages }) {
  const pageReports = analyzedPages.map((p) => scoreSinglePage(p, siteMeta));

  const avgPageScore = Math.round(
    pageReports.reduce((sum, p) => sum + p.score, 0) / pageReports.length
  );

  // Small site-wide adjustment for robots.txt and sitemap.xml
  const siteBonus = (siteMeta.hasRobotsTxt ? 2 : -2) + (siteMeta.hasSitemapXml ? 3 : -3);
  const overallScore = Math.min(100, Math.max(0, avgPageScore + siteBonus));

  const avgTtfbMs = Math.round(
    pageReports.reduce((sum, p) => sum + p.ttfbMs, 0) / pageReports.length
  );

  // Find top recurring issues across all crawled pages
  const issueCounts = new Map();
  for (const page of pageReports) {
    for (const check of page.checks) {
      if (check.status !== 'pass') {
        const existing = issueCounts.get(check.label) || {
          label: check.label,
          count: 0,
          whyThisIsBetter: check.whyThisIsBetter,
        };
        existing.count += 1;
        issueCounts.set(check.label, existing);
      }
    }
  }

  const topRecommendations = Array.from(issueCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    targetUrl,
    analyzedAt: new Date().toISOString(),
    overallScore,
    grade: getGrade(overallScore),
    pagesAnalyzed: pageReports.length,
    avgTtfbMs,
    siteMeta: {
      isHttps: siteMeta.isHttps,
      hasRobotsTxt: siteMeta.hasRobotsTxt,
      hasSitemapXml: siteMeta.hasSitemapXml,
    },
    topRecommendations,
    pages: pageReports,
  };
}
