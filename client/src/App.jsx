import { useState } from 'react';
import { Sparkles, AlertCircle, Shield } from 'lucide-react';
import UrlForm from './components/UrlForm.jsx';
import OverallSummary from './components/OverallSummary.jsx';
import PageReportCard from './components/PageReportCard.jsx';

const API_BASE =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5001' : '');

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);

  const handleAnalyze = async (payload) => {
    setLoading(true);
    setError('');
    setReport(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to analyze this website.');
        return;
      }

      setReport(data);
    } catch {
      setError('Could not connect to the analysis server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg text-slate-900">SEOScope</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>Rate-limited & SSRF-protected</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Hero & URL Input */}
        <section className="text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Instant Website SEO Score & Page-by-Page Report
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            Enter any public website URL to crawl its pages, calculate an SEO score, and see
            exactly why each page received its rating—plus how to make it better.
          </p>

          <div className="pt-2">
            <UrlForm onAnalyze={handleAnalyze} loading={loading} />
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div className="max-w-3xl mx-auto bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-start gap-3 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Analysis could not be completed</p>
              <p className="text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-700">
              Crawling pages and evaluating SEO signals...
            </p>
            <p className="text-xs text-slate-500">This usually takes 3–8 seconds.</p>
          </div>
        )}

        {/* Results */}
        {report && !loading && (
          <section className="space-y-6">
            <OverallSummary report={report} />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Page-by-Page Breakdown ({report.pages.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Click any page to view full score reasoning
                </span>
              </div>

              <div className="space-y-3">
                {report.pages.map((page, index) => (
                  <PageReportCard key={page.url} page={page} defaultOpen={index === 0} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
