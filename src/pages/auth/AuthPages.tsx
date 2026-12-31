import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2, Phone, KeyRound, MailCheck, Copy, Check, ArrowRight, UserPlus, FlaskConical } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { AppRole } from '@/lib/types';
import { GOTRA_LIST, OFFICIAL_ZONES } from '@/lib/verifiedData';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/Primitives';

interface DemoAccount {
  id: string;
  label: string;
  labelGu: string;
  role: AppRole;
  email: string;
  password: string;
  name: string;
  redirect: string;
  description: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'admin',
    label: 'Super Admin',
    labelGu: 'સુપર એડમિન',
    role: 'super_admin',
    email: 'admin@demo.42dhd.local',
    password: 'Admin@1234',
    name: 'Demo Super Admin [TEST]',
    redirect: '/admin',
    description: 'Approvals, events, news, CSV import & audit logs',
  },
  {
    id: 'member',
    label: 'Verified Member',
    labelGu: 'ચકાસાયેલ સભ્ય',
    role: 'verified_member',
    email: 'member@demo.42dhd.local',
    password: 'Member@1234',
    name: 'Demo Verified Member [TEST]',
    redirect: '/dashboard',
    description: 'Directory, family QR card, matrimonial & invitations',
  },
  {
    id: 'rep',
    label: 'Family Rep',
    labelGu: 'પરિવાર પ્રતિનિધિ',
    role: 'family_rep',
    email: 'rep@demo.42dhd.local',
    password: 'Rep@1234',
    name: 'Demo Family Rep [TEST]',
    redirect: '/family-tree',
    description: 'Manage family tree branch & member updates',
  },
];

const EMPTY_REGISTER_FORM = {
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
};

const DUMMY_REGISTER_FORM = {
  fullName: '[TEST] Aarav Jain',
  email: 'test.member@demo.42dhd.local',
  mobile: '+91 90000 12345',
  dob: '1996-05-15',
  gender: 'male' as 'male' | 'female' | 'other',
  fatherName: '[TEST] Rajeshbhai Jain',
  motherName: '[TEST] Sunitaben Jain',
  nativeVillage: 'Mahiyal',
  currentCity: 'Ahmedabad',
  zoneSlug: 'ahmedabad',
  gotra: 'Uttareshwar',
  familyCode: 'TEST-F001',
  address: '[TEST] Sample Address, Near Chaitanyadham, Dhanap, Gandhinagar, Gujarat',
  dpdpConsent: true,
  isMinor: false,
  guardianConsent: false,
};

