import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Modal, SectionHeading } from '@/components/ui/Primitives';

const ALBUMS = [
  {
    id: 'gal-1',
    title_en: 'Sacred Jain Architectural Heritage',
    title_gu: 'જૈન સ્થાપત્ય વારસો',
    caption_en: 'White marble archway motif honoring Digambar Jain temple craftsmanship across Gujarat.',
    src: '/images/hero-heritage.webp',
  },
  {
    id: 'gal-2',
    title_en: 'Community Gathering & Cultural Spaces',
    title_gu: 'સમાજ સંમેલન અને સાંસ્કૃતિક સભાગૃહ',
    caption_en: 'Welcoming multi-generational community spaces designed for unity and cooperation.',
    src: '/images/community-gathering.webp',
  },
  {
    id: 'gal-3',
    title_en: 'Education & Manuscript Preservation',
    title_gu: 'શિક્ષણ અને જ્ઞાન વારસો',
    caption_en: 'Honoring timeless scripture learning alongside modern academic excellence.',
    src: '/images/education-heritage.webp',
  },
  {
    id: 'gal-4',
    title_en: 'Ceremonial Invitation Heritage Motif',
    title_gu: 'પરંપરાગત આમંત્રણ કલા',
    caption_en: 'Minimalist ivory and royal gold visual identity crafted for family occasions.',
    src: '/images/invitation-motif.webp',
  },
];

export function GalleryPage() {
  const { lang } = useApp();
  const [selected, setSelected] = useState<(typeof ALBUMS)[number] | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'ફોટો આર્કાઇવ' : 'Visual Archive'}
        title={lang === 'gu' ? 'ફોટો ગેલેરી' : 'Community Gallery'}
        subtitle={
          lang === 'gu'
            ? 'અધિકૃત એડિટર દ્વારા મંજૂર થયેલા કાર્યક્રમ ફોટા અહીં પ્રદર્શિત થશે.'
            : 'Verified event photographs uploaded by authorized editors appear here. No private member photos are published publicly.'
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {ALBUMS.map((a) => (
          <button
            type="button"
            key={a.id}
            onClick={() => setSelected(a)}
            className="text-left rounded-xl bg-white border border-[#E2DBD0] shadow-[0_2px_12px_rgba(41,41,41,0.04)] overflow-hidden cursor-pointer group hover:border-[#C49A52] transition-colors"
          >
            <div className="overflow-hidden aspect-[16/10]">
              <img src={a.src} alt={a.title_en} loading="lazy" decoding="async" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-5">
              <h2 className="font-display text-2xl font-semibold text-[#8F3B29]">
                {lang === 'gu' ? a.title_gu : a.title_en}
              </h2>
              <p className="mt-1 text-sm text-[#433A34]">{a.caption_en}</p>
            </div>
          </button>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? (lang === 'gu' ? selected.title_gu : selected.title_en) : ''} wide>
        {selected && (
          <div className="space-y-4">
            <img src={selected.src} alt={selected.title_en} className="w-full rounded-xl object-cover" />
            <p className="text-sm text-[#433A34]">{selected.caption_en}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
