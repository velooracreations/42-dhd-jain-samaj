import { useState } from 'react';
import { FileText, Search, Lock, ExternalLink } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DOWNLOAD_CATEGORIES } from '@/lib/verifiedData';
import type { DownloadDoc } from '@/lib/types';
import { Button, Modal, SectionHeading } from '@/components/ui/Primitives';

export function DownloadsPage() {
  const { lang, state } = useApp();
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<DownloadDoc | null>(null);

  const list = state.downloads.filter((d) => {
    const okCat = cat === 'all' || d.category === cat;
    const q = query.trim().toLowerCase();
    const okQ =
      !q ||
      d.title_en.toLowerCase().includes(q) ||
      d.title_gu.toLowerCase().includes(q) ||
      d.description_en.toLowerCase().includes(q);
    return okCat && okQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
      <div className="border-b border-[#E2DBD0] pb-8">
        <SectionHeading
          as="h1"
          eyebrow={lang === 'gu' ? 'ફોર્મ અને દસ્તાવેજો' : 'Document Archive'}
          title={lang === 'gu' ? 'ડાઉનલોડ સેન્ટર' : 'Download Center'}
          subtitle="Organized document categories (Kelvani, Jivan Surbhi, Kutumb Suraksha, Vardhman Utkarsh, Arthik/Medical Sahay, Bandharan) ready for direct committee uploads. No documents are taken from external websites."
        />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="h-4 w-4 text-[#5E534C] absolute left-3 top-3" />
          <input
            id="downloads-search"
            name="downloads-search"
            type="text"
            aria-label={lang === 'gu' ? 'ફોર્મ અથવા દસ્તાવેજ શોધો' : 'Search forms or documents'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'gu' ? 'ફોર્મ અથવા દસ્તાવેજ શોધો...' : 'Search forms or documents...'}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D4C8BA] bg-white text-sm min-h-[42px] focus:border-[#8F3B29] outline-none"
          />
        </div>
        <select
          aria-label="Filter document category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-lg border border-[#D4C8BA] bg-white px-3.5 py-2 text-sm min-h-[42px] focus:border-[#8F3B29] outline-none"
        >
          {DOWNLOAD_CATEGORIES.map((c) => (
            <option key={c.key} value={c.key}>
              {lang === 'gu' ? c.gu : c.en}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-[#E2DBD0] divide-y divide-[#E2DBD0]">
        {list.map((doc) => {
          const locked = doc.access_level === 'members_only' && !state.session;
          return (
            <div key={doc.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F3EC]/40 px-2 -mx-2 transition-colors">
              <div className="flex items-start gap-3.5 min-w-0">
                <FileText className="h-5 w-5 text-[#8F3B29] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h2 className="font-medium text-base text-[#1C1614]">
                    {lang === 'gu' ? doc.title_gu : doc.title_en}
                  </h2>
                  <p className="mt-1 text-sm text-[#5E534C] leading-relaxed">
                    {lang === 'gu' ? doc.description_gu : doc.description_en}
                  </p>
                  <p className="mt-1.5 text-[11px] font-mono text-[#7A5820] flex flex-wrap items-center gap-2">
                    <span>{doc.version_label}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      {doc.access_level === 'members_only' && <Lock className="h-3 w-3" />}
                      {doc.access_level === 'members_only' ? 'Members Only' : 'Public Access'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button size="sm" variant="secondary" disabled={locked} onClick={() => setPreview(doc)}>
                  {locked ? 'Login Required' : 'Preview Details'}
                </Button>
                {doc.external_source_url && !locked && (
                  <a href={doc.external_source_url} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Source</Button>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview ? preview.title_en : ''}>
        {preview && (
          <div className="space-y-4 text-sm text-[#5E534C]">
            <p>{lang === 'gu' ? preview.description_gu : preview.description_en}</p>
            <p className="bg-[#F7F3EC] border-l-2 border-[#8F3B29] p-4 text-[#1C1614]">
              <strong>Storage Status:</strong> Authorized administrators upload official committee-approved PDFs directly into Supabase Storage (<code>public-media</code> or member-gated paths). No files are imported or downloaded from external websites.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
