import { Router } from 'express';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';
import { botGuard } from '../middleware/botGuard.js';
import { validatePublicUrl } from '../services/ssrfGuard.js';
import { crawlSite } from '../services/crawler.js';
import { analyzePageHtml } from '../services/analyzer.js';
import { scoreWebsite } from '../services/scorer.js';

const router = Router();

router.post('/', analyzeRateLimiter, botGuard, async (req, res) => {
  try {
    const { url, maxPages = 10 } = req.body;
    const safeLimit = Math.min(Math.max(Number(maxPages) || 10, 1), 15);

    const validated = await validatePublicUrl(url);
    if (!validated.ok) {
      return res.status(400).json({ error: validated.error });
    }

    const crawlResult = await crawlSite(validated.url, safeLimit);

    if (crawlResult.pages.length === 0) {
      return res.status(422).json({
        error: 'Could not retrieve any HTML pages from this website. It may be blocking automated requests or unreachable.',
      });
    }

    const analyzedPages = crawlResult.pages.map((page) => ({
      ...page,
      signals: analyzePageHtml(page.html, page.finalUrl),
    }));

    const report = scoreWebsite({
      targetUrl: validated.url.origin,
      siteMeta: crawlResult.siteMeta,
      analyzedPages,
    });

    return res.json(report);
  } catch (err) {
    console.error('Analyze error:', err.message);
    return res.status(500).json({
      error: 'Failed to analyze the website. Please verify the URL and try again.',
    });
  }
});

export default router;
