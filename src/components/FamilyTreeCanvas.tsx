import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Printer, Share2, Search, ChevronDown, ChevronRight, Users } from 'lucide-react';
import type { FamilyRelationship, MemberProfile } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Modal } from './ui/Primitives';

interface Props {
  members: MemberProfile[];
  relationships: FamilyRelationship[];
  onShareLink: () => void;
  isAdmin?: boolean;
}

export function FamilyTreeCanvas({ members, relationships, onShareLink, isAdmin = false }: Props) {
  const { lang } = useApp();
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<MemberProfile | null>(null);

  const approvedRels = useMemo(
    () => relationships.filter((r) => r.approval_status === 'approved'),
    [relationships]
  );

  // Compute generational levels + SVG edge layout coordinates cleanly
  const { generations, spousePairs, parentEdges, coords, svgWidth, svgHeight } = useMemo(() => {
    const memberMap = new Map(members.map((m) => [m.id, m]));
    const parentsOf = new Map<string, string[]>();
    const childrenOf = new Map<string, string[]>();
    const spouses: [string, string][] = [];
    const pEdges: { from: string; to: string; type: string }[] = [];

    for (const rel of approvedRels) {
      if (!memberMap.has(rel.person_a_id) || !memberMap.has(rel.person_b_id)) continue;
      if (rel.relation === 'spouse') {
        spouses.push([rel.person_a_id, rel.person_b_id]);
      } else {
        parentsOf.set(rel.person_b_id, [...(parentsOf.get(rel.person_b_id) || []), rel.person_a_id]);
        childrenOf.set(rel.person_a_id, [...(childrenOf.get(rel.person_a_id) || []), rel.person_b_id]);
        pEdges.push({ from: rel.person_a_id, to: rel.person_b_id, type: rel.relation });
      }
    }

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
    for (const [a, b] of spouses) {
      const target = Math.max(level.get(a) ?? 0, level.get(b) ?? 0);
      level.set(a, target);
      level.set(b, target);
    }

    const hidden = new Set<string>();
    const hideDesc = (id: string) => {
      for (const childId of childrenOf.get(id) || []) {
        hidden.add(childId);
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

    const CARD_W = 264;
    const CARD_H = 124;
    const GAP_X = 48;
    const GAP_Y = 84;
    const maxCols = Math.max(1, ...gens.map(([, list]) => list.length));
    const totalW = Math.max(780, maxCols * CARD_W + (maxCols - 1) * GAP_X + 80);
    const totalH = gens.length * (CARD_H + GAP_Y) + 40;

    const pos = new Map<string, { x: number; y: number }>();
    gens.forEach(([, list], rowIdx) => {
      const rowW = list.length * CARD_W + (list.length - 1) * GAP_X;
      const startX = (totalW - rowW) / 2;
      const y = rowIdx * (CARD_H + GAP_Y) + 32;
      list.forEach((m, colIdx) => {
        pos.set(m.id, { x: startX + colIdx * (CARD_W + GAP_X), y });
      });
    });

    return { generations: gens, spousePairs: spouses, parentEdges: pEdges, coords: pos, svgWidth: totalW, svgHeight: totalH };
  }, [members, approvedRels, collapsed]);

  const query = search.trim().toLowerCase();
  const CARD_W = 264;
  const CARD_H = 124;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#E2E8F0] px-2.5 py-1.5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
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
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2.5" onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))} aria-label="Zoom out">
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs font-mono text-[#475569] w-10 text-center">{Math.round(zoom * 100)}%</span>
          <Button size="sm" variant="secondary" className="min-h-0 h-8 px-2.5" onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))} aria-label="Zoom in">
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" className="min-h-0 h-8 px-2.5" onClick={() => { setZoom(1); setCollapsed({}); }} aria-label="Reset view">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="min-h-0 h-8 px-3 text-xs" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> {lang === 'gu' ? 'PDF એક્સપોર્ટ' : 'Export PDF'}
          </Button>
          <Button size="sm" variant="gold" className="min-h-0 h-8 px-3 text-xs" onClick={onShareLink}>
            <Share2 className="h-3.5 w-3.5" /> {lang === 'gu' ? 'લિંક શેર કરો' : 'Share Link'}
          </Button>
        </div>
      </div>

      {/* Non-clipping zoomable SVG + Card graph viewport */}
      <div className="print-card overflow-auto rounded-2xl border border-[#E2E8F0] bg-heritage-pattern p-4 sm:p-6">
        <div style={{ width: svgWidth * zoom, height: svgHeight * zoom, margin: '0 auto', position: 'relative' }}>
          <div style={{ width: svgWidth, height: svgHeight, transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative' }}>
            {/* Real Relationship Connector Lines */}
            <svg width={svgWidth} height={svgHeight} className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {spousePairs.map(([a, b], i) => {
                const pa = coords.get(a);
                const pb = coords.get(b);
                if (!pa || !pb) return null;
                const y = pa.y + CARD_H / 2;
                return (
                  <line
                    key={`sp-${i}`}
                    x1={pa.x + CARD_W / 2}
                    y1={y}
                    x2={pb.x + CARD_W / 2}
                    y2={y}
                    stroke="#C28E36"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                );
              })}
              {parentEdges.map((edge, i) => {
                const pa = coords.get(edge.from);
                const pb = coords.get(edge.to);
                if (!pa || !pb) return null;
                const x1 = pa.x + CARD_W / 2;
                const y1 = pa.y + CARD_H;
                const x2 = pb.x + CARD_W / 2;
                const y2 = pb.y;
                const midY = (y1 + y2) / 2;
                return (
                  <path
                    key={`pc-${i}`}
                    d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                    fill="none"
                    stroke="#1E3A8A"
                    strokeWidth="2"
                    strokeOpacity="0.65"
                  />
                );
              })}
            </svg>

            {/* Generation labels */}
            {generations.map(([genIdx, nodes]) => {
              const first = coords.get(nodes[0]?.id);
              if (!first) return null;
              return (
                <span
                  key={`gl-${genIdx}`}
                  className="absolute left-2 text-xs font-semibold uppercase tracking-wider text-[#92400E] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E2E8F0]"
                  style={{ top: first.y - 22 }}
                >
                  {lang === 'gu' ? `પેઢી ${genIdx + 1}` : `Gen ${genIdx + 1}`}
                </span>
              );
            })}

            {/* Accessible Member Buttons */}
            {generations.flatMap(([, nodes]) =>
              nodes.map((node) => {
                const p = coords.get(node.id);
                if (!p) return null;
                const isMatch = Boolean(query && node.full_name_en.toLowerCase().includes(query));
                const hasChildren = parentEdges.some((e) => e.from === node.id);
                return (
                  <div key={node.id} className="absolute flex flex-col items-center" style={{ left: p.x, top: p.y, width: CARD_W }}>
                    <button
                      type="button"
                      onClick={() => setSelected(node)}
                      className={`w-full text-left rounded-xl bg-white border p-3.5 shadow-[0_2px_10px_rgba(41,41,41,0.06)] transition-all hover:border-[#1E3A8A] cursor-pointer ${
                        isMatch ? 'ring-2 ring-[#C28E36] border-[#1E3A8A] bg-[#F8FAFC]' : 'border-[#E2E8F0]'
                      }`}
                      style={{ height: CARD_H }}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="h-9 w-9 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center shrink-0">
                          <Users className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#0F172A] leading-snug line-clamp-2">{lang === 'gu' && node.full_name_gu ? node.full_name_gu : node.full_name_en}</p>
                          <p className="text-xs text-[#92400E] truncate">{node.relation_to_head} · {node.gotra}</p>
                        </div>
                      </div>
                      <div className="mt-3 pt-2 border-t border-[#F8FAFC] flex items-center justify-between gap-1 text-xs text-[#334155]">
                        <span className="truncate">{node.native_village}</span>
                        <span className="truncate">{node.current_city}</span>
                        {(isAdmin || node.privacy_settings.blood_group !== 'private') && node.blood_group !== 'unknown' && (
                          <Badge tone="burgundy">{node.blood_group}</Badge>
                        )}
                      </div>
                    </button>
                    {hasChildren && (
                      <button
                        type="button"
                        onClick={() => setCollapsed((prev) => ({ ...prev, [node.id]: !prev[node.id] }))}
                        className="no-print mt-1 inline-flex items-center gap-1 rounded-full bg-[#1E3A8A] text-[#FFFFFF] px-2.5 py-0.5 text-xs font-medium cursor-pointer"
                      >
                        {collapsed[node.id] ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        {collapsed[node.id] ? (lang === 'gu' ? 'ખોલો' : 'Expand') : (lang === 'gu' ? 'સંકોચો' : 'Collapse')}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name_en || ''}>
        {selected && (
          <div className="space-y-3 text-sm text-[#0F172A]">
            <div className="flex flex-wrap gap-2">
              <Badge tone="burgundy">{selected.member_code}</Badge>
              <Badge tone="gold">{selected.gotra}</Badge>
              <Badge tone="neutral">{selected.marital_status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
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
              <p className="pt-2 border-t border-[#E2E8F0]"><strong>Business / Org:</strong> {selected.business_name} ({selected.business_address})</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
