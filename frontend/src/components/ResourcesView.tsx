import { useEffect, useState } from 'react';
import { ExternalLink, FileText, RefreshCw, Search } from 'lucide-react';
import { api } from '../api';
import type { ResourceFileMeta } from '../types';

export default function ResourcesView({ subjectId = 'dsa' }: { subjectId?: string }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [files, setFiles] = useState<ResourceFileMeta[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [scanning, setScanning] = useState(false);

  const load = (q: string, cat: string) => {
    api
      .getResources(q, cat, subjectId)
      .then((res) => {
        setFiles(res.files);
        setCategories(['All', ...Object.keys(res.byCategory)]);
      })
      .catch(console.error);
  };

  useEffect(() => {
    const t = setTimeout(() => load(query, category), 160);
    return () => clearTimeout(t);
  }, [query, category, subjectId]);

  const handleRescan = async () => {
    setScanning(true);
    try {
      await api.rescanResources(subjectId);
      load(query, category);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6 pb-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Extracted Resource Vault
            </h1>
            <p className="text-xs text-slate-500">
              Live search across all extracted PDFs, PPTX slides, DOCX lab records, and CT papers in your backend index.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRescan}
            disabled={scanning}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-zinc-400 hover:text-zinc-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Rescanning...' : 'Rescan Folder'}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search inside slides, lab code, syllabus, CTs (e.g., malloc, AVL, Kruskal, Josephus)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 outline-none focus:border-zinc-800 focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-zinc-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {files.map((f) => (
          <div
            key={f.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-zinc-900" />
                  <span className="text-sm font-bold text-slate-900">{f.name}</span>
                </div>
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                  {f.ext}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-500">
                <span>{f.category}</span>
                <span>•</span>
                <span>{f.status}</span>
                {f.pagesOrSlides > 0 && (
                  <>
                    <span>•</span>
                    <span>{f.pagesOrSlides} pages/slides</span>
                  </>
                )}
              </div>
              {(f.matchSnippet || f.excerpt) && (
                <p className="mt-2.5 line-clamp-3 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
                  {f.matchSnippet || f.excerpt}
                </p>
              )}
            </div>

            <div className="mt-3 flex justify-end">
              <a
                href={`/api/resources/file?subject=${encodeURIComponent(subjectId)}&path=${encodeURIComponent(f.relativePath)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900 hover:underline"
              >
                Open Raw File
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
