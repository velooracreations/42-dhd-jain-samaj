import React, { useState } from 'react';
import { GitBranch, Plus, Database } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { FamilyTreeCanvas } from '@/components/FamilyTreeCanvas';
import { Button, EmptyState, Modal, SectionHeading, Select } from '@/components/ui/Primitives';

export function FamilyTreePage() {
  const { state, addRelationship, loadSandboxPreviewData, notify } = useApp();
  const [openAdd, setOpenAdd] = useState(false);
  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [relation, setRelation] = useState<'parent_child' | 'spouse' | 'adoptive_parent' | 'guardian'>('parent_child');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personA || !personB || personA === personB) return;
    addRelationship(personA, personB, relation);
    setOpenAdd(false);
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/family-tree?scope=members_only`;
    navigator.clipboard?.writeText(shareUrl);
    notify('Controlled member-only tree link copied! Public search engines remain blocked.');
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          as="h1"
          align="left"
          eyebrow="Multi-Generation Genealogy · RLS Protected"
          title="Interactive Family Tree"
          subtitle="Zoom, expand/collapse branches, click member cards, export PDF, and propose relationship edits for Admin approval."
        />
        {state.members.length >= 2 && (
          <Button onClick={() => setOpenAdd(true)} className="shrink-0">
            <Plus className="h-4 w-4" /> Add Relationship
          </Button>
        )}
      </div>

      {state.members.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No Family Tree Graph Loaded"
          description="Load the [TEST] multi-generation sample tree to test zoom, collapse/expand, search, and PDF export — or import real records via Admin."
          action={
            <Button variant="gold" onClick={loadSandboxPreviewData}>
              <Database className="h-4 w-4" /> Load [TEST] 3-Gen Family Tree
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

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Propose Family Relationship">
        <form onSubmit={handleAdd} className="space-y-4">
          <Select label="Member A (Parent / Spouse)" value={personA} onChange={(e) => setPersonA(e.target.value)} required>
            <option value="">Select member...</option>
            {state.members.map((m) => (
              <option key={m.id} value={m.id}>{m.full_name_en}</option>
            ))}
          </Select>
          <Select label="Relationship Type" value={relation} onChange={(e) => setRelation(e.target.value as typeof relation)}>
            <option value="parent_child">Parent → Child</option>
            <option value="spouse">Spouse</option>
            <option value="adoptive_parent">Adoptive Parent → Child</option>
            <option value="guardian">Guardian → Dependent</option>
          </Select>
          <Select label="Member B (Child / Spouse)" value={personB} onChange={(e) => setPersonB(e.target.value)} required>
            <option value="">Select member...</option>
            {state.members.map((m) => (
              <option key={m.id} value={m.id}>{m.full_name_en}</option>
            ))}
          </Select>
          <p className="text-xs text-[#475569]">
            Changes submitted by members or Family Representatives stay pending until approved by an authorized Administrator.
          </p>
          <Button type="submit" className="w-full">Submit Relationship</Button>
        </form>
      </Modal>
    </div>
  );
}
