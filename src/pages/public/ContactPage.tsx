import React, { useState } from 'react';
import { Phone, Mail, MapPin, ExternalLink, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { Button, Card, Input, SectionHeading, Textarea } from '@/components/ui/Primitives';

export function ContactPage() {
  const { lang, submitContactInquiry } = useApp();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContactInquiry({ name: name.trim(), contact: contact.trim(), message: message.trim() });
    setName('');
    setContact('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'અમારો સંપર્ક' : 'Official Headquarters'}
        title={lang === 'gu' ? 'સંપર્ક અને ગોપનીયતા નીતિ' : 'Contact & Legal Governance'}
        subtitle={lang === 'gu' ? 'સત્તાવાર રજી. ઓફિસ (ચૈતન્યધામ, ધણપ) અને સંપર્ક વિગતો.' : 'Official Registered Office (Chaitanyadham, Dhanap) & contact headquarters.'}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#1E3A8A]">
              {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}
            </h2>
            <p className="text-xs font-mono text-[#92400E]">
              {lang === 'gu' ? `રજી. નં.: ${ORG_CONTACT.reg_no_gu}` : `Reg. No.: ${ORG_CONTACT.reg_no_en}`}
            </p>
          </div>
          <div className="space-y-4 text-sm text-[#0F172A]">
            <p className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#92400E] shrink-0 mt-0.5" />
              <span>
                <strong className="block">{lang === 'gu' ? 'રજીસ્ટર્ડ ઓફિસ' : 'Registered Office'}</strong>
                {lang === 'gu' ? ORG_CONTACT.reg_office_gu : ORG_CONTACT.reg_office_en}
              </span>
            </p>
            <p className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#92400E] shrink-0 mt-0.5" />
              <span>
                <strong className="block">{lang === 'gu' ? 'સંપર્ક કાર્યાલય (અમદાવાદ)' : 'Correspondence Office (Ahmedabad)'}</strong>
                {lang === 'gu' ? ORG_CONTACT.address_gu : ORG_CONTACT.address_en}
              </span>
            </p>
            <a href={`tel:${ORG_CONTACT.phone_raw}`} className="flex items-center gap-3 hover:text-[#1E3A8A] font-medium">
              <Phone className="h-5 w-5 text-[#92400E]" /> {ORG_CONTACT.phone}
            </a>
            <a href={`mailto:${ORG_CONTACT.email}`} className="flex items-center gap-3 hover:text-[#1E3A8A] font-medium">
              <Mail className="h-5 w-5 text-[#92400E]" /> {ORG_CONTACT.email}
            </a>
          </div>
          <a href={ORG_CONTACT.maps_url} target="_blank" rel="noreferrer" className="inline-block">
            <Button variant="outline"><ExternalLink className="h-4 w-4" /> {lang === 'gu' ? 'Google Maps માં ખોલો' : 'Open in Google Maps'}</Button>
          </a>
        </Card>

        <Card className="p-8">
          <h2 className="font-display text-2xl font-semibold text-[#1E3A8A] mb-4">
            {lang === 'gu' ? 'સંદેશ મોકલો' : 'Send an Inquiry'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label={lang === 'gu' ? 'આપનું નામ' : 'Your Name'} value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label={lang === 'gu' ? 'ઈમેઈલ અથવા મોબાઈલ' : 'Email or Mobile'} value={contact} onChange={(e) => setContact(e.target.value)} required />
            <Textarea label={lang === 'gu' ? 'સંદેશ' : 'Message'} value={message} onChange={(e) => setMessage(e.target.value)} required />
            <Button type="submit">{lang === 'gu' ? 'સંદેશ મોકલો' : 'Send Message'}</Button>
          </form>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card id="privacy" className="p-6 scroll-mt-24">
          <div className="flex items-center gap-2 text-[#1E3A8A] font-semibold mb-2">
            <Shield className="h-4 w-4" /> {lang === 'gu' ? 'ગોપનીયતા નીતિ' : 'Privacy Policy'}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Public visitors never have access to private member phone numbers, residential addresses, family trees, or
            matrimonial profiles. All private sections enforce PostgreSQL Row Level Security (RLS), authentication, and{' '}
            <code>noindex</code> headers.
          </p>
        </Card>
        <Card id="terms" className="p-6 scroll-mt-24">
          <div className="flex items-center gap-2 text-[#1E3A8A] font-semibold mb-2">
            <Shield className="h-4 w-4" /> {lang === 'gu' ? 'નિયમો અને શરતો' : 'Terms & Conditions'}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Community data is strictly for Samaj networking, education, family connection, invitations, and verified
            matrimonial introductions. Scraping, unsolicited bulk messaging, or republishing member contacts is
            prohibited.
          </p>
        </Card>
        <Card id="dpdp" className="p-6 scroll-mt-24">
          <div className="flex items-center gap-2 text-[#1E3A8A] font-semibold mb-2">
            <Shield className="h-4 w-4" /> {lang === 'gu' ? 'DPDP સંમતિ' : 'DPDP Act Consent'}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Data collection requires explicit consent, and guardian consent is required for minors. Verified members may
            submit correction, export, or deletion requests anytime inside Account Privacy Settings.
          </p>
        </Card>
      </div>
    </div>
  );
}
