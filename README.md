# SEOScope — Website SEO Analyzer

A full-stack **React (Vite + Tailwind CSS)** and **Express (JavaScript)** application that crawls a website's pages, calculates an SEO score (`0–100`), and generates a page-by-page report explaining **why the score was given** and **why each improvement is better**.

## Project Structure

```text
Task/
├── server/   # Express API, SSRF guard, rate limiter, bot protection, crawler & SEO scorer
└── client/   # React + Vite + Tailwind CSS dashboard
```

## Security Practices Included

- **Rate Limiting (`server/middleware/rateLimiter.js`):** Limits `/api/analyze` to 10 requests per 15 minutes per IP.
- **Bot Protection (`server/middleware/botGuard.js`):** Hidden honeypot field (`companyFax`), `User-Agent` validation, and strict payload bounds.
- **SSRF Protection (`server/services/ssrfGuard.js`):** Blocks `localhost`, `.local`/`.internal`, embedded credentials, non-HTTP(S) protocols, and private/loopback/cloud-metadata IP ranges (including manual redirect re-validation in `crawler.js`).
- **HTTP Hardening (`server/index.js`):** `helmet` security headers, strict `cors` origin (`http://localhost:5173`), and `10kb` JSON body limit.

## Setup & Running Locally

### 1. Install dependencies (already installed if you ran setup)

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Start the Express backend (port `5001`)

```bash
cd server
npm run dev
```

### 3. Start the React frontend (port `5173`)

In a second terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser, enter a public website URL, and click **Send**.
