import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, Images } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/Primitives';

interface GalleryItem {
  id: string;
  category: 'heritage' | 'gatherings' | 'education' | 'invitations';
  tag_en: string;
  tag_gu: string;
  title_en: string;
  title_gu: string;
  caption_en: string;
  caption_gu: string;
  src: string;
}

const ALBUMS: GalleryItem[] = [
  {
    id: 'gal-0',
    category: 'heritage',
    tag_en: 'Teerth-Dham',
    tag_gu: 'તીર્થધામ',
    title_en: 'Chaitanyadham — Shree Kund-Kund Kahan Swadhyay Bhavan',
    title_gu: 'ચૈતન્યધામ — શ્રી કુંદ-કુંદ કહાન સ્વાધ્યાય ભવન',
    caption_en: 'Registered campus of the Trust at NH-48, Dhanap, Dist. Gandhinagar, Gujarat.',
    caption_gu: 'ટ્રસ્ટનું રજીસ્ટર્ડ સંકુલ — ને.હા.-૪૮, ધણપ, જી. ગાંધીનગર, ગુજરાત.',
    src: '/images/chaitanyadham-hero.webp',
  },
  {
    id: 'gal-1',
    category: 'heritage',
    tag_en: 'Architecture',
    tag_gu: 'સ્થાપત્ય',
    title_en: 'Sacred Jain Architectural Heritage',
    title_gu: 'જૈન સ્થાપત્ય વારસો',
    caption_en: 'White marble archway motif honoring Digambar Jain temple craftsmanship across Gujarat.',
    caption_gu: 'ગુજરાતના દિગંબર જૈન મંદિર સ્થાપત્યને વંદન કરતી સફેદ આરસની કલાત્મક કમાન.',
    src: '/images/hero-heritage.webp',
  },
  {
    id: 'gal-2',
    category: 'gatherings',
    tag_en: 'Community',
    tag_gu: 'સમાજ',
    title_en: 'Community Gathering & Cultural Spaces',
    title_gu: 'સમાજ સંમેલન અને સાંસ્કૃતિક સભાગૃહ',
    caption_en: 'Welcoming multi-generational community spaces designed for unity and cooperation.',
    caption_gu: 'એકતા અને સહકાર માટે નિર્મિત બહુ-પેઢી સાંસ્કૃતિક સભાગૃહ.',
    src: '/images/community-gathering.webp',
  },
  {
    id: 'gal-3',
    category: 'education',
    tag_en: 'Education',
    tag_gu: 'શિક્ષણ',
    title_en: 'Education & Manuscript Preservation',
    title_gu: 'શિક્ષણ અને જ્ઞાન વારસો',
    caption_en: 'Honoring timeless scripture learning alongside modern academic excellence.',
    caption_gu: 'આધુનિક શિક્ષણની સાથે શાશ્વત શાસ્ત્ર અધ્યયનનું જતન.',
    src: '/images/education-heritage.webp',
  },
  {
    id: 'gal-4',
    category: 'heritage',
    tag_en: 'Carvings',
    tag_gu: 'કોતરણી',
    title_en: 'Carved Marble Temple Pillars (Representative)',
    title_gu: 'કોતરણીકામવાળા આરસના સ્તંભો (પ્રતિનિધિ છબી)',
    caption_en: 'Intricate daylight marble craftsmanship (Ranakpur Jain Temple) — Photo: Banerjeedebasis, Wikimedia Commons (CC BY-SA 4.0).',
    caption_gu: 'સૂર્યપ્રકાશમાં આરસની અદભૂત કોતરણી (રણકપુર જૈન મંદિર) — ફોટો: Banerjeedebasis, Wikimedia Commons (CC BY-SA 4.0).',
    src: '/images/marble-pillars-hd.webp',
  },
  {
    id: 'gal-5',
    category: 'invitations',
    tag_en: 'Design',
    tag_gu: 'કલા',
    title_en: 'Ceremonial Invitation Heritage Motif',
    title_gu: 'પરંપરાગત આમંત્રણ કલા',
    caption_en: 'Minimalist ivory and gold visual identity crafted for family occasions.',
    caption_gu: 'પારિવારિક પ્રસંગો માટે સુરુચિપૂર્ણ આમંત્રણ કલા.',
    src: '/images/invitation-motif.webp',
  },
];

const CATEGORIES = [
  { key: 'all', en: 'All Photos', gu: 'બધા ફોટા' },
  { key: 'heritage', en: 'Heritage', gu: 'વારસો' },
  { key: 'gatherings', en: 'Gatherings', gu: 'સંમેલનો' },
  { key: 'education', en: 'Education', gu: 'શિક્ષણ' },
  { key: 'invitations', en: 'Invitations', gu: 'આમંત્રણ' },
] as const;

