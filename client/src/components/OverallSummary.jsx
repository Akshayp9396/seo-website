import { ShieldCheck, FileText, Map, Gauge, Lightbulb, CheckCircle2, XCircle } from 'lucide-react';

function scoreColor(score) {
  if (score >= 85) return 'text-emerald-600 stroke-emerald-500';
  if (score >= 65) return 'text-amber-600 stroke-amber-500';
  return 'text-rose-600 stroke-rose-500';
}

function StatusBadge({ ok, label, icon: Icon }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
        ok
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-rose-50 text-rose-700 border-rose-200'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
    </div>
  );
}

export default function OverallSummary({ report }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (report.overallScore / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Score Ring + Target Info */}
        <div className="flex items-center gap-6">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`${scoreColor(report.overallScore)} transition-all duration-700`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">{report.overallScore}</span>
              <span className="text-xs font-semibold text-slate-500">Grade {report.grade}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Website SEO Report
            </p>
            <h2 className="text-xl font-bold text-slate-900 break-all">{report.targetUrl}</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span>
                <strong className="text-slate-900">{report.pagesAnalyzed}</strong> pages analyzed
              </span>
              <span className="inline-flex items-center gap-1">
                <Gauge className="w-4 h-4 text-slate-400" />
                Avg response: <strong className="text-slate-900">{report.avgTtfbMs} ms</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Site-wide technical badges */}
        <div className="flex flex-wrap gap-2">
          <StatusBadge ok={report.siteMeta.isHttps} label="HTTPS" icon={ShieldCheck} />
          <StatusBadge ok={report.siteMeta.hasRobotsTxt} label="robots.txt" icon={FileText} />
          <StatusBadge ok={report.siteMeta.hasSitemapXml} label="sitemap.xml" icon={Map} />
        </div>
      </div>

      {/* Top Site-Wide Recommendations */}
      {report.topRecommendations?.length > 0 && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Priority Improvements & Why They Matter</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {report.topRecommendations.map((rec) => (
              <div key={rec.label} className="bg-white p-3 rounded-lg border border-slate-200/70">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-slate-800">{rec.label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                    {rec.count} {rec.count === 1 ? 'page' : 'pages'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rec.whyThisIsBetter}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
