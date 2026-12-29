import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, CheckCircle2, Phone, KeyRound, MailCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GOTRA_LIST, OFFICIAL_ZONES } from '@/lib/verifiedData';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/Primitives';

export function LoginPage() {
  const { lang, state, loginSandbox, loginWithSupabase, notify } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otpMode) {
      if (!otpSent) {
        setOtpSent(true);
        notify(lang === 'gu' ? 'OTP Supabase SMS પ્રદાતા સાથે જોડાયા બાદ મોકલાશે.' : 'OTP flow routes to Supabase Auth SMS provider once configured.', 'info');
      } else {
        loginSandbox('verified_member', `${mobile}@otp.preview`, 'Verified OTP Member (Sandbox)');
        navigate('/dashboard');
      }
      return;
    }
    if (state.dbStatus === 'live') {
      setLoading(true);
      const res = await loginWithSupabase(email, password);
      setLoading(false);
      if (res.ok) navigate('/dashboard');
      else setError(res.message);
    } else {
      setError(
        lang === 'gu'
          ? 'Supabase SQL ટેબલ હજી સેટ થયા નથી. પરીક્ષણ માટે નીચેના સેન્ડબોક્સ બટન વાપરો.'
          : 'Supabase Auth tables are not initialized yet. Use the labeled Verification Sandbox buttons below to test roles safely.'
      );
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      <Card className="p-7 sm:p-9">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-[#1B2A4A]/10 text-[#1B2A4A] flex items-center justify-center">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1B2A4A]">
            {lang === 'gu' ? 'સભ્ય લૉગિન' : 'Member Login'}
          </h1>
          <p className="mt-1 text-sm text-[#515866]">
            {lang === 'gu' ? 'ઈ-વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય અને આમંત્રણો સુરક્ષિત રીતે જુઓ.' : 'Access E-Vastipatrak, Family Tree, Matrimonial, and Invitations securely.'}
          </p>
        </div>

        <div className="flex rounded-lg bg-[#F2EEE6] p-1 mb-6">
          <button
            type="button"
            onClick={() => { setOtpMode(false); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer min-h-[40px] ${!otpMode ? 'bg-white text-[#1B2A4A] shadow-sm' : 'text-[#515866]'}`}
          >
            {lang === 'gu' ? 'ઈમેઈલ / પાસવર્ડ' : 'Email / Password'}
          </button>
          <button
            type="button"
            onClick={() => { setOtpMode(true); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer min-h-[40px] ${otpMode ? 'bg-white text-[#1B2A4A] shadow-sm' : 'text-[#515866]'}`}
          >
            <Phone className="h-3.5 w-3.5 inline mr-1" /> {lang === 'gu' ? 'મોબાઈલ OTP' : 'Mobile OTP'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {otpMode ? (
            <>
              <Input label={lang === 'gu' ? 'નોંધાયેલ મોબાઈલ નંબર' : 'Registered Mobile Number'} type="tel" placeholder="+91 98XXXXXXXX" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
              {otpSent && <Input label={lang === 'gu' ? '6 અંકનો OTP (સેન્ડબોક્સ)' : 'Enter 6-Digit OTP (Sandbox Preview)'} placeholder="123456" required />}
              <Button type="submit" className="w-full">{otpSent ? (lang === 'gu' ? 'ચકાસો અને લૉગિન કરો' : 'Verify & Sign In') : (lang === 'gu' ? 'OTP મોકલો' : 'Send OTP')}</Button>
            </>
          ) : (
            <>
              <Input label={lang === 'gu' ? 'ઈમેઈલ' : 'Email Address'} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input label={lang === 'gu' ? 'પાસવર્ડ' : 'Password'} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <div className="text-right">
                <Link to="/forgot-password" className="text-xs font-medium text-[#1B2A4A] hover:underline">
                  {lang === 'gu' ? 'પાસવર્ડ ભૂલી ગયા છો?' : 'Forgot password?'}
                </Link>
              </div>
              {error && <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in...' : (lang === 'gu' ? 'લૉગિન કરો' : 'Sign In')}</Button>
            </>
          )}
        </form>

        <div className="mt-5 text-center text-sm text-[#515866]">
          {lang === 'gu' ? 'નવા સભ્ય છો?' : 'New member?'}{' '}
          <Link to="/register" className="font-semibold text-[#1B2A4A] hover:underline">
            {lang === 'gu' ? 'નોંધણી કરો' : 'Register for Verification'}
          </Link>
        </div>

        <div className="mt-7 pt-6 border-t border-[#DDD7CC]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#755219]">Verification Sandbox Preview</span>
            <Badge tone="gold">No Real Data</Badge>
          </div>
          <p className="text-xs text-[#515866] mb-3">
            {lang === 'gu' ? 'સેન્ડબોક્સ મોડમાં દરેક ભૂમિકા ચકાસો:' : 'Test every protected workflow locally while Supabase SQL setup is pending:'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button size="sm" variant="secondary" onClick={() => { loginSandbox('verified_member'); navigate('/dashboard'); }}>
              Verified Member
            </Button>
            <Button size="sm" variant="secondary" onClick={() => { loginSandbox('family_rep'); navigate('/family-tree'); }}>
              Family Rep
            </Button>
            <Button size="sm" variant="outline" onClick={() => { loginSandbox('super_admin'); navigate('/admin'); }}>
              <Shield className="h-3.5 w-3.5" /> Admin
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { lang, resetPassword } = useApp();
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await resetPassword(email);
    setStatusMsg(res.message);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <Card className="p-8 space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-[#1B2A4A]/10 text-[#1B2A4A] flex items-center justify-center">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1B2A4A]">
            {lang === 'gu' ? 'પાસવર્ડ રીસેટ કરો' : 'Reset Password'}
          </h1>
          <p className="mt-2 text-sm text-[#515866]">
            Enter your registered email address to receive a secure recovery link.
          </p>
        </div>
        <form onSubmit={handleReset} className="space-y-4">
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {statusMsg && <p className="text-xs bg-[#F2EEE6] border border-[#D4CEC2] rounded-lg p-3 text-[#1A1D24]">{statusMsg}</p>}
          <Button type="submit" className="w-full">Send Recovery Link</Button>
        </form>
        <div className="text-center text-sm">
          <Link to="/login" className="text-[#1B2A4A] font-semibold hover:underline">Back to Login</Link>
        </div>
      </Card>
    </div>
  );
}

export function VerifyPage() {
  const { lang } = useApp();
  return (
    <div className="max-w-lg mx-auto px-4 py-20">
      <Card className="p-8 text-center space-y-4">
        <MailCheck className="h-12 w-12 text-[#1B2A4A] mx-auto" />
        <h1 className="font-display text-3xl font-bold text-[#1B2A4A]">
          {lang === 'gu' ? 'ખાતાની ચકાસણી' : 'Account Verification'}
        </h1>
        <p className="text-sm text-[#515866] leading-relaxed">
          If you opened this page from a Supabase confirmation email, your email is confirmed. Membership access unlocks
          once an authorized committee administrator verifies your Samaj record.
        </p>
        <Link to="/login"><Button>Proceed to Login</Button></Link>
      </Card>
    </div>
  );
}

export function RegisterPage() {
  const { lang, registerMember } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    dob: '',
    gender: 'male' as 'male' | 'female' | 'other',
    fatherName: '',
    motherName: '',
    nativeVillage: '',
    currentCity: '',
    zoneSlug: 'ahmedabad',
    gotra: 'Uttareshwar',
    familyCode: '',
    address: '',
    dpdpConsent: false,
    isMinor: false,
    guardianConsent: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.dpdpConsent) return;
    if (form.isMinor && !form.guardianConsent) return;
    registerMember(form);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-700 mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-[#1B2A4A]">
            {lang === 'gu' ? 'નોંધણી સબમિટ થઈ' : 'Registration Submitted'}
          </h1>
          <p className="mt-3 text-sm text-[#515866] leading-relaxed">
            Your application is marked <strong>Pending Verification</strong>. An authorized committee administrator or
            designated Family Representative will review duplicate checks and approve your membership.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/"><Button>Return Home</Button></Link>
            <Link to="/login"><Button variant="outline">Back to Login</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <Card className="p-7 sm:p-10">
        <div className="mb-7">
          <Badge tone="gold">{lang === 'gu' ? 'સમિતિ ચકાસણી' : 'Committee-Verified Onboarding'}</Badge>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#1B2A4A]">
            {lang === 'gu' ? 'નવા સભ્યની નોંધણી' : 'New Member Registration'}
          </h1>
          <p className="mt-2 text-sm text-[#515866]">
            All registrations remain pending until approved. Duplicate checks prevent duplicate family records.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label={lang === 'gu' ? 'પૂરું નામ' : 'Full Name'} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            <Input label={lang === 'gu' ? 'મોબાઈલ નંબર' : 'Mobile Number'} type="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
            <Input label={lang === 'gu' ? 'ઈમેઈલ સરનામું' : 'Email Address'} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input label={lang === 'gu' ? 'જન્મ તારીખ' : 'Date of Birth'} type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
            <Select label={lang === 'gu' ? 'જાતિ' : 'Gender'} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'male' | 'female' | 'other' })}>
              <option value="male">{lang === 'gu' ? 'પુરુષ' : 'Male'}</option>
              <option value="female">{lang === 'gu' ? 'સ્ત્રી' : 'Female'}</option>
              <option value="other">{lang === 'gu' ? 'અન્ય' : 'Other'}</option>
            </Select>
            <Input label={lang === 'gu' ? 'કુટુંબ ક્રમ (હોય તો)' : 'Family Reference ID (if existing)'} placeholder="e.g. F-0954" value={form.familyCode} onChange={(e) => setForm({ ...form, familyCode: e.target.value })} />
            <Input label={lang === 'gu' ? 'પિતાનું નામ' : "Father's Name"} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} required />
            <Input label={lang === 'gu' ? 'માતાનું નામ' : "Mother's Name"} value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} required />
            <Input label={lang === 'gu' ? 'મૂળ વતન' : 'Native Village (મૂળ વતન)'} value={form.nativeVillage} onChange={(e) => setForm({ ...form, nativeVillage: e.target.value })} required />
            <Input label={lang === 'gu' ? 'હાલનું શહેર' : 'Current City'} value={form.currentCity} onChange={(e) => setForm({ ...form, currentCity: e.target.value })} required />
            <Select label={lang === 'gu' ? 'વિસ્તાર ઝોન' : 'Zone (વિસ્તાર ઝોન)'} value={form.zoneSlug} onChange={(e) => setForm({ ...form, zoneSlug: e.target.value })}>
              {OFFICIAL_ZONES.map((z) => (
                <option key={z.slug} value={z.slug}>{lang === 'gu' ? z.name_gu : z.name_en}</option>
              ))}
            </Select>
            <Select label={lang === 'gu' ? 'ગોત્ર' : 'Gotra (ગોત્ર)'} value={form.gotra} onChange={(e) => setForm({ ...form, gotra: e.target.value })}>
              {GOTRA_LIST.map((g) => (
                <option key={g.en} value={g.en}>{lang === 'gu' ? g.gu : g.en}</option>
              ))}
            </Select>
          </div>
          <Textarea label={lang === 'gu' ? 'રહેઠાણ સરનામું' : 'Residential Address'} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />

          <div className="rounded-xl bg-[#F2EEE6] border border-[#DDD7CC] p-4 space-y-3 text-sm">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" required checked={form.dpdpConsent} onChange={(e) => setForm({ ...form, dpdpConsent: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1B2A4A]" />
              <span>I explicitly consent under the DPDP Act to store my details for verified 42 DHD Jain Samaj community management. My phone number remains hidden by default.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.isMinor} onChange={(e) => setForm({ ...form, isMinor: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1B2A4A]" />
              <span>This registration is for a minor (under 18 years).</span>
            </label>
            {form.isMinor && (
              <label className="flex items-start gap-2.5 cursor-pointer pl-6 text-[#1B2A4A]">
                <input type="checkbox" required checked={form.guardianConsent} onChange={(e) => setForm({ ...form, guardianConsent: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1B2A4A]" />
                <span>I confirm parent / legal guardian consent for recording this minor's family record.</span>
              </label>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full">
            {lang === 'gu' ? 'ચકાસણી માટે નોંધણી મોકલો' : 'Submit Registration for Verification'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