export function GalleryPage() {
  const { lang } = useApp();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]['key']>('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const visible = category === 'all' ? ALBUMS : ALBUMS.filter((a) => a.category === category);
  const activeItem = selectedIdx !== null ? visible[selectedIdx] : null;

  useEffect(() => {
    if (selectedIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null);
      if (e.key === 'ArrowRight') setSelectedIdx((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedIdx, visible.length]);

  const handleCategoryChange = (key: (typeof CATEGORIES)[number]['key']) => {
    setCategory(key);
    setSelectedIdx(null);
  };

  // Dynamic editorial bento span pattern when viewing "All Photos"
  const getSpanClass = (idx: number) => {
    if (category !== 'all') return 'md:col-span-6';
    if (idx === 0) return 'md:col-span-6 lg:col-span-7';
    if (idx === 1) return 'md:col-span-6 lg:col-span-5';
    if (idx === 2) return 'md:col-span-6 lg:col-span-4';
    if (idx === 3) return 'md:col-span-6 lg:col-span-4';
    return 'md:col-span-12 lg:col-span-4';
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-5">
      {/* Compact Header + Filter Bar */}
      <div className="border-b border-[#E2E8F0] pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="[&>div]:mb-0 [&_span]:mb-1">
          <SectionHeading
            as="h1"
            eyebrow={lang === 'gu' ? 'ફોટો આર્કાઇવ' : 'Visual Archive'}
            title={lang === 'gu' ? 'ફોટો ગેલેરી' : 'Community Gallery'}
            subtitle={
              lang === 'gu'
                ? 'અધિકૃત એડિટર દ્વારા મંજૂર થયેલા કાર્યક્રમ ફોટા અહીં પ્રદર્શિત થશે.'
                : 'Verified heritage and event photographs curated by authorized editors. No private member photos are published publicly.'
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {CATEGORIES.map((c) => {
            const active = category === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => handleCategoryChange(c.key)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer border min-h-[36px]',
                  active
                    ? 'bg-[#263B8C] text-white border-[#263B8C]'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#263B8C] hover:text-[#263B8C]'
                )}
              >
                {lang === 'gu' ? c.gu : c.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count Meta Strip */}
      <div className="flex items-center justify-between text-xs font-mono text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <Images className="h-3.5 w-3.5 text-[#263B8C]" />
          {visible.length} {lang === 'gu' ? 'ફોટા ઉપલબ્ધ' : visible.length === 1 ? 'Photograph' : 'Photographs'}
        </span>
        <span>{lang === 'gu' ? 'મોટો જોવા માટે ફોટા પર ક્લિક કરો' : 'Click any photograph to expand'}</span>
      </div>

      {/* Editorial Bento Photo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
        {visible.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={cn(
              'group text-left rounded-xl bg-white border border-[#E2E8F0] overflow-hidden cursor-pointer flex flex-col transition-all duration-300 hover:border-[#CBD5E1] hover:shadow-[0_14px_34px_-16px_rgba(15,23,42,0.18)]',
              getSpanClass(idx)
            )}
          >
            <div className={cn('relative w-full overflow-hidden bg-[#F1F5F9]', category === 'all' && idx < 2 ? 'h-48 sm:h-52 lg:h-56' : 'h-40 sm:h-44')}>
              <img
                src={item.src}
                alt={lang === 'gu' ? item.title_gu : item.title_en}
                loading={idx < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-[#475569]/72 backdrop-blur-md text-white px-2.5 py-0.5 text-[11px] font-medium">
                {lang === 'gu' ? item.tag_gu : item.tag_en}
              </span>
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/85 backdrop-blur-md text-[#334155] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-1">
              <h2 className="font-display text-base sm:text-[17px] font-semibold text-[#334155] group-hover:text-[#263B8C] transition-colors leading-snug">
                {lang === 'gu' ? item.title_gu : item.title_en}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] line-clamp-2 leading-relaxed">
                {lang === 'gu' ? item.caption_gu : item.caption_en}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Keyboard-Navigable Lightbox */}
      {activeItem && selectedIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#475569]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'gu' ? activeItem.title_gu : activeItem.title_en}
          onClick={() => setSelectedIdx(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIdx((selectedIdx - 1 + visible.length) % visible.length);
                }}
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIdx((selectedIdx + 1) % visible.length);
                }}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="rounded-2xl overflow-hidden bg-[#4B5563]/40 border border-white/10">
              <img
                src={activeItem.src}
                alt={lang === 'gu' ? activeItem.title_gu : activeItem.title_en}
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white px-1">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-semibold">
                  {lang === 'gu' ? activeItem.title_gu : activeItem.title_en}
                </h3>
                <p className="text-sm text-[#E2E8F0] mt-0.5">
                  {lang === 'gu' ? activeItem.caption_gu : activeItem.caption_en}
                </p>
              </div>
              <span className="text-xs font-mono text-[#E7C88B] shrink-0">
                {selectedIdx + 1} / {visible.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
