import { useState } from 'react';
import { Newspaper, Share2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { NewsArticle } from '@/lib/types';
import { buildWhatsAppUrl, formatDate } from '@/lib/utils';
import { Badge, Button, Card, EmptyState, Modal, SectionHeading } from '@/components/ui/Primitives';

export function NewsPage() {
  const { lang, state } = useApp();
  const [cat, setCat] = useState('all');
  const [active, setActive] = useState<NewsArticle | null>(null);

  const categories = ['all', ...Array.from(new Set(state.news.map((n) => n.category)))];
  const items = state.news.filter((n) => n.status === 'published' && (cat === 'all' || n.category === cat));

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'સમાજ પત્રિકા' : 'Bilingual CMS'}
        title={lang === 'gu' ? 'સમાચાર, બ્લોગ અને પ્રવૃત્તિઓ' : 'Community News & Articles'}
        subtitle={lang === 'gu' ? 'ગુજરાતી અને અંગ્રેજીમાં સમાજ સમાચાર અને જાહેરાતો.' : 'Verified articles, notices, and announcements in Gujarati and English.'}
      />

      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-full text-sm font-medium border cursor-pointer ${
              cat === c ? 'bg-[#1E3A8A] text-[#FFFFFF] border-[#1E3A8A]' : 'bg-white text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {c === 'all' ? (lang === 'gu' ? 'બધી શ્રેણીઓ' : 'All Categories') : c}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Newspaper} title="No Articles Yet" description="Published articles will appear here." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((article) => (
            <Card key={article.id} className="overflow-hidden flex flex-col">
              {article.cover_image_url && (
                <img src={article.cover_image_url} alt={article.title_en} loading="lazy" className="h-48 w-full object-cover" />
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Badge tone="gold">{article.category}</Badge>
                  <span className="text-[#475569]">{formatDate(article.published_at, lang)}</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold text-[#0F172A]">
                  {lang === 'gu' ? article.title_gu : article.title_en}
                </h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed flex-1">
                  {lang === 'gu' ? article.summary_gu : article.summary_en}
                </p>
                <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <Button size="sm" onClick={() => setActive(article)}>
                    {lang === 'gu' ? 'સંપૂર્ણ વાંચો' : 'Read Article'}
                  </Button>
                  <a
                    href={buildWhatsAppUrl(`${article.title_en}\n${window.location.origin}/news`)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Share on WhatsApp"
                  >
                    <Button size="sm" variant="secondary"><Share2 className="h-4 w-4" /></Button>
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title={active ? (lang === 'gu' ? active.title_gu : active.title_en) : ''} wide>
        {active && (
          <div className="space-y-4">
            {active.cover_image_url && (
              <img src={active.cover_image_url} alt={active.title_en} className="w-full h-64 object-cover rounded-xl" />
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569]">
              <Badge tone="burgundy">{active.category}</Badge>
              <span>{active.author_name}</span>
              <span>· {formatDate(active.published_at, lang)}</span>
            </div>
            <div className="prose max-w-none text-sm sm:text-base text-[#0F172A] leading-relaxed whitespace-pre-line">
              {lang === 'gu' ? active.body_gu : active.body_en}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
