import React, { useState } from 'react';
import { Shield, Bell, LogOut } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Card, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

const NOTIF_OPTIONS = [
  { key: 'invitations', en: 'Invitations', gu: 'આમંત્રણ પત્રિકાઓ' },
  { key: 'announcements', en: 'Samaj Announcements', gu: 'સમાજ જાહેરાતો' },
  { key: 'shokSandesh', en: 'Shok Sandesh Alerts', gu: 'શોક સંદેશ સૂચનાઓ' },
  { key: 'events', en: 'Event Reminders', gu: 'કાર્યક્રમ રિમાઇન્ડર' },
  { key: 'matrimonial', en: 'Matrimonial Interests', gu: 'લગ્ન પરિચય વિનંતીઓ' },
  { key: 'scholarships', en: 'Scholarship Updates', gu: 'શિષ્યવૃત્તિ અપડેટ્સ' },
];

export function ProfileSettingsPage() {
  const { lang, state, seniorFont, toggleSeniorFont, updateUserSettings, submitDataRequest, logout } = useApp();
  const [reqType, setReqType] = useState<'correction' | 'export' | 'deletion'>('correction');
  const [reqDetails, setReqDetails] = useState('');

  const settings = state.userSettings;

  const handleDpdp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqDetails.trim()) return;
    submitDataRequest(reqType, reqDetails);
    setReqDetails('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <SectionHeading
        as="h1"
        align="left"
        eyebrow={lang === 'gu' ? 'DPDP ગોપનીયતા અને સૂચના પસંદગીઓ' : 'DPDP Privacy & Notification Preferences'}
        title={lang === 'gu' ? 'પ્રોફાઇલ અને ગોપનીયતા નિયંત્રણો' : 'Profile & Privacy Controls'}
      />

      <Card className="p-4 sm:p-5 space-y-3.5">
        <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
          <Shield className="h-5 w-5" /> {lang === 'gu' ? 'દૃશ્યતા સેટિંગ્સ' : 'Visibility Settings'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label={lang === 'gu' ? 'મોબાઈલ નંબર' : 'Mobile Number'}
            value={settings.phoneVisibility}
            onChange={(e) => updateUserSettings({ phoneVisibility: e.target.value as 'private' | 'members_only' })}
          >
            <option value="private">Private (Hidden Default)</option>
            <option value="members_only">Verified Members Only</option>
          </Select>
          <Select
            label={lang === 'gu' ? 'રહેઠાણ સરનામું' : 'Residential Address'}
            value={settings.addressVisibility}
            onChange={(e) => updateUserSettings({ addressVisibility: e.target.value as 'private' | 'members_only' })}
          >
            <option value="members_only">Verified Members Only</option>
            <option value="private">Private (Admin Only)</option>
          </Select>
          <Select
            label={lang === 'gu' ? 'બ્લડ ગ્રુપ' : 'Blood Group'}
            value={settings.bloodGroupVisibility}
            onChange={(e) => updateUserSettings({ bloodGroupVisibility: e.target.value as 'private' | 'members_only' })}
          >
            <option value="members_only">Verified Members Only</option>
            <option value="private">Private</option>
          </Select>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" variant="secondary" onClick={toggleSeniorFont}>
            {seniorFont ? 'Switch to Normal Text' : 'Enable Senior Large Text (A+)'}
          </Button>
        </div>
      </Card>

      <Card className="p-4 sm:p-5 space-y-3.5">
        <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
          <Bell className="h-5 w-5" /> {lang === 'gu' ? 'સૂચના પસંદગીઓ' : 'Notification Opt-Ins'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {NOTIF_OPTIONS.map((opt) => (
            <label key={opt.key} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.notificationCategories[opt.key])}
                onChange={(e) =>
                  updateUserSettings({
                    notificationCategories: { ...settings.notificationCategories, [opt.key]: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[#263B8C]"
              />
              <span>{lang === 'gu' ? opt.gu : opt.en}</span>
            </label>
          ))}
        </div>
      </Card>

      <Card className="p-4 sm:p-5 space-y-3.5">
        <h2 className="font-display text-lg font-semibold text-[#263B8C]">
          {lang === 'gu' ? 'DPDP ડેટા વિનંતી' : 'DPDP Data Request'}
        </h2>
        <form onSubmit={handleDpdp} className="space-y-4">
          <Select label="Request Type" value={reqType} onChange={(e) => setReqType(e.target.value as typeof reqType)}>
            <option value="correction">Data Correction</option>
            <option value="export">Download My Data Export</option>
            <option value="deletion">Account / Profile Deletion Request</option>
          </Select>
          <Textarea label="Details" value={reqDetails} onChange={(e) => setReqDetails(e.target.value)} required placeholder="Describe the correction, export, or deletion request..." />
          <div className="flex flex-wrap gap-3">
            <Button type="submit">{lang === 'gu' ? 'વિનંતી મોકલો' : 'Submit Request'}</Button>
            <Button type="button" variant="danger" onClick={() => logout(true)}>
              <LogOut className="h-4 w-4" /> {lang === 'gu' ? 'તમામ ઉપકરણોમાંથી લૉગઆઉટ' : 'Logout All Devices'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
