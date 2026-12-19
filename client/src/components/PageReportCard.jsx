import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ExternalLink,
} from 'lucide-react';

function badgeStyle(score) {
  if (score >= 85) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (score >= 65) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-rose-100 text-rose-800 border-rose-200';
}

function StatusIcon({ status }) {
  if (status === 'pass') return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
  if (status === 'warn') return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
  return <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
}

export default function PageReportCard({ page, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Row */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeStyle(page.score)}`}
            >
              {page.score}/100 ({page.grade})
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              {page.ttfbMs} ms
            </span>
            <span className="text-xs text-slate-400">HTTP {page.status}</span>
          </div>
          <p className="text-sm font-semibold text-slate-900 truncate">{page.url}</p>
          <p className="text-xs text-slate-600">{page.verdict}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline text-xs text-slate-500">
            {page.passedCount} passed · {page.issueCount} to improve
          </span>
          {open ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </button>

      {/* Expanded Detail Report */}
      {open && (
        <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-4 space-y-4">
          {/* Quick Page Metrics */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200">
            <div className="flex flex-wrap gap-4">
              <span>Words: <strong>{page.metrics.wordCount}</strong></span>
              <span>Title: <strong>{page.metrics.titleLength} chars</strong></span>
              <span>Meta Desc: <strong>{page.metrics.metaDescriptionLength} chars</strong></span>
              <span>
                Images w/ Alt: <strong>{page.metrics.imagesWithAlt}/{page.metrics.totalImages}</strong>
              </span>
              <span>Internal Links: <strong>{page.metrics.internalLinks}</strong></span>
            </div>
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-medium"
            >
              Open page <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Check-by-check breakdown */}
          <div className="space-y-2.5">
            {page.checks.map((check) => (
              <div
                key={check.id}
                className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <StatusIcon status={check.status} />
                    <div>
                      <span className="text-sm font-semibold text-slate-900">{check.label}</span>
                      <span className="ml-2 text-xs text-slate-400">{check.category}</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 shrink-0">
                    {check.pointsEarned}/{check.maxPoints} pts
                  </span>
                </div>

                <div className="pl-6.5 space-y-1 text-xs leading-relaxed">
                  <p className="text-slate-700">
                    <strong className="text-slate-900">Why this score:</strong> {check.whyThisScore}
                  </p>
                  <p className="text-indigo-900/80 bg-indigo-50/70 px-2.5 py-1.5 rounded-lg">
                    <strong>Why this is better:</strong> {check.whyThisIsBetter}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
