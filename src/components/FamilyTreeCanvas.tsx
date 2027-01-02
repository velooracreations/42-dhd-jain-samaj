import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Printer,
  Share2,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  GitBranch,
  ListTree,
  Heart,
  MapPin,
  Briefcase,
  GraduationCap,
  Users,
  Calendar,
  ArrowUpRight,
  X,
} from 'lucide-react';
import type { FamilyRelationship, MemberProfile } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { Badge, Button, Modal } from './ui/Primitives';

interface Props {
  members: MemberProfile[];
  relationships: FamilyRelationship[];
  onShareLink: () => void;
  isAdmin?: boolean;
}

type ViewMode = 'studio' | 'timeline';

const GEN_STYLE = [
  { dot: 'bg-[#C28E36]', badge: 'bg-[#FEF3C7] text-[#92400E] border-[#C28E36]/30', avatar: 'bg-[#FEF3C7] text-[#92400E] ring-[#C28E36]/40', bar: 'bg-[#C28E36]' },
  { dot: 'bg-[#263B8C]', badge: 'bg-[#DBEAFE] text-[#263B8C] border-[#263B8C]/25', avatar: 'bg-[#DBEAFE] text-[#263B8C] ring-[#263B8C]/30', bar: 'bg-[#263B8C]' },
  { dot: 'bg-[#263B8C]', badge: 'bg-[#E2E8F0] text-[#334155] border-[#CBD5E1]', avatar: 'bg-[#E2E8F0] text-[#334155] ring-[#475569]/25', bar: 'bg-[#263B8C]' },
  { dot: 'bg-[#475569]', badge: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]', avatar: 'bg-[#F1F5F9] text-[#334155] ring-[#64748B]/25', bar: 'bg-[#475569]' },
];

const TEST_NAME_GU_MAP: Record<string, string> = {
  '[test] grandparent record (gen 1)': '[પરીક્ષણ] દાદા (પેઢી ૧)',
  '[test] grandmother record (gen 1)': '[પરીક્ષણ] દાદી (પેઢી ૧)',
  '[test] son record (gen 2)': '[પરીક્ષણ] પુત્ર (પેઢી ૨)',
  '[test] daughter-in-law record (gen 2)': '[પરીક્ષણ] પુત્રવધૂ (પેઢી ૨)',
  '[test] grandchild record (gen 3)': '[પરીક્ષણ] પૌત્રી (પેઢી ૩)',
};

const RELATION_GU_MAP: Record<string, string> = {
  head: 'મોભી',
  self: 'પોતે',
  spouse: 'જીવનસાથી',
  wife: 'પત્ની',
  husband: 'પતિ',
  son: 'પુત્ર',
  daughter: 'પુત્રી',
  'daughter-in-law': 'પુત્રવધૂ',
  'son-in-law': 'જમાઈ',
  grandson: 'પૌત્ર',
  granddaughter: 'પૌત્રી',
  'great-grandson': 'પ્રપૌત્ર',
  'great-granddaughter': 'પ્રપૌત્રી',
  father: 'પિતા',
  mother: 'માતા',
  brother: 'ભાઈ',
  sister: 'બહેન',
  uncle: 'કાકા',
  aunt: 'કાકી',
  nephew: 'ભત્રીજો',
  niece: 'ભત્રીજી',
  member: 'સભ્ય',
};

const PLACE_GU_MAP: Record<string, string> = {
  ahmedabad: 'અમદાવાદ',
  gandhinagar: 'ગાંધીનગર',
  mumbai: 'મુંબઈ',
  surat: 'સુરત',
  vadodara: 'વડોદરા',
  rajkot: 'રાજકોટ',
  mahiyal: 'મહિયાલ',
  talod: 'તલોદ',
  ujediya: 'ઉજેડિયા',
  himatnagar: 'હિંમતનગર',
  modasa: 'મોડાસા',
  prantij: 'પ્રાંતિજ',
  idar: 'ઈડર',
  chiloda: 'ચિલોડા',
  dhanap: 'ધનાપ',
  dehgam: 'દહેગામ',
  kapadvanj: 'કપડવંજ',
  sabarkantha: 'સાબરકાંઠા',
  aravalli: 'અરવલ્લી',
  mehsana: 'મહેસાણા',
  pune: 'પુણે',
  bengaluru: 'બેંગલુરુ',
};

const GOTRA_GU_MAP: Record<string, string> = {
  uttareshwar: 'ઉત્તરેશ્વર',
  budheshwar: 'બુધેશ્વર',
  dashahummad: 'દશાહુમ્મડ',
};

const OCCUPATION_GU_MAP: Record<string, string> = {
  retired: 'નિવૃત્ત',
  homemaker: 'ગૃહિણી',
  professional: 'વ્યાવસાયિક',
  service: 'નોકરી',
  business: 'વ્યવસાય',
  student: 'વિદ્યાર્થી',
  doctor: 'ડોક્ટર',
  engineer: 'એન્જિનિયર',
  teacher: 'શિક્ષક',
};

const EDUCATION_GU_MAP: Record<string, string> = {
  graduate: 'સ્નાતક',
  'post graduate': 'અનુસ્નાતક',
  'b.com': 'બી.કોમ',
  'm.com': 'એમ.કોમ',
  'b.sc': 'બી.એસસી',
  'm.sc': 'એમ.એસસી',
  'b.tech': 'બી.ટેક',
  'm.tech': 'એમ.ટેક',
  ca: 'સીએ (CA)',
  mba: 'એમબીએ',
};

const MARITAL_GU_MAP: Record<string, string> = {
  single: 'અવિવાહિત',
  engaged: 'સગાઈ થયેલ',
  married: 'વિવાહિત',
  widowed: 'વિધુર / વિધવા',
  divorced: 'છૂટાછેડા',
};

const BUSINESS_GU_MAP: Record<string, string> = {
  '[test] sandbox advisory': '[પરીક્ષણ] સેન્ડબોક્સ સલાહકાર',
};

function mapTerm(value: string | undefined, dict: Record<string, string>, isGu: boolean): string {
  if (!value) return '—';
  if (!isGu) return value;
  const trimmed = value.trim();
  return dict[trimmed.toLowerCase()] || trimmed;
}

export function getMemberDisplayName(m: MemberProfile, isGu: boolean): string {
  if (!isGu) return m.full_name_en;
  if (m.full_name_gu?.trim()) return m.full_name_gu.trim();
  return TEST_NAME_GU_MAP[m.full_name_en.trim().toLowerCase()] || m.full_name_en;
}

function getFirstGrapheme(word: string): string {
  try {
    const intlWithSeg = Intl as typeof Intl & {
      Segmenter?: new (
        locales?: string | string[],
        options?: { granularity: 'grapheme' | 'word' | 'sentence' }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    };
    if (intlWithSeg.Segmenter) {
      const seg = new intlWithSeg.Segmenter(undefined, { granularity: 'grapheme' });
      const first = seg.segment(word)[Symbol.iterator]().next();
      if (!first.done && first.value?.segment) return first.value.segment;
    }
  } catch {
    // fallback below
  }
  return Array.from(word)[0] || '';
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^\[(TEST|પરીક્ષણ)\]\s*/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'M';
  const hasGujarati = /[\u0A80-\u0AFF]/.test(cleaned);
  if (hasGujarati) {
    return getFirstGrapheme(parts[0]);
  }
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function FamilyTreeCanvas({ members, relationships, onShareLink, isAdmin = false }: Props) {
  const { lang, setLang } = useApp();
  const isGu = lang === 'gu';
  const [viewMode, setViewMode] = useState<ViewMode>('studio');
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(() => members[0]?.id || null);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const canvasScrollRef = useRef<HTMLDivElement>(null);

  const approvedRels = useMemo(
    () => relationships.filter((r) => r.approval_status === 'approved'),
    [relationships]
  );

  const {
    memberMap,
    generations,
    unions,
    singleBranches,
    coords,
    parentsOfMap,
    childrenOfMap,
    spouseOfMap,
    relatedIdsMap,
    svgWidth,
    svgHeight,
    CARD_W,
    CARD_H,
  } = useMemo(() => {
    const mMap = new Map(members.map((m) => [m.id, m]));
    const parentsOf = new Map<string, string[]>();
    const childrenOf = new Map<string, string[]>();
    const spouseOf = new Map<string, string>();
    const spousePairs: [string, string][] = [];

    for (const rel of approvedRels) {
      if (!mMap.has(rel.person_a_id) || !mMap.has(rel.person_b_id)) continue;
      if (rel.relation === 'spouse') {
        if (!spouseOf.has(rel.person_a_id) && !spouseOf.has(rel.person_b_id)) {
          spouseOf.set(rel.person_a_id, rel.person_b_id);
          spouseOf.set(rel.person_b_id, rel.person_a_id);
          spousePairs.push([rel.person_a_id, rel.person_b_id]);
        }
      } else {
        parentsOf.set(rel.person_b_id, [...(parentsOf.get(rel.person_b_id) || []), rel.person_a_id]);
        childrenOf.set(rel.person_a_id, [...(childrenOf.get(rel.person_a_id) || []), rel.person_b_id]);
      }
    }

    const related = new Map<string, Set<string>>();
    members.forEach((m) => {
      const s = new Set<string>([m.id]);
      const sp = spouseOf.get(m.id);
      if (sp) s.add(sp);
      (parentsOf.get(m.id) || []).forEach((p) => {
        s.add(p);
        const pSp = spouseOf.get(p);
        if (pSp) s.add(pSp);
      });
      (childrenOf.get(m.id) || []).forEach((c) => {
        s.add(c);
        const cSp = spouseOf.get(c);
        if (cSp) s.add(cSp);
      });
      related.set(m.id, s);
    });

    const level = new Map<string, number>();
    const computeLevel = (id: string, visiting = new Set<string>()): number => {
      if (level.has(id)) return level.get(id)!;
      if (visiting.has(id)) return 0;
      visiting.add(id);
      const ps = parentsOf.get(id) || [];
      if (ps.length === 0) {
        level.set(id, 0);
        return 0;
      }
      const maxP = Math.max(...ps.map((p) => computeLevel(p, visiting)));
      level.set(id, maxP + 1);
      return maxP + 1;
    };

    members.forEach((m) => computeLevel(m.id));
    for (const [a, b] of spousePairs) {
      const target = Math.max(level.get(a) ?? 0, level.get(b) ?? 0);
      level.set(a, target);
      level.set(b, target);
    }

    const hidden = new Set<string>();
    const hideDesc = (id: string) => {
      for (const childId of childrenOf.get(id) || []) {
        hidden.add(childId);
        const cSp = spouseOf.get(childId);
        if (cSp) hidden.add(cSp);
        hideDesc(childId);
      }
    };
    Object.entries(collapsed).forEach(([id, isCol]) => {
      if (isCol) hideDesc(id);
    });

    const grouped = new Map<number, MemberProfile[]>();
    members.forEach((m) => {
      if (hidden.has(m.id)) return;
      const lv = level.get(m.id) ?? 0;
      grouped.set(lv, [...(grouped.get(lv) || []), m]);
    });

    const gens = Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);

    const CARD_W = 240;
    const CARD_H = 104;
    const SPOUSE_GAP = 54;
    const UNIT_GAP = 48;
    const GAP_Y = 82;
    const RAIL_W = 104;
    const PAD_X = 28;
    const PAD_Y = 32;

    type RowUnit = { members: MemberProfile[]; width: number };
    const rowUnits = new Map<number, RowUnit[]>();
    let maxRowWidth = 580;

    for (const [lv, nodes] of gens) {
      const used = new Set<string>();
      const units: RowUnit[] = [];
      for (const m of nodes) {
        if (used.has(m.id)) continue;
        const spId = spouseOf.get(m.id);
        const spNode = spId ? nodes.find((n) => n.id === spId) : undefined;
        if (spNode && !used.has(spNode.id)) {
          used.add(m.id);
          used.add(spNode.id);
          units.push({ members: [m, spNode], width: CARD_W * 2 + SPOUSE_GAP });
        } else {
          used.add(m.id);
          units.push({ members: [m], width: CARD_W });
        }
      }
      const total = units.reduce((s, u) => s + u.width, 0) + Math.max(0, units.length - 1) * UNIT_GAP;
      if (total > maxRowWidth) maxRowWidth = total;
      rowUnits.set(lv, units);
    }

    const totalW = RAIL_W + maxRowWidth + PAD_X * 2;
    const totalH = gens.length * (CARD_H + GAP_Y) + PAD_Y;
    const map = new Map<string, { x: number; y: number; gen: number }>();

    gens.forEach(([lv], genIdx) => {
      const units = rowUnits.get(lv) || [];
      const rowW = units.reduce((s, u) => s + u.width, 0) + Math.max(0, units.length - 1) * UNIT_GAP;
      let cursorX = RAIL_W + PAD_X + (maxRowWidth - rowW) / 2;
      const y = PAD_Y + genIdx * (CARD_H + GAP_Y);
      for (const u of units) {
        u.members.forEach((m, mi) => {
          map.set(m.id, { x: cursorX + mi * (CARD_W + SPOUSE_GAP), y, gen: genIdx });
        });
        cursorX += u.width + UNIT_GAP;
      }
    });

    const unionList: { id: string; a: string; b: string; children: string[]; collapseKey: string }[] = [];
    const handledParents = new Set<string>();
    for (const [a, b] of spousePairs) {
      if (!map.has(a) || !map.has(b)) continue;
      const kidSet = new Set<string>([...(childrenOf.get(a) || []), ...(childrenOf.get(b) || [])]);
      const visibleKids = Array.from(kidSet).filter((k) => map.has(k));
      handledParents.add(a);
      handledParents.add(b);
      unionList.push({ id: `${a}-${b}`, a, b, children: visibleKids, collapseKey: a });
    }

    const singleList: { parentId: string; children: string[] }[] = [];
    childrenOf.forEach((kids, pId) => {
      if (handledParents.has(pId) || !map.has(pId)) return;
      const visKids = kids.filter((k) => map.has(k));
      if (visKids.length > 0) singleList.push({ parentId: pId, children: visKids });
    });

    return {
      memberMap: mMap,
      generations: gens,
      unions: unionList,
      singleBranches: singleList,
      coords: map,
      parentsOfMap: parentsOf,
      childrenOfMap: childrenOf,
      spouseOfMap: spouseOf,
      relatedIdsMap: related,
      svgWidth: totalW,
      svgHeight: totalH,
      CARD_W,
      CARD_H,
    };
  }, [members, approvedRels, collapsed]);

  const selected = (selectedId && memberMap.get(selectedId)) || members[0] || null;
  const query = search.trim().toLowerCase();
  const activeRelated = selected ? relatedIdsMap.get(selected.id) : null;

  const displayName = (m: MemberProfile) => getMemberDisplayName(m, isGu);
  const displayRelation = (rel: string) => mapTerm(rel, RELATION_GU_MAP, isGu);
  const displayPlace = (place: string) => mapTerm(place, PLACE_GU_MAP, isGu);
  const displayGotra = (gotra: string) => mapTerm(gotra, GOTRA_GU_MAP, isGu);
  const displayOccupation = (occ?: string) => mapTerm(occ, OCCUPATION_GU_MAP, isGu);
  const displayEducation = (edu?: string) => mapTerm(edu, EDUCATION_GU_MAP, isGu);
  const displayMarital = (status?: string) => mapTerm(status, MARITAL_GU_MAP, isGu);
  const displayBusiness = (biz?: string) => (biz ? mapTerm(biz, BUSINESS_GU_MAP, isGu) : '');

  const searchMatches = useMemo(() => {
    if (!query) return [] as MemberProfile[];
    const scored: { member: MemberProfile; rank: number }[] = [];
    for (const node of members) {
      const enName = node.full_name_en.toLowerCase();
      const guName = (node.full_name_gu || getMemberDisplayName(node, true)).toLowerCase();
      const code = node.member_code.toLowerCase();
      const fam = (node.family_code || '').toLowerCase();
      const father = (node.father_name || '').toLowerCase();
      const city = `${node.current_city} ${displayPlace(node.current_city)}`.toLowerCase();
      const village = `${node.native_village} ${displayPlace(node.native_village)}`.toLowerCase();
      const gotra = `${node.gotra} ${displayGotra(node.gotra)}`.toLowerCase();
      const rel = `${node.relation_to_head} ${displayRelation(node.relation_to_head)}`.toLowerCase();
      const mobile = (node.mobile_number || '').toLowerCase();

      if (
        enName.startsWith(query) ||
        guName.startsWith(query) ||
        code.startsWith(query) ||
        fam.startsWith(query)
      ) {
        scored.push({ member: node, rank: 0 });
      } else if (enName.includes(query) || guName.includes(query)) {
        scored.push({ member: node, rank: 1 });
      } else if (
        code.includes(query) ||
        fam.includes(query) ||
        father.includes(query) ||
        city.includes(query) ||
        village.includes(query) ||
        gotra.includes(query) ||
        rel.includes(query) ||
        mobile.includes(query)
      ) {
        scored.push({ member: node, rank: 2 });
      }
    }
    scored.sort((a, b) => a.rank - b.rank || a.member.full_name_en.localeCompare(b.member.full_name_en));
    return scored.map((s) => s.member);
  }, [members, query, isGu]);

  const searchMatchIds = useMemo(() => new Set(searchMatches.map((m) => m.id)), [searchMatches]);
  const isMemberMatch = (node: MemberProfile) => Boolean(query && searchMatchIds.has(node.id));

  useEffect(() => {
    setActiveResultIdx(0);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const canShowBlood = (m: MemberProfile) =>
    (isAdmin || m.privacy_settings.blood_group !== 'private') && m.blood_group !== 'unknown';
  const getGenStyle = (genIdx: number) => GEN_STYLE[genIdx % GEN_STYLE.length];

  const scrollToMember = (id: string) => {
    if (viewMode !== 'studio') return;
    window.setTimeout(() => {
      const container = canvasScrollRef.current;
      const pos = coords.get(id);
      if (!container || !pos) return;
      const targetLeft = Math.max(0, (pos.x + CARD_W / 2) * zoom - container.clientWidth / 2);
      const targetTop = Math.max(0, (pos.y + CARD_H / 2) * zoom - container.clientHeight / 2);
      container.scrollTo({ left: targetLeft, top: targetTop, behavior: 'smooth' });
    }, 30);
  };

  const handleSelectMember = (id: string, shouldScroll = false) => {
    if (!coords.has(id) && Object.keys(collapsed).length > 0) {
      setCollapsed({});
    }
    setSelectedId(id);
    if (shouldScroll) scrollToMember(id);
    if (window.innerWidth < 1024) setMobileModalOpen(true);
  };

  const handleJumpToMatch = (idx: number, closeDropdown = false) => {
    if (searchMatches.length === 0) return;
    const wrapped = (idx + searchMatches.length) % searchMatches.length;
    const target = searchMatches[wrapped];
    setActiveResultIdx(wrapped);
    if (closeDropdown) setSearchOpen(false);
    handleSelectMember(target.id, true);
  };

  // Shared Inspector Profile body (used in docked right panel on desktop & modal on mobile/tablet!)
  const renderInspector = (member: MemberProfile) => {
    const genIdx = coords.get(member.id)?.gen ?? 0;
    const pal = getGenStyle(genIdx);
    const spId = spouseOfMap.get(member.id);
    const spouse = spId ? memberMap.get(spId) : undefined;
    const parentNodes = (parentsOfMap.get(member.id) || []).map((id) => memberMap.get(id)).filter(Boolean) as MemberProfile[];
    const childNodes = Array.from(new Set([...(childrenOfMap.get(member.id) || []), ...(spId ? childrenOfMap.get(spId) || [] : [])]))
      .map((id) => memberMap.get(id))
      .filter(Boolean) as MemberProfile[];

    return (
      <div className="space-y-4">
        {/* Profile Identity */}
        <div className="flex items-start gap-3">
          <div className={cn('h-12 w-12 rounded-xl ring-1 flex items-center justify-center shrink-0 text-sm font-bold', pal.avatar)}>
            {getInitials(displayName(member))}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold text-[#334155] leading-snug">
              {displayName(member)}
            </h3>
            <p className="text-xs text-[#92400E] font-medium mt-0.5">
              {displayRelation(member.relation_to_head)} · {displayGotra(member.gotra)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="neutral">{isGu ? `પેઢી ${genIdx + 1}` : `Gen ${genIdx + 1}`}</Badge>
              <Badge tone="burgundy">{member.member_code}</Badge>
              {canShowBlood(member) && <Badge tone="gold">{member.blood_group}</Badge>}
            </div>
          </div>
        </div>

        {/* Key Metadata */}
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-2 text-xs text-[#334155]">
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
            <span>
              <strong>{isGu ? 'મૂળ વતન' : 'Native'}:</strong> {displayPlace(member.native_village)} ·{' '}
              <strong>{isGu ? 'શહેર' : 'City'}:</strong> {displayPlace(member.current_city)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
            <span>
              <strong>{isGu ? 'ગોત્ર' : 'Gotra'}:</strong> {displayGotra(member.gotra)} ·{' '}
              <strong>{isGu ? 'વૈવાહિક સ્થિતિ' : 'Status'}:</strong> {displayMarital(member.marital_status)}
            </span>
          </p>
          {member.dob && (
            <p className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
              <span><strong>{isGu ? 'જન્મ તારીખ' : 'DOB'}:</strong> {member.dob}</span>
            </p>
          )}
          <p className="flex items-center gap-2">
            <GraduationCap className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
            <span><strong>{isGu ? 'શિક્ષણ' : 'Education'}:</strong> {displayEducation(member.education)}</span>
          </p>
          <p className="flex items-center gap-2">
            <Briefcase className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
            <span>
              <strong>{isGu ? 'વ્યવસાય' : 'Occupation'}:</strong> {displayOccupation(member.occupation_type)}
              {member.business_name ? ` · ${displayBusiness(member.business_name)}` : ''}
            </span>
          </p>
          {member.sasara_details && (
            <p className="flex items-center gap-2">
              <Heart className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
              <span><strong>{isGu ? 'સાસરું' : 'Sasara'}:</strong> {member.sasara_details}</span>
            </p>
          )}
        </div>

        {/* Interactive Clickable Family Connections */}
        <div className="space-y-3 pt-1 border-t border-[#E2E8F0]">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#263B8C]" />
            {isGu ? 'જોડાયેલા સભ્યો' : 'Connected Lineage'}
          </p>

          {parentNodes.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#64748B]">{isGu ? 'માતા-પિતા' : 'Parents'}</span>
              <div className="flex flex-col gap-1.5">
                {parentNodes.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectMember(p.id, true)}
                    className="w-full text-left rounded-lg border border-[#E2E8F0] hover:border-[#263B8C] hover:bg-[#F8FAFC] px-3 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                  >
                    <span className="font-medium text-[#334155] truncate">{displayName(p)}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#263B8C] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {spouse && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#64748B]">{isGu ? 'જીવનસાથી' : 'Spouse'}</span>
              <button
                type="button"
                onClick={() => handleSelectMember(spouse.id, true)}
                className="w-full text-left rounded-lg border border-[#C28E36]/40 bg-[#FEF3C7]/25 hover:border-[#C28E36] px-3 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-[#334155] truncate">
                  <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36] shrink-0" />
                  {displayName(spouse)}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#92400E] shrink-0" />
              </button>
            </div>
          )}

          {childNodes.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[#64748B]">{isGu ? 'સંતાનો' : 'Children'} ({childNodes.length})</span>
              <div className="flex flex-col gap-1.5">
                {childNodes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectMember(c.id, true)}
                    className="w-full text-left rounded-lg border border-[#E2E8F0] hover:border-[#263B8C] hover:bg-[#F8FAFC] px-3 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                  >
                    <span className="font-medium text-[#334155] truncate">{displayName(c)}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#263B8C] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {parentNodes.length === 0 && !spouse && childNodes.length === 0 && (
            <p className="text-xs text-[#64748B]">
              {isGu ? 'હજી કોઈ જોડાયેલ સંબંધ નથી.' : 'No linked relationships yet.'}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Slim Unified Control Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#E2E8F0] px-2.5 py-1.5 shadow-[0_1px_2px_rgba(51,65,85,0.04)]">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div ref={searchContainerRef} className="relative flex-1 min-w-[210px] max-w-sm">
            <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearch(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && searchMatches.length > 0) {
                  e.preventDefault();
                  setSearchOpen(true);
                  setActiveResultIdx((i) => (i + 1) % Math.min(searchMatches.length, 12));
                } else if (e.key === 'ArrowUp' && searchMatches.length > 0) {
                  e.preventDefault();
                  setSearchOpen(true);
                  const cap = Math.min(searchMatches.length, 12);
                  setActiveResultIdx((i) => (i - 1 + cap) % cap);
                } else if (e.key === 'Enter' && searchMatches.length > 0) {
                  e.preventDefault();
                  handleJumpToMatch(activeResultIdx, true);
                } else if (e.key === 'Escape') {
                  setSearchOpen(false);
                }
              }}
              placeholder={isGu ? 'નામ, શહેર, ગામ, Family ID શોધો...' : 'Search name, city, village, ID...'}
              aria-label={isGu ? 'પરિવાર વૃક્ષમાં સભ્ય શોધો' : 'Search member inside family tree'}
              aria-expanded={searchOpen && Boolean(query)}
              aria-controls="tree-search-results"
              className={cn(
                'w-full pl-8 py-1 rounded-lg border border-[#CBD5E1] text-xs h-[32px] outline-none focus:border-[#263B8C] focus:ring-2 focus:ring-[#263B8C]/15 transition-shadow',
                query ? 'pr-28' : 'pr-3'
              )}
            />
            {query && (
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                {searchMatches.length > 0 && (
                  <>
                    <span className="text-[10px] font-mono text-[#475569] px-1">
                      {activeResultIdx + 1}/{searchMatches.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleJumpToMatch(activeResultIdx - 1)}
                      aria-label={isGu ? 'અગાઉનું પરિણામ' : 'Previous match'}
                      className="h-5 w-5 inline-flex items-center justify-center rounded text-[#475569] hover:bg-[#F1F5F9] hover:text-[#263B8C] cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJumpToMatch(activeResultIdx + 1)}
                      aria-label={isGu ? 'આગળનું પરિણામ' : 'Next match'}
                      className="h-5 w-5 inline-flex items-center justify-center rounded text-[#475569] hover:bg-[#F1F5F9] hover:text-[#263B8C] cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSearchOpen(false);
                  }}
                  aria-label={isGu ? 'શોધ સાફ કરો' : 'Clear search'}
                  className="h-5 w-5 inline-flex items-center justify-center rounded text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#334155] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Instant Active Search Dropdown */}
            {searchOpen && query && (
              <div
                id="tree-search-results"
                role="listbox"
                className="absolute left-0 right-0 top-[36px] z-40 rounded-xl bg-white border border-[#CBD5E1] shadow-[0_14px_32px_-12px_rgba(38,59,140,0.28)] overflow-hidden"
              >
                <div className="px-3 py-1.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#475569]">
                  <span>
                    {searchMatches.length === 0
                      ? isGu ? 'કોઈ સભ્ય મળ્યો નથી' : 'No matching members'
                      : isGu
                      ? `${searchMatches.length} માંથી ${Math.min(searchMatches.length, 12)} પરિણામો`
                      : `Showing ${Math.min(searchMatches.length, 12)} of ${searchMatches.length} match${searchMatches.length === 1 ? '' : 'es'}`}
                  </span>
                  {searchMatches.length > 0 && (
                    <span className="text-[10px] text-[#64748B]">{isGu ? 'Enter થી જુઓ' : 'Enter to jump'}</span>
                  )}
                </div>

                {searchMatches.length > 0 && (
                  <ul className="max-h-64 overflow-y-auto divide-y divide-[#F1F5F9]">
                    {searchMatches.slice(0, 12).map((m, idx) => {
                      const gIdx = coords.get(m.id)?.gen ?? 0;
                      const pal = getGenStyle(gIdx);
                      const isActive = idx === activeResultIdx;
                      return (
                        <li key={m.id} role="option" aria-selected={isActive}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveResultIdx(idx)}
                            onClick={() => handleJumpToMatch(idx, true)}
                            className={cn(
                              'w-full text-left px-3 py-2 flex items-center gap-2.5 transition-colors cursor-pointer',
                              isActive ? 'bg-[#263B8C]/[0.07]' : 'hover:bg-[#F8FAFC]'
                            )}
                          >
                            <div className={cn('h-7 w-7 rounded-lg ring-1 flex items-center justify-center shrink-0 text-[10px] font-bold', pal.avatar)}>
                              {getInitials(displayName(m))}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#334155] truncate">{displayName(m)}</p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {m.member_code}
                                {m.family_code ? ` · ${m.family_code}` : ''}
                                {m.current_city ? ` · ${displayPlace(m.current_city)}` : ''}
                              </p>
                            </div>
                            <span className="shrink-0 text-[10px] font-mono font-semibold text-[#263B8C] bg-[#DBEAFE]/60 px-1.5 py-0.5 rounded">
                              {isGu ? `પેઢી ${gIdx + 1}` : `G${gIdx + 1}`}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div
            className="inline-flex items-center rounded-lg bg-[#F1F5F9] p-0.5 border border-[#E2E8F0]"
            role="tablist"
            aria-label={isGu ? 'પરિવાર વૃક્ષ દેખાવ' : 'Family tree view mode'}
          >
            {[
              { id: 'studio' as const, label: isGu ? 'લાઇનેજ સ્ટુડિયો' : 'Lineage Studio', icon: GitBranch },
              { id: 'timeline' as const, label: isGu ? 'પેઢી ક્રમ' : 'Timeline', icon: ListTree },
            ].map((vm) => {
              const Icon = vm.icon;
              const active = viewMode === vm.id;
              return (
                <button
                  key={vm.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(vm.id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2.5 h-[26px] text-xs font-medium cursor-pointer transition-colors',
                    active ? 'bg-white text-[#263B8C] shadow-sm font-semibold' : 'text-[#475569] hover:text-[#334155]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{vm.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Quick Language Switch synced globally */}
          <div
            className="inline-flex items-center rounded-full bg-[#F1F5F9] p-0.5 border border-[#CBD5E1]"
            role="group"
            aria-label={isGu ? 'ભાષા પસંદગી' : 'Language toggle'}
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={!isGu}
              className={cn(
                'px-2.5 h-[26px] rounded-full text-[11px] font-semibold cursor-pointer transition-colors',
                !isGu ? 'bg-[#263B8C] text-white shadow-sm' : 'text-[#475569] hover:text-[#334155]'
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('gu')}
              aria-pressed={isGu}
              className={cn(
                'px-2.5 h-[26px] rounded-full text-[11px] font-semibold cursor-pointer transition-colors',
                isGu ? 'bg-[#263B8C] text-white shadow-sm' : 'text-[#475569] hover:text-[#334155]'
              )}
            >
              ગુ
            </button>
          </div>

          {viewMode === 'studio' && (
            <>
              <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2" onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))} aria-label={isGu ? 'ઝૂમ આઉટ' : 'Zoom out'}>
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-mono text-[#475569] w-10 text-center">{Math.round(zoom * 100)}%</span>
              <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2" onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))} aria-label={isGu ? 'ઝૂમ ઇન' : 'Zoom in'}>
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" variant="ghost" className="min-h-0 h-8 px-2" onClick={() => { setZoom(1); setCollapsed({}); }} aria-label={isGu ? 'રીસેટ' : 'Reset view'}>
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <Button size="sm" variant="outline" className="min-h-0 h-8 px-3 text-xs" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> {isGu ? 'PDF' : 'Export PDF'}
          </Button>
          <Button size="sm" variant="gold" className="min-h-0 h-8 px-3 text-xs" onClick={onShareLink}>
            <Share2 className="h-3.5 w-3.5" /> {isGu ? 'શેર' : 'Share Link'}
          </Button>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: MODERN 2-PANE INTERACTIVE LINEAGE STUDIO (Full Widescreen!)
      ===================================================================== */}
      {viewMode === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left / Main Pedigree Drafting Canvas */}
          <div className="lg:col-span-8 xl:col-span-9 print-card rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div
              ref={canvasScrollRef}
              className="overflow-auto p-3 sm:p-5"
              style={{
                backgroundColor: '#F8FAFC',
                backgroundImage: 'radial-gradient(rgba(51, 65, 85, 0.09) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <div style={{ width: svgWidth * zoom, height: svgHeight * zoom, margin: '0 auto', position: 'relative' }}>
                <div style={{ width: svgWidth, height: svgHeight, transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative' }}>
                  <svg width={svgWidth} height={svgHeight} className="absolute inset-0 pointer-events-none" aria-hidden="true">
                    {unions.map((u) => {
                      const pa = coords.get(u.a);
                      const pb = coords.get(u.b);
                      if (!pa || !pb) return null;
                      const leftP = pa.x <= pb.x ? pa : pb;
                      const rightP = pa.x <= pb.x ? pb : pa;
                      const unionX = (leftP.x + CARD_W + rightP.x) / 2;
                      const unionY = leftP.y + CARD_H / 2;
                      const isActive = !activeRelated || activeRelated.has(u.a) || activeRelated.has(u.b);

                      return (
                        <g key={u.id} style={{ opacity: isActive ? 1 : 0.22, transition: 'opacity 0.2s ease' }}>
                          <line x1={leftP.x + CARD_W} y1={unionY} x2={rightP.x} y2={unionY} stroke="#C28E36" strokeWidth={2} />
                          <circle cx={unionX} cy={unionY} r={9} fill="#FFFFFF" stroke="#C28E36" strokeWidth={1.75} />
                          {u.children.map((cid) => {
                            const ch = coords.get(cid);
                            if (!ch) return null;
                            const cx = ch.x + CARD_W / 2;
                            const cy = ch.y;
                            const branchY = unionY + CARD_H / 2 + 30;
                            const kidActive = !activeRelated || activeRelated.has(cid) || activeRelated.has(u.a) || activeRelated.has(u.b);
                            return (
                              <g key={`${u.id}-${cid}`} style={{ opacity: kidActive ? 1 : 0.22 }}>
                                <path
                                  d={`M ${unionX} ${unionY + 9} L ${unionX} ${branchY} L ${cx} ${branchY} L ${cx} ${cy - 3}`}
                                  fill="none"
                                  stroke={kidActive && selected ? '#263B8C' : '#94A3B8'}
                                  strokeWidth={kidActive && selected ? 2 : 1.5}
                                  strokeLinejoin="round"
                                />
                                <circle cx={cx} cy={cy} r={3.5} fill="#263B8C" stroke="#FFFFFF" strokeWidth={1.25} />
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}

                    {singleBranches.map((sb) => {
                      const p = coords.get(sb.parentId);
                      if (!p) return null;
                      const px = p.x + CARD_W / 2;
                      const py = p.y + CARD_H;
                      return sb.children.map((cid) => {
                        const ch = coords.get(cid);
                        if (!ch) return null;
                        const cx = ch.x + CARD_W / 2;
                        const cy = ch.y;
                        const midY = (py + cy) / 2;
                        const isActive = !activeRelated || activeRelated.has(sb.parentId) || activeRelated.has(cid);
                        return (
                          <g key={`sb-${sb.parentId}-${cid}`} style={{ opacity: isActive ? 1 : 0.22 }}>
                            <path d={`M ${px} ${py} L ${px} ${midY} L ${cx} ${midY} L ${cx} ${cy - 3}`} fill="none" stroke="#64748B" strokeWidth={1.6} strokeLinejoin="round" />
                            <circle cx={cx} cy={cy} r={3.5} fill="#263B8C" stroke="#FFFFFF" strokeWidth={1.25} />
                          </g>
                        );
                      });
                    })}
                  </svg>

                  {/* Union Heart Icons + Clean Single Collapse Toggle */}
                  {unions.map((u) => {
                    const pa = coords.get(u.a);
                    const pb = coords.get(u.b);
                    if (!pa || !pb) return null;
                    const leftP = pa.x <= pb.x ? pa : pb;
                    const rightP = pa.x <= pb.x ? pb : pa;
                    const unionX = (leftP.x + CARD_W + rightP.x) / 2;
                    const unionY = leftP.y + CARD_H / 2;
                    const hasKids = (childrenOfMap.get(u.a) || []).length > 0 || (childrenOfMap.get(u.b) || []).length > 0;
                    const isCol = Boolean(collapsed[u.collapseKey]);

                    return (
                      <div key={`ub-${u.id}`} className="no-print">
                        <Heart className="h-2.5 w-2.5 fill-[#C28E36] text-[#C28E36] absolute pointer-events-none" style={{ left: unionX - 5, top: unionY - 5 }} />
                        {hasKids && (
                          <button
                            type="button"
                            onClick={() => setCollapsed((prev) => ({ ...prev, [u.collapseKey]: !prev[u.collapseKey] }))}
                            style={{ left: unionX, top: leftP.y + CARD_H - 11, transform: 'translateX(-50%)' }}
                            className="absolute inline-flex items-center gap-0.5 rounded-full bg-white border border-[#CBD5E1] hover:border-[#263B8C] text-[#334155] px-2 py-0.5 text-[11px] font-semibold shadow-sm cursor-pointer z-10"
                          >
                            {isCol ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                            <span>{isCol ? '+' : '−'}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* Minimal Left Generation Labels */}
                  {generations.map(([genIdx, nodes], i) => {
                    const first = coords.get(nodes[0]?.id);
                    if (!first) return null;
                    const pal = getGenStyle(i);
                    return (
                      <div key={`gl-${genIdx}`} className="absolute left-2 flex items-center gap-1.5" style={{ top: first.y + CARD_H / 2 - 12 }}>
                        <span className={cn('h-2 w-2 rounded-full', pal.dot)} />
                        <span className="text-xs font-mono font-semibold text-[#475569]">
                          {isGu ? `પેઢી ${genIdx + 1}` : `Gen ${genIdx + 1}`}
                        </span>
                      </div>
                    );
                  })}

                  {/* Crisp Interactive Member Nodes */}
                  {generations.flatMap(([, nodes], gi) =>
                    nodes.map((node) => {
                      const p = coords.get(node.id);
                      if (!p) return null;
                      const pal = getGenStyle(gi);
                      const isSelected = selected?.id === node.id;
                      const isMatch = isMemberMatch(node);
                      const isDimmed = Boolean(activeRelated && !activeRelated.has(node.id));

                      return (
                        <div
                          key={node.id}
                          className="absolute"
                          style={{
                            left: p.x,
                            top: p.y,
                            width: CARD_W,
                            opacity: isDimmed ? 0.42 : 1,
                            transition: 'opacity 0.2s ease',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectMember(node.id)}
                            style={{ height: CARD_H }}
                            className={cn(
                              'w-full text-left rounded-xl bg-white overflow-hidden border transition-all cursor-pointer flex flex-col justify-between',
                              isSelected
                                ? 'border-[#263B8C] ring-2 ring-[#263B8C]/20 shadow-[0_10px_24px_-10px_rgba(38,59,140,0.28)]'
                                : isMatch
                                ? 'border-[#C28E36] ring-2 ring-[#C28E36]/30'
                                : 'border-[#E2E8F0] hover:border-[#94A3B8] shadow-[0_1px_3px_rgba(51,65,85,0.06)]'
                            )}
                          >
                            <div className={cn('h-[3px] w-full shrink-0', pal.bar)} />
                            <div className="p-2.5 flex-1 flex flex-col justify-between">
                              <div className="flex items-start gap-2.5">
                                <div className={cn('h-8 w-8 rounded-lg ring-1 flex items-center justify-center shrink-0 text-xs font-bold', pal.avatar)}>
                                  {getInitials(displayName(node))}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-semibold text-xs text-[#334155] leading-tight line-clamp-2">{displayName(node)}</p>
                                  <p className="text-[11px] text-[#92400E] mt-0.5 truncate">{displayRelation(node.relation_to_head)}</p>
                                </div>
                              </div>
                              <div className="pt-1.5 border-t border-[#F1F5F9] flex items-center justify-between gap-1 text-[11px] text-[#475569]">
                                <span className="truncate">{displayPlace(node.current_city)}</span>
                                {canShowBlood(node) && (
                                  <span className="shrink-0 font-mono font-semibold text-[#263B8C]">{node.blood_group}</span>
                                )}
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Footer Status Bar */}
            <div className="no-print px-4 py-2 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36]" />
                  <span>{isGu ? 'લગ્ન સંબંધ' : 'Spouse'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-[#263B8C] rounded-full" />
                  <span>{isGu ? 'માતા-પિતા → સંતાન' : 'Lineage'}</span>
                </span>
              </div>
              <span className="font-mono">{generations.length} {isGu ? 'પેઢી' : 'Gen'} · {members.length} {isGu ? 'સભ્યો' : 'Members'}</span>
            </div>
          </div>

          {/* Right Docked Profile & Connections Inspector (Desktop lg+) */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 rounded-2xl bg-white border border-[#E2E8F0] p-5 sticky top-16">
            {selected ? renderInspector(selected) : (
              <p className="text-xs text-[#475569]">
                {isGu ? 'વિગતો જોવા માટે કોઈપણ સભ્ય પર ક્લિક કરો.' : 'Select any member to inspect details.'}
              </p>
            )}
          </aside>
        </div>
      )}

      {/* =====================================================================
          MODE 2: CLEAN GENERATION TIMELINE (Great for mobile, tablet & print)
      ===================================================================== */}
      {viewMode === 'timeline' && (
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 sm:p-5">
          {query && searchMatches.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-medium text-[#334155]">
                {isGu ? `"${search}" માટે કોઈ સભ્ય મળ્યો નથી.` : `No members match "${search}".`}
              </p>
              <Button size="sm" variant="outline" onClick={() => setSearch('')}>
                {isGu ? 'શોધ સાફ કરો' : 'Clear search'}
              </Button>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-8 space-y-7 before:content-[''] before:absolute before:left-2 sm:before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#E2E8F0]">
              {generations.map(([genIdx, nodes], gi) => {
                const visibleNodes = query ? nodes.filter((n) => searchMatchIds.has(n.id)) : nodes;
                if (visibleNodes.length === 0) return null;
                const pal = getGenStyle(gi);
                return (
                  <div key={`tl-${genIdx}`} className="relative space-y-3">
                    <span className={cn('absolute -left-6 sm:-left-8 top-1 h-4 w-4 rounded-full border-2 border-white shadow-sm', pal.dot)} />
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-[#334155]">
                        {isGu ? `પેઢી ${genIdx + 1}` : `Generation ${genIdx + 1}`}
                      </h3>
                      <span className={cn('rounded-full border px-2 py-0.5 text-xs font-mono font-semibold', pal.badge)}>
                        {visibleNodes.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                      {visibleNodes.map((node) => (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => handleSelectMember(node.id)}
                          className={cn(
                            'text-left rounded-xl border p-3.5 transition-all cursor-pointer flex items-center gap-3',
                            selected?.id === node.id
                              ? 'bg-white border-[#263B8C] ring-2 ring-[#263B8C]/15'
                              : isMemberMatch(node)
                              ? 'bg-white border-[#C28E36] ring-2 ring-[#C28E36]/30'
                              : 'bg-[#F8FAFC] hover:bg-white border-[#E2E8F0] hover:border-[#94A3B8]'
                          )}
                        >
                          <div className={cn('h-9 w-9 rounded-lg ring-1 flex items-center justify-center shrink-0 text-xs font-bold', pal.avatar)}>
                            {getInitials(displayName(node))}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm text-[#334155] truncate">{displayName(node)}</p>
                            <p className="text-xs text-[#92400E] truncate">
                              {displayRelation(node.relation_to_head)} · {displayGotra(node.gotra)}
                            </p>
                            <p className="text-xs text-[#475569] truncate">
                              {displayPlace(node.native_village)} → {displayPlace(node.current_city)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mobile / Tablet Modal Inspector */}
      <Modal
        open={mobileModalOpen && Boolean(selected)}
        onClose={() => setMobileModalOpen(false)}
        title={selected ? displayName(selected) : ''}
      >
        {selected && renderInspector(selected)}
      </Modal>
    </div>
  );
}