export function LoginPage() {
  const { lang, state, loginSandbox, loginWithSupabase, loadSandboxPreviewData, notify } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [mobile, setMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const ensureSandboxFixtures = () => {
    if (state.members.length === 0) {
      loadSandboxPreviewData();
    }
  };

  const signInDemo = (account: DemoAccount) => {
    ensureSandboxFixtures();
    loginSandbox(account.role, account.email, account.name);
    navigate(account.redirect);
  };

  const copyCredential = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      notify(lang === 'gu' ? 'કૉપિ થઈ ગયું.' : `Copied: ${value}`, 'info');
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      notify('Unable to copy automatically — please select and copy the text.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otpMode) {
      if (!otpSent) {
        setOtpSent(true);
        notify(
          lang === 'gu'
            ? 'સેન્ડબોક્સ મોડ: ચકાસણી માટે કોઈપણ 6 અંકનો OTP દાખલ કરો (દા.ત. 123456).'
            : 'Sandbox mode: enter any 6-digit code (e.g. 123456) to verify.',
          'info'
        );
      } else {
        if (!/^\d{6}$/.test(otpCode.trim())) {
          setError(lang === 'gu' ? 'કૃપા કરીને 6 અંકનો OTP દાખલ કરો.' : 'Please enter a 6-digit OTP code (e.g. 123456).');
          return;
        }
        ensureSandboxFixtures();
        loginSandbox('verified_member', `${mobile.replace(/\s+/g, '') || 'demo'}@otp.demo.local`, 'Verified OTP Member [TEST]');
        navigate('/dashboard');
      }
      return;
    }

    // Check dummy sandbox credentials first so portal verification always works
    const normalizedEmail = email.trim().toLowerCase();
    const demoMatch = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );
    if (demoMatch) {
      signInDemo(demoMatch);
      return;
    }

    if (state.dbStatus === 'live') {
      setLoading(true);
      const res = await loginWithSupabase(email.trim(), password);
      setLoading(false);
      if (res.ok) navigate('/dashboard');
      else setError(res.message);
    } else {
      setError(
        lang === 'gu'
          ? 'આ ઈમેઈલ/પાસવર્ડ મેળ ખાતા નથી. ચકાસણી માટે નીચેના ડમી લૉગિન ID વાપરો અથવા સીધું Login દબાવો.'
          : 'Invalid credentials for sandbox mode. Enter one of the Dummy Verification IDs listed below or click its Login button.'
      );
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:py-10">
      <Card className="p-5 sm:p-6">
        <div className="text-center mb-5">
          <div className="mx-auto mb-3 h-14 w-14 rounded-xl bg-white p-1 ring-1 ring-[#E2E8F0] shadow-sm flex items-center justify-center overflow-hidden">
            <img
              src="/images/trust-seal.png?v=2026"
              alt="Official logo of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1E3A8A]">
            {lang === 'gu' ? 'સભ્ય લૉગિન' : 'Member Login'}
          </h1>
          <p className="mt-1.5 text-sm text-[#334155]">
            {lang === 'gu'
              ? 'ઈ-વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય અને આમંત્રણો સુરક્ષિત રીતે જુઓ.'
              : 'Access E-Vastipatrak, Family Tree, Matrimonial, and Invitations securely.'}
          </p>
        </div>

        <div className="flex rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-1 mb-6">
          <button
            type="button"
            onClick={() => { setOtpMode(false); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer min-h-[40px] ${!otpMode ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-[#334155]'}`}
          >
            {lang === 'gu' ? 'ઈમેઈલ / પાસવર્ડ' : 'Email / Password'}
          </button>
          <button
            type="button"
            onClick={() => { setOtpMode(true); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md cursor-pointer min-h-[40px] ${otpMode ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-[#334155]'}`}
          >
            <Phone className="h-3.5 w-3.5 inline mr-1" /> {lang === 'gu' ? 'મોબાઈલ OTP' : 'Mobile OTP'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {otpMode ? (
            <>
              <Input
                label={lang === 'gu' ? 'નોંધાયેલ મોબાઈલ નંબર' : 'Registered Mobile Number'}
                type="tel"
                placeholder="+91 90000 12345"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
              {otpSent && (
                <div className="space-y-1.5">
                  <Input
                    label={lang === 'gu' ? '6 અંકનો OTP (સેન્ડબોક્સ)' : 'Enter 6-Digit OTP (Sandbox Preview)'}
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={6}
                    required
                  />
                  <p className="text-xs text-[#334155]">
                    {lang === 'gu' ? 'પરીક્ષણ માટે કોઈપણ 6 અંક દાખલ કરો (દા.ત. 123456).' : 'Use any 6-digit code such as 123456 for sandbox verification.'}
                  </p>
                </div>
              )}
              {error && <p className="text-xs text-red-900 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
              <Button type="submit" className="w-full">
                {otpSent ? (lang === 'gu' ? 'ચકાસો અને લૉગિન કરો' : 'Verify & Sign In') : (lang === 'gu' ? 'OTP મોકલો' : 'Send OTP')}
              </Button>
            </>
          ) : (
            <>
              <Input
                label={lang === 'gu' ? 'ઈમેઈલ' : 'Email Address'}
                type="email"
                placeholder="admin@demo.42dhd.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label={lang === 'gu' ? 'પાસવર્ડ' : 'Password'}
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="text-right">
                <Link to="/forgot-password" className="text-xs font-medium text-[#1E3A8A] hover:underline">
                  {lang === 'gu' ? 'પાસવર્ડ ભૂલી ગયા છો?' : 'Forgot password?'}
                </Link>
              </div>
              {error && <p className="text-xs text-red-900 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : (lang === 'gu' ? 'લૉગિન કરો' : 'Sign In')}
              </Button>
            </>
          )}
        </form>

        <div className="mt-5 text-center text-sm text-[#334155]">
          {lang === 'gu' ? 'નવા સભ્ય છો?' : 'New member?'}{' '}
          <Link to="/register" className="font-semibold text-[#1E3A8A] hover:underline">
            {lang === 'gu' ? 'નોંધણી કરો (ડમી વિકલ્પ ઉપલબ્ધ)' : 'Register for Verification (Dummy Fill Available)'}
          </Link>
        </div>

        <div className="mt-7 pt-6 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
              <FlaskConical className="h-3.5 w-3.5 text-[#1E3A8A]" />
              {lang === 'gu' ? 'પોર્ટલ ચકાસણી માટે ડમી લૉગિન ID' : 'Portal Verification — Dummy Login IDs'}
            </span>
            <Badge tone="gold">Sandbox • No Real Data</Badge>
          </div>
          <p className="text-xs text-[#334155] mb-4 leading-relaxed">
            {lang === 'gu'
              ? 'ઉપરના ફોર્મમાં ID/પાસવર્ડ દાખલ કરો અથવા સીધું Login બટન દબાવો. [TEST] ડેટા આપમેળે લોડ થશે.'
              : 'Type any ID & password into the form above, or click Login directly. Sample [TEST] records auto-load if empty.'}
          </p>

          <div className="space-y-3">
            {DEMO_ACCOUNTS.map((acc) => {
              const emailCopied = copiedKey === `${acc.id}-email`;
              const passCopied = copiedKey === `${acc.id}-pass`;
              return (
                <div
                  key={acc.id}
                  className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 sm:p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">
                          {lang === 'gu' ? acc.labelGu : acc.label}
                        </span>
                        <Badge tone={acc.role === 'super_admin' ? 'burgundy' : 'neutral'}>
                          {acc.role.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#334155] mt-0.5">{acc.description}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={acc.role === 'super_admin' ? 'primary' : 'outline'}
                      onClick={() => signInDemo(acc)}
                    >
                      {acc.role === 'super_admin' && <Shield className="h-3.5 w-3.5" />}
                      {lang === 'gu' ? 'લૉગિન' : 'Login'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="block text-[#334155] font-medium">Email ID</span>
                        <code className="font-mono text-[#0F172A] break-all">{acc.email}</code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCredential(`${acc.id}-email`, acc.email)}
                        className="shrink-0 p-1.5 rounded-md text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                        aria-label={`Copy ${acc.label} email`}
                        title="Copy email"
                      >
                        {emailCopied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="block text-[#334155] font-medium">Password</span>
                        <code className="font-mono text-[#0F172A]">{acc.password}</code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCredential(`${acc.id}-pass`, acc.password)}
                        className="shrink-0 p-1.5 rounded-md text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                        aria-label={`Copy ${acc.label} password`}
                        title="Copy password"
                      >
                        {passCopied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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
    <div className="max-w-md mx-auto px-4 py-12">
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="text-center">
          <div className="mx-auto mb-2.5 h-10 w-10 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center">
            <KeyRound className="h-4 w-4" />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1E3A8A]">
            {lang === 'gu' ? 'પાસવર્ડ રીસેટ કરો' : 'Reset Password'}
          </h1>
          <p className="mt-2 text-sm text-[#334155]">
            Enter your registered email address to receive a secure recovery link.
          </p>
        </div>
        <form onSubmit={handleReset} className="space-y-4">
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {statusMsg && <p className="text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-3 text-[#0F172A]">{statusMsg}</p>}
          <Button type="submit" className="w-full">Send Recovery Link</Button>
        </form>
        <div className="text-center text-sm">
          <Link to="/login" className="text-[#1E3A8A] font-semibold hover:underline">Back to Login</Link>
        </div>
      </Card>
    </div>
  );
}

export function VerifyPage() {
  const { lang } = useApp();
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card className="p-6 text-center space-y-3">
        <MailCheck className="h-10 w-10 text-[#1E3A8A] mx-auto" />
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1E3A8A]">
          {lang === 'gu' ? 'ખાતાની ચકાસણી' : 'Account Verification'}
        </h1>
        <p className="text-sm text-[#334155] leading-relaxed">
          If you opened this page from a Supabase confirmation email, your email is confirmed. Membership access unlocks
          once an authorized committee administrator verifies your Samaj record.
        </p>
        <Link to="/login"><Button>Proceed to Login</Button></Link>
      </Card>
    </div>
  );
}

export function RegisterPage() {
  const { lang, registerMember, loginSandbox, notify } = useApp();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [dummyFilled, setDummyFilled] = useState(false);
  const [form, setForm] = useState(EMPTY_REGISTER_FORM);

  const fillDummyData = () => {
    setForm(DUMMY_REGISTER_FORM);
    setDummyFilled(true);
    notify(
      lang === 'gu'
        ? 'ચકાસણી માટે [TEST] ડમી વિગતો ભરાઈ ગઈ છે.'
        : 'Filled [TEST] dummy registration data for verification.',
      'info'
    );
  };

  const clearForm = () => {
    setForm(EMPTY_REGISTER_FORM);
    setDummyFilled(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.dpdpConsent) return;
    if (form.isMinor && !form.guardianConsent) return;
    registerMember(form);
    setSubmitted(true);
  };

  const openAdminToApprove = () => {
    const adminAcc = DEMO_ACCOUNTS[0];
    loginSandbox(adminAcc.role, adminAcc.email, adminAcc.name);
    navigate('/admin');
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-5 sm:p-6 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-700 mx-auto mb-3" />
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1E3A8A]">
            {lang === 'gu' ? 'નોંધણી સબમિટ થઈ' : 'Registration Submitted'}
          </h1>
          <p className="mt-3 text-sm text-[#334155] leading-relaxed">
            Your application is marked <strong>Pending Verification</strong>. An authorized committee administrator or
            designated Family Representative will review duplicate checks and approve your membership.
          </p>
          <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 text-left text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#0F172A]">{form.fullName}</span>
              <Badge tone="gold">Pending Verification</Badge>
            </div>
            <p className="font-mono text-[#334155] break-all">{form.email}</p>
            <p className="text-[#334155]">
              {form.currentCity} · {form.gotra} · {form.familyCode || 'New Family'}
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            <Button size="lg" className="w-full" onClick={openAdminToApprove}>
              <Shield className="h-4 w-4" />
              {lang === 'gu' ? 'મંજૂર કરવા માટે એડમિન પેનલ ખોલો' : 'Login as Admin to Approve'}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link to="/"><Button variant="outline" size="sm">Return Home</Button></Link>
              <Link to="/login"><Button variant="secondary" size="sm">Back to Login</Button></Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <Card className="p-5 sm:p-7">
        <div className="mb-5">
          <Badge tone="gold">{lang === 'gu' ? 'સમિતિ ચકાસણી' : 'Committee-Verified Onboarding'}</Badge>
          <h1 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#1E3A8A]">
            {lang === 'gu' ? 'નવા સભ્યની નોંધણી' : 'New Member Registration'}
          </h1>
          <p className="mt-2 text-sm text-[#334155]">
            All registrations remain pending until approved. Duplicate checks prevent duplicate family records.
          </p>
        </div>

        <div className="mb-7 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
              <FlaskConical className="h-3.5 w-3.5 text-[#1E3A8A]" />
              {lang === 'gu' ? 'ડમી નોંધણી ચકાસણી' : 'Verification Sandbox Registration'}
            </div>
            <p className="text-xs text-[#334155]">
              {lang === 'gu'
                ? 'એક ક્લિકથી [TEST] વિગતો ભરીને Register → Pending → Admin Approve પ્રક્રિયા ચકાસો.'
                : 'Auto-fill labeled [TEST] values in one click to verify the Register → Pending → Admin Approve workflow.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button type="button" size="sm" variant="primary" onClick={fillDummyData}>
              <UserPlus className="h-3.5 w-3.5" />
              {lang === 'gu' ? 'ડમી ડેટા ભરો' : 'Fill Dummy Data'}
            </Button>
            {dummyFilled && (
              <button
                type="button"
                onClick={clearForm}
                className="text-xs font-semibold text-[#334155] hover:text-[#0F172A] underline px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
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
            <Input label={lang === 'gu' ? 'કુટુંબ ક્રમ (હોય તો)' : 'Family Reference ID (if existing)'} placeholder="e.g. TEST-F001" value={form.familyCode} onChange={(e) => setForm({ ...form, familyCode: e.target.value })} />
            <Input label={lang === 'gu' ? 'પિતાનું નામ' : "Father's Name"} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} required />
            <Input label={lang === 'gu' ? 'માતાનું નામ' : "Mother's Name"} value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} required />
            <Input label={lang === 'gu' ? 'મૂળ વતન' : 'Native Village'} value={form.nativeVillage} onChange={(e) => setForm({ ...form, nativeVillage: e.target.value })} required />
            <Input label={lang === 'gu' ? 'હાલનું શહેર' : 'Current City'} value={form.currentCity} onChange={(e) => setForm({ ...form, currentCity: e.target.value })} required />
            <Select label={lang === 'gu' ? 'વિસ્તાર ઝોન' : 'Zone'} value={form.zoneSlug} onChange={(e) => setForm({ ...form, zoneSlug: e.target.value })}>
              {OFFICIAL_ZONES.map((z) => (
                <option key={z.slug} value={z.slug}>{lang === 'gu' ? z.name_gu : z.name_en}</option>
              ))}
            </Select>
            <Select label={lang === 'gu' ? 'ગોત્ર' : 'Gotra'} value={form.gotra} onChange={(e) => setForm({ ...form, gotra: e.target.value })}>
              {GOTRA_LIST.map((g) => (
                <option key={g.en} value={g.en}>{lang === 'gu' ? g.gu : g.en}</option>
              ))}
            </Select>
          </div>
          <Textarea label={lang === 'gu' ? 'રહેઠાણ સરનામું' : 'Residential Address'} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />

          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3 text-sm text-[#0F172A]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" required checked={form.dpdpConsent} onChange={(e) => setForm({ ...form, dpdpConsent: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1E3A8A]" />
              <span>I explicitly consent under the DPDP Act to store my details for verified Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj community management. My phone number remains hidden by default.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.isMinor} onChange={(e) => setForm({ ...form, isMinor: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1E3A8A]" />
              <span>This registration is for a minor (under 18 years).</span>
            </label>
            {form.isMinor && (
              <label className="flex items-start gap-2.5 cursor-pointer pl-6 text-[#1E3A8A]">
                <input type="checkbox" required checked={form.guardianConsent} onChange={(e) => setForm({ ...form, guardianConsent: e.target.checked })} className="mt-1 h-4 w-4 accent-[#1E3A8A]" />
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
