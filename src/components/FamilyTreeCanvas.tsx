import { useMemo, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Printer,
  Share2,
  Search,
  ChevronDown,
  ChevronRight,
  GitBranch,
  ListTree,
  Heart,
  MapPin,
  ArrowRight,
  Sparkles,
  Trees,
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

type ViewMode = 'vriksha' | 'tree' | 'timeline';

const GEN_PALETTE = [
  { bar: 'bg-[#C28E36]', avatar: 'bg-[#FEF3C7] text-[#92400E] ring-[#C28E36]/40', chip: 'text-[#92400E] bg-[#FEF3C7]/70 border-[#C28E36]/30', line: '#C28E36' },
  { bar: 'bg-[#1E3A8A]', avatar: 'bg-[#DBEAFE] text-[#1E3A8A] ring-[#1E3A8A]/30', chip: 'text-[#1E3A8A] bg-[#DBEAFE]/70 border-[#1E3A8A]/25', line: '#1E3A8A' },
  { bar: 'bg-[#0F172A]', avatar: 'bg-[#E2E8F0] text-[#0F172A] ring-[#334155]/25', chip: 'text-[#0F172A] bg-[#F1F5F9] border-[#CBD5E1]', line: '#334155' },
  { bar: 'bg-[#475569]', avatar: 'bg-[#F1F5F9] text-[#334155] ring-[#64748B]/25', chip: 'text-[#334155] bg-[#F8FAFC] border-[#CBD5E1]', line: '#475569' },
];

function getInitials(name: string): string {
  const cleaned = name.replace(/^\[TEST\]\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'M';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function FamilyTreeCanvas({ members, relationships, onShareLink, isAdmin = false }: Props) {
  const { lang } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>('vriksha');
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MemberProfile | null>(null);

  const approvedRels = useMemo(
    () => relationships.filter((r) => r.approval_status === 'approved'),
    [relationships]
  );

  // Build generational layout + unified couple-union branches (zero sloppy crossing lines!)
  const {
    generations,
    unions,
    singleBranches,
    coords,
    childrenOfMap,
    relatedIdsMap,
    svgWidth,
    svgHeight,
    CARD_W,
    CARD_H,
  } = useMemo(() => {
    const memberMap = new Map(members.map((m) => [m.id, m]));
    const parentsOf = new Map<string, string[]>();
    const childrenOf = new Map<string, string[]>();
    const spouseOf = new Map<string, string>();
    const spousePairs: [string, string][] = [];

    for (const rel of approvedRels) {
      if (!memberMap.has(rel.person_a_id) || !memberMap.has(rel.person_b_id)) continue;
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

    // Build fast lineage lookup map for hover spotlight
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

    const CARD_W = 248;
    const CARD_H = 116;
    const SPOUSE_GAP = 64;
    const UNIT_GAP = 56;
    const GAP_Y = 92;
    const RAIL_W = 132;
    const PAD_X = 36;
    const PAD_Y = 40;

    // Group each generation into couples + singles so spouses stay centered tightly together!
    type RowUnit = { members: MemberProfile[]; width: number };
    const rowUnits = new Map<number, RowUnit[]>();
    let maxRowWidth = 640;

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
      const total =
        units.reduce((sum, u) => sum + u.width, 0) + Math.max(0, units.length - 1) * UNIT_GAP;
      if (total > maxRowWidth) maxRowWidth = total;
      rowUnits.set(lv, units);
    }

    const totalW = RAIL_W + maxRowWidth + PAD_X * 2;
    const totalH = gens.length * (CARD_H + GAP_Y) + PAD_Y;
    const map = new Map<string, { x: number; y: number; gen: number }>();

    gens.forEach(([lv], genIdx) => {
      const units = rowUnits.get(lv) || [];
      const rowW =
        units.reduce((sum, u) => sum + u.width, 0) + Math.max(0, units.length - 1) * UNIT_GAP;
      let cursorX = RAIL_W + PAD_X + (maxRowWidth - rowW) / 2;
      const y = PAD_Y + genIdx * (CARD_H + GAP_Y);
      for (const u of units) {
        u.members.forEach((m, mi) => {
          map.set(m.id, { x: cursorX + mi * (CARD_W + SPOUSE_GAP), y, gen: genIdx });
        });
        cursorX += u.width + UNIT_GAP;
      }
    });

    // Build clean union connectors (spouses share ONE stem down to children!)
    const unionList: {
      id: string;
      a: string;
      b: string;
      children: string[];
      collapseKey: string;
    }[] = [];
    const handledParents = new Set<string>();

    for (const [a, b] of spousePairs) {
      if (!map.has(a) || !map.has(b)) continue;
      const kidSet = new Set<string>([
        ...(childrenOf.get(a) || []),
        ...(childrenOf.get(b) || []),
      ]);
      const visibleKids = Array.from(kidSet).filter((k) => map.has(k));
      handledParents.add(a);
      handledParents.add(b);
      unionList.push({
        id: `${a}-${b}`,
        a,
        b,
        children: visibleKids,
        collapseKey: a,
      });
    }

    // Any parent without a visible spouse in the graph gets a clean single-parent stem
    const singleList: { parentId: string; children: string[] }[] = [];
    childrenOf.forEach((kids, pId) => {
      if (handledParents.has(pId) || !map.has(pId)) return;
      const visKids = kids.filter((k) => map.has(k));
      if (visKids.length > 0) singleList.push({ parentId: pId, children: visKids });
    });

    return {
      generations: gens,
      unions: unionList,
      singleBranches: singleList,
      coords: map,
      childrenOfMap: childrenOf,
      relatedIdsMap: related,
      svgWidth: totalW,
      svgHeight: totalH,
      CARD_W,
      CARD_H,
    };
  }, [members, approvedRels, collapsed]);

  const query = search.trim().toLowerCase();
  const activeRelated = hoveredId ? relatedIdsMap.get(hoveredId) : null;

  const displayName = (m: MemberProfile) =>
    lang === 'gu' && m.full_name_gu ? m.full_name_gu : m.full_name_en;

  const canShowBlood = (m: MemberProfile) =>
    (isAdmin || m.privacy_settings.blood_group !== 'private') && m.blood_group !== 'unknown';

  const getGenStyle = (genIdx: number) => GEN_PALETTE[genIdx % GEN_PALETTE.length];

  const getHasAnyChild = (id: string) => (childrenOfMap.get(id) || []).length > 0;

  return (
    <div className="space-y-3">
      {/* Slim Unified Control Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#E2E8F0] px-2.5 py-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'gu' ? 'પરિવારના સભ્ય શોધો...' : 'Search member inside tree...'}
              aria-label="Search member inside family tree"
              className="w-full pl-8 pr-3 py-1 rounded-lg border border-[#CBD5E1] text-xs h-[32px] outline-none focus:border-[#1E3A8A]"
            />
          </div>

          {/* View Mode Switcher */}
          <div className="inline-flex items-center rounded-lg bg-[#F1F5F9] p-0.5 border border-[#E2E8F0]" role="tablist" aria-label="Family tree view mode">
            {[
              { id: 'vriksha' as const, label: lang === 'gu' ? 'વંશવૃક્ષ' : 'Tree', icon: Trees },
              { id: 'tree' as const, label: lang === 'gu' ? 'ચાર્ટ' : 'Chart', icon: GitBranch },
              { id: 'timeline' as const, label: lang === 'gu' ? 'ક્રમ' : 'Timeline', icon: ListTree },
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
                    active ? 'bg-white text-[#1E3A8A] shadow-sm font-semibold' : 'text-[#475569] hover:text-[#0F172A]'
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
          {(viewMode === 'vriksha' || viewMode === 'tree') && (
            <>
              <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2" onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))} aria-label="Zoom out">
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-mono text-[#475569] w-10 text-center">{Math.round(zoom * 100)}%</span>
              <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2" onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))} aria-label="Zoom in">
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" variant="ghost" className="min-h-0 h-8 px-2" onClick={() => { setZoom(1); setCollapsed({}); setHoveredId(null); }} aria-label="Reset view">
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <Button size="sm" variant="outline" className="min-h-0 h-8 px-3 text-xs" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> {lang === 'gu' ? 'PDF એક્સપોર્ટ' : 'Export PDF'}
          </Button>
          <Button size="sm" variant="gold" className="min-h-0 h-8 px-3 text-xs" onClick={onShareLink}>
            <Share2 className="h-3.5 w-3.5" /> {lang === 'gu' ? 'લિંક શેર કરો' : 'Share Link'}
          </Button>
        </div>
      </div>

      {/* =====================================================================
          MODE 1 (DEFAULT): ORGANIC BOTTOM-UP FAMILY TREE (Vanshavali Vriksha)
          Roots (Gen 1) at base → tapered gold/navy trunk → sweeping curved branches → crown!
      ===================================================================== */}
      {viewMode === 'vriksha' && (() => {
        const revGens = [...generations].reverse(); // Top = youngest crown, Bottom = Gen 1 roots!
        const V_CARD_W = 228;
        const V_CARD_H = 104;
        const V_SPOUSE_GAP = 48;
        const V_ROW_GAP = 86;
        const ROOT_H = 74;
        const PAD_TOP = 64;
        const PAD_SIDE = 56;
        const vWidth = Math.max(820, svgWidth + 40);
        const vHeight = PAD_TOP + revGens.length * (V_CARD_H + V_ROW_GAP) + ROOT_H;

        // Compute bottom-up coordinates centered around the sculpted trunk axis
        const trunkX = vWidth / 2;
        const vPos = new Map<string, { x: number; y: number; gen: number }>();
        const rowMeta: { genIdx: number; y: number; count: number; spread: number }[] = [];

        revGens.forEach(([lv, nodes], ri) => {
          const y = PAD_TOP + ri * (V_CARD_H + V_ROW_GAP);
          const rowW = nodes.length * V_CARD_W + Math.max(0, nodes.length - 1) * V_SPOUSE_GAP;
          const startX = trunkX - rowW / 2;
          nodes.forEach((n, ni) => {
            vPos.set(n.id, { x: startX + ni * (V_CARD_W + V_SPOUSE_GAP), y, gen: lv });
          });
          rowMeta.push({ genIdx: lv, y, count: nodes.length, spread: rowW });
        });

        const baseRootY = vHeight - 24;
        const canopyCenterY = PAD_TOP + (revGens.length * (V_CARD_H + V_ROW_GAP)) / 2 - 28;
        const canopyRx = Math.min(vWidth * 0.44, 420);
        const canopyRy = Math.max(150, revGens.length * 98);

        return (
          <div
            className="print-card overflow-auto rounded-2xl border border-[#CBD5E1] p-3 sm:p-5"
            style={{
              background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 55%, #F1F5F9 100%)',
            }}
          >
            <div style={{ width: vWidth * zoom, height: vHeight * zoom, margin: '0 auto', position: 'relative' }}>
              <div style={{ width: vWidth, height: vHeight, transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative' }}>
                <svg width={vWidth} height={vHeight} className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  <defs>
                    <linearGradient id="trunkGrad" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#78350F" stopOpacity="0.88" />
                      <stop offset="48%" stopColor="#C28E36" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.65" />
                    </linearGradient>
                    <radialGradient id="canopySoft" cx="50%" cy="48%" r="55%">
                      <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.55" />
                      <stop offset="60%" stopColor="#FEF3C7" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Soft translucent heritage canopy silhouette behind crown */}
                  <ellipse cx={trunkX} cy={canopyCenterY} rx={canopyRx} ry={canopyRy} fill="url(#canopySoft)" />
                  <circle cx={trunkX - canopyRx * 0.48} cy={canopyCenterY + 20} r={120} fill="#E0E7FF" fillOpacity="0.32" />
                  <circle cx={trunkX + canopyRx * 0.48} cy={canopyCenterY + 18} r={118} fill="#FEF3C7" fillOpacity="0.28" />

                  {/* Grounded soil/root arch */}
                  <ellipse cx={trunkX} cy={baseRootY + 6} rx={170} ry={14} fill="#C28E36" fillOpacity="0.18" />
                  <path
                    d={`M ${trunkX - 110} ${baseRootY + 4} Q ${trunkX - 45} ${baseRootY - 12}, ${trunkX - 16} ${baseRootY - 40} L ${trunkX + 16} ${baseRootY - 40} Q ${trunkX + 45} ${baseRootY - 12}, ${trunkX + 110} ${baseRootY + 4}`}
                    fill="url(#trunkGrad)"
                    fillOpacity="0.45"
                  />
                  {/* Sculpted curved main trunk rising upward through generations */}
                  <path
                    d={`M ${trunkX - 18} ${baseRootY - 24} Q ${trunkX - 9} ${vHeight * 0.56}, ${trunkX - 5} ${PAD_TOP + V_CARD_H + 10} L ${trunkX + 5} ${PAD_TOP + V_CARD_H + 10} Q ${trunkX + 9} ${vHeight * 0.56}, ${trunkX + 18} ${baseRootY - 24} Z`}
                    fill="url(#trunkGrad)"
                    fillOpacity="0.26"
                  />

                  {/* Organic sweeping root tendrils */}
                  {[-120, -68, 68, 120].map((dx) => (
                    <path
                      key={`rt-${dx}`}
                      d={`M ${trunkX + (dx > 0 ? 12 : -12)} ${baseRootY - 18} Q ${trunkX + dx * 0.55} ${baseRootY - 2}, ${trunkX + dx} ${baseRootY + 6}`}
                      fill="none"
                      stroke="#92400E"
                      strokeOpacity="0.38"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Marriage union golden rings inside tree rows */}
                  {unions.map((u) => {
                    const pa = vPos.get(u.a);
                    const pb = vPos.get(u.b);
                    if (!pa || !pb) return null;
                    const leftP = pa.x <= pb.x ? pa : pb;
                    const rightP = pa.x <= pb.x ? pb : pa;
                    const midX = (leftP.x + V_CARD_W + rightP.x) / 2;
                    const midY = leftP.y + V_CARD_H / 2;
                    const hl = !activeRelated || activeRelated.has(u.a) || activeRelated.has(u.b);
                    return (
                      <g key={`vu-${u.id}`} style={{ opacity: hl ? 1 : 0.2, transition: 'opacity 0.22s ease' }}>
                        <line x1={leftP.x + V_CARD_W} y1={midY} x2={rightP.x} y2={midY} stroke="#C28E36" strokeWidth={2.8} />
                        <circle cx={midX} cy={midY} r={10} fill="#FFFFFF" stroke="#C28E36" strokeWidth={2} />
                        {/* Curved botanical branches rising UP from couple center to each child */}
                        {u.children.map((cid) => {
                          const ch = vPos.get(cid);
                          if (!ch) return null;
                          const cx = ch.x + V_CARD_W / 2;
                          const cy = ch.y + V_CARD_H;
                          const ctrlY = (midY + cy) / 2;
                          return (
                            <g key={`vb-${u.id}-${cid}`}>
                              <path
                                d={`M ${midX} ${midY - 10} C ${midX} ${ctrlY}, ${cx} ${ctrlY}, ${cx} ${cy}`}
                                fill="none"
                                stroke={hoveredId && hl ? '#1E3A8A' : '#92400E'}
                                strokeOpacity={hoveredId && hl ? 0.9 : 0.65}
                                strokeWidth={hoveredId && hl ? 3.2 : 2.6}
                                strokeLinecap="round"
                              />
                              <circle cx={cx} cy={cy} r={4.5} fill="#C28E36" stroke="#FFFFFF" strokeWidth={1.5} />
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Single-parent rising curved branches */}
                  {singleBranches.map((sb) => {
                    const p = vPos.get(sb.parentId);
                    if (!p) return null;
                    const px = p.x + V_CARD_W / 2;
                    const py = p.y;
                    return sb.children.map((cid) => {
                      const ch = vPos.get(cid);
                      if (!ch) return null;
                      const cx = ch.x + V_CARD_W / 2;
                      const cy = ch.y + V_CARD_H;
                      const ctrlY = (py + cy) / 2;
                      const hl = !activeRelated || activeRelated.has(sb.parentId) || activeRelated.has(cid);
                      return (
                        <g key={`vsb-${sb.parentId}-${cid}`} style={{ opacity: hl ? 1 : 0.2 }}>
                          <path
                            d={`M ${px} ${py} C ${px} ${ctrlY}, ${cx} ${ctrlY}, ${cx} ${cy}`}
                            fill="none"
                            stroke="#1E3A8A"
                            strokeOpacity={0.6}
                            strokeWidth={2.4}
                            strokeLinecap="round"
                          />
                          <circle cx={cx} cy={cy} r={4} fill="#1E3A8A" stroke="#FFFFFF" strokeWidth={1.5} />
                        </g>
                      );
                    });
                  })}
                </svg>

                {/* Subtle generation labels along far left */}
                {rowMeta.map((rm) => (
                  <span
                    key={`vrl-${rm.genIdx}`}
                    className="absolute text-xs font-mono font-semibold text-[#475569] bg-white/90 border border-[#E2E8F0] rounded-full px-2.5 py-0.5 shadow-sm"
                    style={{ left: Math.max(12, PAD_SIDE - 42), top: rm.y + V_CARD_H / 2 - 12 }}
                  >
                    {rm.genIdx === 0
                      ? lang === 'gu' ? 'મૂળ · પેઢી 1' : 'Roots · Gen 1'
                      : lang === 'gu' ? `પેઢી ${rm.genIdx + 1}` : `Gen ${rm.genIdx + 1}`}
                  </span>
                ))}

                {/* Root Pedestal Title */}
                <div
                  className="absolute text-center pointer-events-none"
                  style={{ left: trunkX - 110, top: baseRootY - 12, width: 220 }}
                >
                  <span className="inline-block rounded-full bg-[#0F172A] text-[#E7C88B] px-3.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] shadow-sm">
                    {lang === 'gu' ? 'પરિવાર વંશવૃક્ષ' : 'Family Lineage Tree'}
                  </span>
                </div>

                {/* Heart union badges on tree */}
                {unions.map((u) => {
                  const pa = vPos.get(u.a);
                  const pb = vPos.get(u.b);
                  if (!pa || !pb) return null;
                  const leftP = pa.x <= pb.x ? pa : pb;
                  const rightP = pa.x <= pb.x ? pb : pa;
                  const midX = (leftP.x + V_CARD_W + rightP.x) / 2;
                  const midY = leftP.y + V_CARD_H / 2;
                  return (
                    <span
                      key={`vh-${u.id}`}
                      aria-hidden="true"
                      className="absolute flex items-center justify-center pointer-events-none"
                      style={{ left: midX - 6, top: midY - 6, width: 12, height: 12 }}
                    >
                      <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36]" />
                    </span>
                  );
                })}

                {/* Leaf-Styled Member Cards */}
                {revGens.flatMap(([, nodes]) =>
                  nodes.map((node) => {
                    const p = vPos.get(node.id);
                    if (!p) return null;
                    const pal = getGenStyle(p.gen);
                    const isMatch = Boolean(query && displayName(node).toLowerCase().includes(query));
                    const isDimmed = Boolean(activeRelated && !activeRelated.has(node.id));
                    const isHovered = hoveredId === node.id;
                    return (
                      <div
                        key={`vc-${node.id}`}
                        className="absolute"
                        style={{
                          left: p.x,
                          top: p.y,
                          width: V_CARD_W,
                          opacity: isDimmed ? 0.35 : 1,
                          transition: 'opacity 0.22s ease',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(node)}
                          onMouseEnter={() => setHoveredId(node.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onFocus={() => setHoveredId(node.id)}
                          onBlur={() => setHoveredId(null)}
                          style={{ height: V_CARD_H }}
                          className={cn(
                            'w-full text-left rounded-2xl bg-white/95 backdrop-blur-sm overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-[0_6px_20px_-8px_rgba(15,23,42,0.14)]',
                            isMatch
                              ? 'ring-2 ring-[#C28E36] border-[#C28E36]'
                              : isHovered
                              ? 'border-[#1E3A8A] shadow-[0_12px_28px_-10px_rgba(30,58,138,0.28)] -translate-y-0.5'
                              : 'border-[#E2E8F0] hover:border-[#C28E36]'
                          )}
                        >
                          <div className={cn('h-1 w-full shrink-0', pal.bar)} />
                          <div className="p-2.5 flex-1 flex flex-col justify-between">
                            <div className="flex items-start gap-2">
                              <div className={cn('h-8 w-8 rounded-full ring-1 flex items-center justify-center shrink-0 text-xs font-bold', pal.avatar)}>
                                {getInitials(displayName(node))}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-[13px] text-[#0F172A] leading-tight line-clamp-2">{displayName(node)}</p>
                                <p className="text-[11px] text-[#92400E] truncate">{node.relation_to_head} · {node.gotra}</p>
                              </div>
                            </div>
                            <div className="pt-1.5 border-t border-[#F1F5F9] flex items-center justify-between gap-1 text-[11px] text-[#475569]">
                              <span className="truncate">{node.native_village} → <strong className="text-[#0F172A]">{node.current_city}</strong></span>
                              {canShowBlood(node) && (
                                <span className="shrink-0 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] px-1.5 py-0.5 font-semibold">{node.blood_group}</span>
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

            <div className="no-print mt-2 pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36]" />
                  <span>{lang === 'gu' ? 'લગ્ન સંબંધ' : 'Marriage Union'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-5 bg-[#92400E] rounded-full" />
                  <span>{lang === 'gu' ? 'મૂળ થી નવી પેઢી' : 'Roots → Rising Branches'}</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[#1E3A8A]">
                  <Sparkles className="h-3 w-3" />
                  {lang === 'gu' ? 'હોવર કરીને કુળ સંબંધ જુઓ' : 'Hover any member to spotlight lineage'}
                </span>
              </div>
              <div className="font-mono text-[#334155]">
                {generations.length} {lang === 'gu' ? 'પેઢી' : 'Generations'} · {members.length} {lang === 'gu' ? 'સભ્યો' : 'Members'}
              </div>
            </div>
          </div>
        );
      })()}

      {/* =====================================================================
          MODE 2: TOP-DOWN HERITAGE CHART (Blueprint dot-grid + orthogonal unions)
      ===================================================================== */}
      {viewMode === 'tree' && (
        <div
          className="print-card overflow-auto rounded-2xl border border-[#CBD5E1]/90 p-3 sm:p-5 relative"
          style={{
            backgroundColor: '#F8FAFC',
            backgroundImage: 'radial-gradient(rgba(30, 58, 138, 0.11) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div style={{ width: svgWidth * zoom, height: svgHeight * zoom, margin: '0 auto', position: 'relative' }}>
            <div style={{ width: svgWidth, height: svgHeight, transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative' }}>
              {/* Precision SVG Marriage Unions & Orthogonal Branch Stems */}
              <svg width={svgWidth} height={svgHeight} className="absolute inset-0 pointer-events-none" aria-hidden="true">
                {unions.map((u) => {
                  const pa = coords.get(u.a);
                  const pb = coords.get(u.b);
                  if (!pa || !pb) return null;
                  const leftP = pa.x <= pb.x ? pa : pb;
                  const rightP = pa.x <= pb.x ? pb : pa;
                  const unionX = (leftP.x + CARD_W + rightP.x) / 2;
                  const unionY = leftP.y + CARD_H / 2;
                  const isHighlighted = !activeRelated || activeRelated.has(u.a) || activeRelated.has(u.b);

                  return (
                    <g key={u.id} style={{ opacity: isHighlighted ? 1 : 0.2, transition: 'opacity 0.25s ease' }}>
                      {/* Gold marriage bridge between inner edges of spouses */}
                      <line
                        x1={leftP.x + CARD_W}
                        y1={unionY}
                        x2={rightP.x}
                        y2={unionY}
                        stroke="#C28E36"
                        strokeWidth={2.5}
                      />
                      {/* Central union junction disc */}
                      <circle cx={unionX} cy={unionY} r={11} fill="#FFFFFF" stroke="#C28E36" strokeWidth={2} />
                      {/* Clean orthogonal stems dropping from exact marriage center to each child */}
                      {u.children.map((childId) => {
                        const ch = coords.get(childId);
                        if (!ch) return null;
                        const cx = ch.x + CARD_W / 2;
                        const cy = ch.y;
                        const branchY = unionY + CARD_H / 2 + 34;
                        const childActive = !activeRelated || activeRelated.has(childId) || activeRelated.has(u.a) || activeRelated.has(u.b);
                        return (
                          <g key={`${u.id}-${childId}`} style={{ opacity: childActive ? 1 : 0.25 }}>
                            <path
                              d={`M ${unionX} ${unionY + 11} L ${unionX} ${branchY} L ${cx} ${branchY} L ${cx} ${cy - 4}`}
                              fill="none"
                              stroke={hoveredId && childActive ? '#1E3A8A' : '#64748B'}
                              strokeWidth={hoveredId && childActive ? 2.4 : 1.8}
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                            <circle cx={cx} cy={cy} r={4} fill="#1E3A8A" stroke="#FFFFFF" strokeWidth={1.5} />
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

                {/* Single-parent clean orthogonal branches */}
                {singleBranches.map((sb) => {
                  const p = coords.get(sb.parentId);
                  if (!p) return null;
                  const px = p.x + CARD_W / 2;
                  const py = p.y + CARD_H;
                  return sb.children.map((childId) => {
                    const ch = coords.get(childId);
                    if (!ch) return null;
                    const cx = ch.x + CARD_W / 2;
                    const cy = ch.y;
                    const midY = (py + cy) / 2;
                    const isHighlighted = !activeRelated || activeRelated.has(sb.parentId) || activeRelated.has(childId);
                    return (
                      <g key={`sb-${sb.parentId}-${childId}`} style={{ opacity: isHighlighted ? 1 : 0.2, transition: 'opacity 0.25s ease' }}>
                        <path
                          d={`M ${px} ${py} L ${px} ${midY} L ${cx} ${midY} L ${cx} ${cy - 4}`}
                          fill="none"
                          stroke={hoveredId && isHighlighted ? '#1E3A8A' : '#64748B'}
                          strokeWidth={hoveredId && isHighlighted ? 2.4 : 1.8}
                          strokeLinejoin="round"
                        />
                        <circle cx={cx} cy={cy} r={4} fill="#1E3A8A" stroke="#FFFFFF" strokeWidth={1.5} />
                      </g>
                    );
                  });
                })}
              </svg>

              {/* Marriage Union Heart Badges + Single Clean Couple Collapse Pill */}
              {unions.map((u) => {
                const pa = coords.get(u.a);
                const pb = coords.get(u.b);
                if (!pa || !pb) return null;
                const leftP = pa.x <= pb.x ? pa : pb;
                const rightP = pa.x <= pb.x ? pb : pa;
                const unionX = (leftP.x + CARD_W + rightP.x) / 2;
                const unionY = leftP.y + CARD_H / 2;
                const hasHiddenOrKids = getHasAnyChild(u.a) || getHasAnyChild(u.b);
                const isCol = Boolean(collapsed[u.collapseKey]);

                return (
                  <div key={`ub-${u.id}`} className="no-print">
                    <span
                      aria-hidden="true"
                      className="absolute flex items-center justify-center pointer-events-none text-[#92400E]"
                      style={{ left: unionX - 6, top: unionY - 6, width: 12, height: 12 }}
                    >
                      <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36]" />
                    </span>
                    {hasHiddenOrKids && (
                      <button
                        type="button"
                        onClick={() => setCollapsed((prev) => ({ ...prev, [u.collapseKey]: !prev[u.collapseKey] }))}
                        title={isCol ? 'Expand children' : 'Collapse children'}
                        style={{ left: unionX, top: leftP.y + CARD_H - 12, transform: 'translateX(-50%)' }}
                        className="absolute inline-flex items-center gap-0.5 rounded-full bg-[#1E3A8A] hover:bg-[#172554] text-white px-2.5 py-0.5 text-[11px] font-semibold shadow-sm cursor-pointer z-10 border border-white"
                      >
                        {isCol ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        <span>{isCol ? (lang === 'gu' ? 'ખોલો' : 'Expand') : (lang === 'gu' ? 'સંકોચો' : 'Hide')}</span>
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Left Generation Milestone Rail */}
              {generations.map(([genIdx, nodes], i) => {
                const first = coords.get(nodes[0]?.id);
                if (!first) return null;
                const pal = getGenStyle(i);
                return (
                  <div
                    key={`gl-${genIdx}`}
                    className="absolute left-2 flex flex-col gap-0.5"
                    style={{ top: first.y + CARD_H / 2 - 22, width: 112 }}
                  >
                    <span className={cn('inline-flex items-center justify-between rounded-lg border px-2.5 py-1 text-xs font-semibold', pal.chip)}>
                      <span>{lang === 'gu' ? `પેઢી ${genIdx + 1}` : `Gen ${genIdx + 1}`}</span>
                      <span className="font-mono opacity-75">{nodes.length}</span>
                    </span>
                    <span className="text-[11px] text-[#475569] pl-1">
                      {genIdx === 0
                        ? lang === 'gu' ? 'મૂળ વડીલો' : 'Roots'
                        : genIdx === 1
                        ? lang === 'gu' ? 'બીજી પેઢી' : 'Parents'
                        : lang === 'gu' ? 'નવી પેઢી' : 'Next Gen'}
                    </span>
                  </div>
                );
              })}

              {/* Refined Generation-Coded Monogram Member Cards */}
              {generations.flatMap(([, nodes], gi) =>
                nodes.map((node) => {
                  const p = coords.get(node.id);
                  if (!p) return null;
                  const pal = getGenStyle(gi);
                  const isMatch = Boolean(query && displayName(node).toLowerCase().includes(query));
                  const isDimmed = Boolean(activeRelated && !activeRelated.has(node.id));
                  const isHovered = hoveredId === node.id;

                  return (
                    <div
                      key={node.id}
                      className="absolute"
                      style={{
                        left: p.x,
                        top: p.y,
                        width: CARD_W,
                        opacity: isDimmed ? 0.35 : 1,
                        transition: 'opacity 0.22s ease, transform 0.22s ease',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelected(node)}
                        onMouseEnter={() => setHoveredId(node.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onFocus={() => setHoveredId(node.id)}
                        onBlur={() => setHoveredId(null)}
                        style={{ height: CARD_H }}
                        className={cn(
                          'w-full text-left rounded-2xl bg-white overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-[0_2px_12px_-4px_rgba(15,23,42,0.09)]',
                          isMatch
                            ? 'ring-2 ring-[#C28E36] border-[#C28E36] shadow-[0_10px_28px_-10px_rgba(194,142,54,0.4)]'
                            : isHovered
                            ? 'border-[#1E3A8A] shadow-[0_12px_28px_-10px_rgba(30,58,138,0.28)] -translate-y-0.5'
                            : 'border-[#E2E8F0] hover:border-[#1E3A8A]/60'
                        )}
                      >
                        <div className={cn('h-1 w-full shrink-0', pal.bar)} />
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <div className="flex items-start gap-2.5">
                            <div className={cn('h-9 w-9 rounded-full ring-1 flex items-center justify-center shrink-0 text-xs font-bold tracking-wide', pal.avatar)}>
                              {getInitials(displayName(node))}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-sm text-[#0F172A] leading-tight line-clamp-2">
                                {displayName(node)}
                              </p>
                              <p className="text-xs text-[#92400E] mt-0.5 truncate">
                                {node.relation_to_head} · {node.gotra}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-1 text-xs text-[#475569]">
                            <span className="inline-flex items-center gap-1 truncate min-w-0">
                              <MapPin className="h-3 w-3 shrink-0 text-[#94A3B8]" />
                              <span className="truncate">{node.native_village}</span>
                              <ArrowRight className="h-2.5 w-2.5 shrink-0 opacity-50" />
                              <span className="truncate text-[#0F172A] font-medium">{node.current_city}</span>
                            </span>
                            {canShowBlood(node) && (
                              <span className="shrink-0 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] px-2 py-0.5 text-[11px] font-semibold">
                                {node.blood_group}
                              </span>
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

          {/* Crisp Canvas Legend & Lineage Summary Strip */}
          <div className="no-print mt-3 pt-2.5 border-t border-[#CBD5E1]/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-5 bg-[#C28E36] rounded-full" />
                <Heart className="h-3 w-3 fill-[#C28E36] text-[#C28E36]" />
                <span>{lang === 'gu' ? 'લગ્ન સંબંધ' : 'Marriage Union'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-5 bg-[#64748B] rounded-full" />
                <span className="h-2 w-2 rounded-full bg-[#1E3A8A]" />
                <span>{lang === 'gu' ? 'માતા-પિતા → સંતાન' : 'Parent → Child'}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[#1E3A8A]">
                <Sparkles className="h-3 w-3" />
                {lang === 'gu' ? 'કુળ સંબંધ જોવા કોઈપણ કાર્ડ પર હોવર કરો' : 'Hover any member to spotlight their lineage'}
              </span>
            </div>
            <div className="font-mono text-[#334155]">
              {generations.length} {lang === 'gu' ? 'પેઢી' : 'Generations'} · {members.length} {lang === 'gu' ? 'સભ્યો' : 'Members'}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 3: VANSHAVALI TIMELINE RIBBON (Gorgeous on mobile, tablet & print!)
      ===================================================================== */}
      {viewMode === 'timeline' && (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-8">
          <div className="relative pl-6 sm:pl-8 space-y-8 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#C28E36] before:via-[#1E3A8A] before:to-[#CBD5E1]">
            {generations.map(([genIdx, nodes], gi) => {
              const pal = getGenStyle(gi);
              return (
                <div key={`tl-${genIdx}`} className="relative space-y-3">
                  <span className={cn('absolute -left-6 sm:-left-8 top-0.5 h-5 w-5 rounded-full border-2 border-white shadow', pal.bar)} />
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {lang === 'gu' ? `પેઢી ${genIdx + 1}` : `Generation ${genIdx + 1}`}
                    </h3>
                    <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-mono font-semibold', pal.chip)}>
                      {nodes.length} {lang === 'gu' ? 'સભ્યો' : 'members'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {nodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelected(node)}
                        className="text-left rounded-xl bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-[#1E3A8A]/50 p-3.5 transition-all cursor-pointer flex items-center gap-3"
                      >
                        <div className={cn('h-10 w-10 rounded-full ring-1 flex items-center justify-center shrink-0 text-xs font-bold', pal.avatar)}>
                          {getInitials(displayName(node))}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#0F172A] truncate">{displayName(node)}</p>
                          <p className="text-xs text-[#92400E] truncate">{node.relation_to_head} · {node.gotra}</p>
                          <p className="text-xs text-[#475569] truncate">{node.native_village} → {node.current_city}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Privacy-Respecting Member Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? displayName(selected) : ''}>
        {selected && (
          <div className="space-y-4 text-sm text-[#0F172A]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="burgundy">{selected.member_code}</Badge>
              <Badge tone="gold">{selected.gotra}</Badge>
              <Badge tone="neutral">{selected.marital_status}</Badge>
              {canShowBlood(selected) && <Badge tone="burgundy">{selected.blood_group}</Badge>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
              <p><strong>Father:</strong> {selected.father_name}</p>
              <p><strong>Mother:</strong> {selected.mother_name}</p>
              <p><strong>Spouse:</strong> {selected.spouse_name || '—'}</p>
              <p><strong>DOB:</strong> {selected.dob || '—'}</p>
              <p><strong>Native Village:</strong> {selected.native_village}</p>
              <p><strong>Current City:</strong> {selected.current_city}</p>
              <p><strong>Education:</strong> {selected.education || '—'}</p>
              <p><strong>Occupation:</strong> {selected.occupation_type || '—'}</p>
            </div>
            {selected.business_name && (
              <p className="pt-2 border-t border-[#E2E8F0]">
                <strong>Business / Org:</strong> {selected.business_name} {selected.business_address ? `(${selected.business_address})` : ''}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
