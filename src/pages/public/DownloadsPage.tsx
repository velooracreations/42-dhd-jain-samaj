import { useState } from 'react';
import { FileText, Search, Lock, ExternalLink } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DOWNLOAD_CATEGORIES } from '@/lib/verifiedData';
import type { DownloadDoc } from '@/lib/types';
import { Badge, Button, Card, Modal, SectionHeading } from '@/components/ui/Primitives';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'ફોર્મ અને દસ્તાવેજો' : 'Resource Archive'}
        title={lang === 'gu' ? 'ડાઉનલોડ સેન્ટર' : 'Download Center'}
        subtitle="Migrated categories from 42dhdjainsamaj.com (Kelvani, Jivan Surbhi, Kutumb Suraksha, Vardhman Utkarsh, Arthik/Medical Sahay, Bandharan)."
      />

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#5C5550] absolute left-3.5 top-3.5" />
          <input
            id="downloads-search"
            name="downloads-search"
            type="text"
            aria-label={lang === 'gu' ? 'ફોર્મ અથવા દસ્તાવેજ શોધો' : 'Search forms or documents'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'gu' ? 'ફોર્મ અથવા દસ્તાવેજ શોધો...' : 'Search forms or documents...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D8CCB7] bg-white text-sm min-h-[44px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {DOWNLOAD_CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCat(c.key)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border cursor-pointer ${
                cat === c.key ? 'bg-[#641E32] text-[#FAF7F0] border-[#641E32]' : 'bg-white text-[#5C5550] border-[#E5DCCB]'
              }`}
            >
              {lang === 'gu' ? c.gu : c.en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((doc) => {
          const locked = doc.access_level === 'members_only' && !state.session;
          return (
            <Card key={doc.id} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <Badge tone="gold">{doc.version_label}</Badge>
                  <Badge tone={doc.access_level === 'members_only' ? 'burgundy' : 'green'}>
                    {doc.access_level === 'members_only' && <Lock className="h-3 w-3" />}
                    {doc.access_level === 'members_only' ? 'Members Only' : 'Public'}
                  </Badge>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-[#641E32] shrink-0 mt-1" />
                  <div>
                    <h2 className="font-semibold text-base text-[#292929]">
                      {lang === 'gu' ? doc.title_gu : doc.title_en}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#5C5550] leading-relaxed">
                      {lang === 'gu' ? doc.description_gu : doc.description_en}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E5DCCB] flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" disabled={locked} onClick={() => setPreview(doc)}>
                  {locked ? 'Login to View' : 'Details / Preview'}
                </Button>
                {doc.external_source_url && !locked && (
                  <a href={doc.external_source_url} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Existing Portal</Button>
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview ? preview.title_en : ''}>
        {preview && (
          <div className="space-y-4 text-sm text-[#5C5550]">
            <p>{lang === 'gu' ? preview.description_gu : preview.description_en}</p>
            <p className="rounded-lg bg-[#F3EDE0] border border-[#E5DCCB] p-4">
              <strong>Storage Status:</strong> Authorized administrators upload official PDFs into Supabase Storage bucket <code>public-media</code> (or member-gated paths). Original printed PDFs from the existing portal remain accessible via the source link until re-uploaded and version-stamped by the committee.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
