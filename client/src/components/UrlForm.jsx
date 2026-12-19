import { useState } from 'react';
import { Globe, Send, Loader2 } from 'lucide-react';

export default function UrlForm({ onAnalyze, loading }) {
  const [url, setUrl] = useState('');
  const [maxPages, setMaxPages] = useState(10);
  const [companyFax, setCompanyFax] = useState(''); // Honeypot field for bot protection
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setValidationError('Please enter a website URL (e.g., https://example.com).');
      return;
    }

    setValidationError('');
    onAnalyze({ url: trimmed, maxPages, companyFax });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1 flex items-center">
          <Globe className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter website URL (e.g., https://example.com)"
            disabled={loading}
            aria-label="Website URL"
            className="w-full pl-11 pr-4 py-3 text-slate-800 placeholder-slate-400 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-sm sm:text-base"
          />
        </div>

        {/* Honeypot field: hidden from real users, traps automated bots */}
        <input
          type="text"
          name="companyFax"
          value={companyFax}
          onChange={(e) => setCompanyFax(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="flex items-center gap-2">
          <select
            value={maxPages}
            onChange={(e) => setMaxPages(Number(e.target.value))}
            disabled={loading}
            aria-label="Max pages to crawl"
            className="px-3 py-3 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value={5}>Up to 5 pages</option>
            <option value={10}>Up to 10 pages</option>
            <option value={15}>Up to 15 pages</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium text-sm sm:text-base rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </div>

      {validationError && (
        <p className="mt-2 text-sm text-rose-600 px-2">{validationError}</p>
      )}
    </form>
  );
}
