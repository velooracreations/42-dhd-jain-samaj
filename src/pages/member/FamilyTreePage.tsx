import React, { useState } from 'react';
import { GitBranch, Plus, Database } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { FamilyTreeCanvas, getMemberDisplayName } from '@/components/FamilyTreeCanvas';
import { Button, EmptyState, Modal, SectionHeading, Select } from '@/components/ui/Primitives';

export function FamilyTreePage() {
  const { state, lang, addRelationship, loadSandboxPreviewData, notify } = useApp();
  const isGu = lang === 'gu';
  const [openAdd, setOpenAdd] = useState(false);
  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [relation, setRelation] = useState<'parent_child' | 'spouse' | 'adoptive_parent' | 'guardian'>('parent_child');

  const getMemberLabel = (m: Parameters<typeof getMemberDisplayName>[0]) =>
    getMemberDisplayName(m, isGu);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personA || !personB || personA === personB) return;
    addRelationship(personA, personB, relation);
    setOpenAdd(false);
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/family-tree?scope=members_only`;
    navigator.clipboard?.writeText(shareUrl);
    notify(
      isGu
        ? 'સભ્યો માટે સુરક્ષિત પરિવાર વૃક્ષ લિંક કોપી થઈ ગઈ છે! જાહેર સર્ચ એન્જિન માટે બ્લોક રહેશે.'
        : 'Controlled member-only tree link copied! Public search engines remain blocked.'
    );
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-3 sm:space-y-4">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="[&>div]:mb-0 [&_span]:mb-1">
          <SectionHeading
            as="h1"
            align="left"
            eyebrow={isGu ? 'બહુ-પેઢી વંશાવળી · સુરક્ષિત RLS' : 'Multi-Generation Genealogy · RLS Protected'}
            title={isGu ? 'ઇન્ટરેક્ટિવ પરિવાર વૃક્ષ' : 'Interactive Family Tree'}
          />
        </div>
        {state.members.length >= 2 && (
          <Button onClick={() => setOpenAdd(true)} className="shrink-0">
            <Plus className="h-4 w-4" /> {isGu ? 'સંબંધ ઉમેરો' : 'Add Relationship'}
          </Button>
        )}
      </div>

      {state.members.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title={isGu ? 'કોઈ પરિવાર વૃક્ષ લોડ થયેલ નથી' : 'No Family Tree Graph Loaded'}
          description={
            isGu
              ? 'ઝૂમ, સંકુચિત/વિસ્તાર, શોધ અને PDF નિકાસ ચકાસવા માટે પરીક્ષણ પરિવાર વૃક્ષ લોડ કરો — અથવા એડમિન દ્વારા સાચો ડેટા આયાત કરો.'
              : 'Load the [TEST] multi-generation sample tree to test zoom, collapse/expand, search, and PDF export — or import real records via Admin.'
          }
          action={
            <Button variant="gold" onClick={loadSandboxPreviewData}>
              <Database className="h-4 w-4" />{' '}
              {isGu ? '[પરીક્ષણ] ૩-પેઢી પરિવાર વૃક્ષ લોડ કરો' : 'Load [TEST] 3-Gen Family Tree'}
            </Button>
          }
        />
      ) : (
        <FamilyTreeCanvas
          members={state.members}
          relationships={state.relationships}
          onShareLink={handleShare}
          isAdmin={['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '')}
        />
      )}

      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={isGu ? 'નવો કૌટુંબિક સંબંધ સૂચવો' : 'Propose Family Relationship'}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Select
            label={isGu ? 'સભ્ય A (માતા-પિતા / જીવનસાથી)' : 'Member A (Parent / Spouse)'}
            value={personA}
            onChange={(e) => setPersonA(e.target.value)}
            required
          >
            <option value="">{isGu ? 'સભ્ય પસંદ કરો...' : 'Select member...'}</option>
            {state.members.map((m) => (
              <option key={m.id} value={m.id}>{getMemberLabel(m)}</option>
            ))}
          </Select>
          <Select
            label={isGu ? 'સંબંધનો પ્રકાર' : 'Relationship Type'}
            value={relation}
            onChange={(e) => setRelation(e.target.value as typeof relation)}
          >
            <option value="parent_child">{isGu ? 'માતા-પિતા → સંતાન' : 'Parent → Child'}</option>
            <option value="spouse">{isGu ? 'જીવનસાથી' : 'Spouse'}</option>
            <option value="adoptive_parent">{isGu ? 'દત્તક માતા-પિતા → સંતાન' : 'Adoptive Parent → Child'}</option>
            <option value="guardian">{isGu ? 'વાલી → આશ્રિત' : 'Guardian → Dependent'}</option>
          </Select>
          <Select
            label={isGu ? 'સભ્ય B (સંતાન / જીવનસાથી)' : 'Member B (Child / Spouse)'}
            value={personB}
            onChange={(e) => setPersonB(e.target.value)}
            required
          >
            <option value="">{isGu ? 'સભ્ય પસંદ કરો...' : 'Select member...'}</option>
            {state.members.map((m) => (
              <option key={m.id} value={m.id}>{getMemberLabel(m)}</option>
            ))}
          </Select>
          <p className="text-xs text-[#475569]">
            {isGu
              ? 'સભ્યો અથવા કુટુંબ પ્રતિનિધિ દ્વારા સબમિટ કરાયેલા ફેરફારો અધિકૃત એડમિનની મંજૂરી સુધી પેન્ડિંગ રહેશે.'
              : 'Changes submitted by members or Family Representatives stay pending until approved by an authorized Administrator.'}
          </p>
          <Button type="submit" className="w-full">
            {isGu ? 'સંબંધ સબમિટ કરો' : 'Submit Relationship'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
