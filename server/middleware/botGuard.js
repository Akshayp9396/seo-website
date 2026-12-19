/**
 * Bot & abuse protection middleware for /api/analyze.
 * 1. Checks a hidden honeypot field (`companyFax`) that humans never fill.
 * 2. Validates presence of a non-empty User-Agent header.
 * 3. Validates request body structure and URL length bounds.
 */
export function botGuard(req, res, next) {
  const userAgent = req.get('user-agent');
  if (!userAgent || userAgent.trim().length < 5) {
    return res.status(403).json({ error: 'Request blocked by security policy.' });
  }

  const { url, maxPages, companyFax } = req.body || {};

  // Honeypot check: bots often auto-fill every input field in a form
  if (typeof companyFax === 'string' && companyFax.trim().length > 0) {
    return res.status(403).json({ error: 'Automated submission detected.' });
  }

  if (typeof url !== 'string' || url.trim().length === 0) {
    return res.status(400).json({ error: 'Please provide a valid website URL.' });
  }

  if (url.trim().length > 2048) {
    return res.status(400).json({ error: 'URL exceeds maximum allowed length.' });
  }

  if (maxPages !== undefined) {
    const parsed = Number(maxPages);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 15) {
      return res.status(400).json({ error: 'maxPages must be an integer between 1 and 15.' });
    }
  }

  next();
}
