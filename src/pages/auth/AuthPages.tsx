import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, KeyRound, MailCheck, Lock, AlertTriangle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { GOTRA_LIST, OFFICIAL_ZONES } from '@/lib/verifiedData';
import { Badge, Button, Card, Input, Select } from '@/components/ui/Primitives';

const INDIA_STATES = [
  'Gujarat',
  'Maharashtra',
  'Rajasthan',
  'Madhya Pradesh',
  'Karnataka',
  'Delhi',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Goa',
  'Other',
];

const COUNTRIES = ['India', 'USA', 'Canada', 'Australia', 'UK', 'UAE', 'Kenya', 'Other'];

const EMPTY_REGISTER_FORM = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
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
  relationToHead: 'Spouse',
  houseNo: '',
  societyName: '',
  landmark: '',
  areaName: '',
  stateName: 'Gujarat',
  pincode: '',
  countryName: 'India',
  dpdpConsent: false,
  guardianConsent: false,
};

function formatUniformAddress(f: typeof EMPTY_REGISTER_FORM): string {
  const street = [f.houseNo, f.societyName, f.landmark]
    .map((v) => v.trim())
    .filter(Boolean)
    .join(', ');
  const cityState = [f.areaName.trim(), f.currentCity.trim(), f.stateName.trim()]
    .filter(Boolean)
    .join(', ');
  const tail = f.pincode.trim()
    ? `${cityState ? `${cityState} - ` : ''}${f.pincode.trim()}`
    : cityState;
  const country = f.countryName.trim() && f.countryName.trim().toLowerCase() !== 'india'
    ? f.countryName.trim()
    : '';
  return [street, tail, country].filter(Boolean).join(', ');
}

function calculateAgeFromDob(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

const GOOGLE_AUTH_ENABLED = import.meta.env.VITE_ENABLE_GOOGLE_AUTH === 'true';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.6-.21-2.36H12v4.47h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.73Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.6H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.4l4-3.11Z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l4 3.11c.94-2.84 3.59-4.95 6.71-4.95Z" />
    </svg>
  );
}

export function LoginPage() {
  const { lang, state, loginWithSupabase, loginWithGoogle } = useApp();
  const isGu = lang === 'gu';
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    const res = await loginWithGoogle();
    if (!res.ok) {
      setGoogleLoading(false);
      setError(res.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (state.dbStatus === 'offline') {
      setError(
        isGu
          ? 'હાલમાં લૉગિન સેવા ઉપલબ્ધ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.'
          : 'Authentication service is currently unavailable. Please try again shortly.'
      );
      return;
    }

    setLoading(true);
    const res = await loginWithSupabase(email.trim(), password);
    setLoading(false);
    if (res.ok) {
      const isAdmin = ['super_admin', 'main_admin', 'committee_admin', 'content_editor'].includes(res.role || '');
      navigate(isAdmin ? '/admin' : '/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
      <Card className="p-6 sm:p-7">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 h-14 w-14 rounded-xl bg-white p-1 ring-1 ring-[#E2E8F0] shadow-sm flex items-center justify-center overflow-hidden">
            <img
              src="/images/trust-seal.png?v=2026"
              alt="Official logo of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
            {isGu ? 'સભ્ય લૉગિન' : 'Member Login'}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            {isGu
              ? 'ઈ-વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય અને આમંત્રણો સુરક્ષિત રીતે જુઓ.'
              : 'Sign in with your verified account to access E-Vastipatrak, Family Tree, and portal services.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {GOOGLE_AUTH_ENABLED && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#334155] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <GoogleIcon />
                <span>
                  {googleLoading
                    ? isGu ? 'Google સાથે જોડાઈ રહ્યું છે...' : 'Connecting to Google...'
                    : isGu ? 'Google / Gmail થી લૉગિન કરો' : 'Continue with Google'}
                </span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-[#E2E8F0]" />
                <span className="shrink-0 mx-3 text-[11px] uppercase tracking-wider text-[#64748B]">
                  {isGu ? 'અથવા ઈમેઈલથી' : 'or with email'}
                </span>
                <div className="flex-grow border-t border-[#E2E8F0]" />
              </div>
            </>
          )}

          <Input
            label={isGu ? 'ઈમેઈલ સરનામું' : 'Email Address'}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label={isGu ? 'પાસવર્ડ' : 'Password'}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs font-medium text-[#263B8C] hover:underline">
              {isGu ? 'પાસવર્ડ ભૂલી ગયા છો?' : 'Forgot password?'}
            </Link>
          </div>
          {error && (
            <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (isGu ? 'લૉગિન થઈ રહ્યું છે...' : 'Signing in...') : isGu ? 'લૉગિન કરો' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] text-center space-y-2">
          <p className="text-sm text-[#475569]">
            {isGu ? 'નવા સભ્ય છો?' : 'New member?'}{' '}
            <Link to="/register" className="font-semibold text-[#263B8C] hover:underline">
              {isGu ? 'ખાતું બનાવો' : 'Create Account'}
            </Link>
          </p>
          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
            <Lock className="h-3 w-3" />
            {isGu
              ? 'સુરક્ષિત Supabase Auth અને Row-Level Security દ્વારા રક્ષિત.'
              : 'Protected by encrypted authentication & Row-Level Security.'}
          </p>
        </div>
      </Card>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { lang, resetPassword } = useApp();
  const isGu = lang === 'gu';
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await resetPassword(email.trim());
    setIsError(!res.ok);
    setStatusMsg(res.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="text-center">
          <div className="mx-auto mb-2.5 h-10 w-10 rounded-full bg-[#263B8C]/10 text-[#263B8C] flex items-center justify-center">
            <KeyRound className="h-4 w-4" />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
            {isGu ? 'પાસવર્ડ રીસેટ કરો' : 'Reset Password'}
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            {isGu
              ? 'સુરક્ષિત રીસેટ લિંક મેળવવા તમારું નોંધાયેલ ઈમેઈલ સરનામું દાખલ કરો.'
              : 'Enter your registered email address to receive a secure recovery link.'}
          </p>
        </div>
        <form onSubmit={handleReset} className="space-y-4">
          <Input
            label={isGu ? 'ઈમેઈલ સરનામું' : 'Email Address'}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {statusMsg && (
            <p
              className={`text-xs rounded-lg p-3 border ${
                isError
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155]'
              }`}
            >
              {statusMsg}
            </p>
          )}
          <Button type="submit" className="w-full">
            {isGu ? 'રીસેટ લિંક મોકલો' : 'Send Recovery Link'}
          </Button>
        </form>
        <div className="text-center text-sm">
          <Link to="/login" className="text-[#263B8C] font-semibold hover:underline">
            {isGu ? 'લૉગિન પર પાછા જાઓ' : 'Back to Login'}
          </Link>
        </div>
      </Card>
    </div>
  );
}

export function VerifyPage() {
  const { lang } = useApp();
  const isGu = lang === 'gu';
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card className="p-6 text-center space-y-3">
        <MailCheck className="h-10 w-10 text-[#263B8C] mx-auto" />
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#263B8C]">
          {isGu ? 'ખાતાની ચકાસણી' : 'Account Verification'}
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          {isGu
            ? 'જો તમે ઈમેઈલ કન્ફર્મેશન લિંકથી આ પેજ ખોલ્યું છે, તો તમારું ઈમેઈલ ચકાસાઈ ગયું છે. સમિતિ એડમિનની મંજૂરી બાદ પૂર્ણ સભ્યપદ સક્રિય થશે.'
            : 'If you opened this page from a confirmation email, your email address is verified. Full member access unlocks once an authorized committee administrator approves your Samaj record.'}
        </p>
        <Link to="/login">
          <Button>{isGu ? 'લૉગિન પર જાઓ' : 'Proceed to Login'}</Button>
        </Link>
      </Card>
    </div>
  );
}

export function RegisterPage() {
  const { lang, registerMember, registerWithSupabase, loginWithGoogle } = useApp();
  const isGu = lang === 'gu';
  const [submitted, setSubmitted] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [error, setError] = useState('');
  const [dupWarning, setDupWarning] = useState('');
  const [familyMode, setFamilyMode] = useState<'new' | 'existing'>('new');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [form, setForm] = useState(EMPTY_REGISTER_FORM);
  const calculatedAge = calculateAgeFromDob(form.dob);
  const isMinorDetected = calculatedAge !== null && calculatedAge < 18;
  const combinedAddress = formatUniformAddress(form);

  const handleGoogleSignUp = async () => {
    setError('');
    setGoogleLoading(true);
    const res = await loginWithGoogle();
    if (!res.ok) {
      setGoogleLoading(false);
      setError(res.message);
    }
  };

  const checkDuplicateRecord = async () => {
    if (!supabase) return null;
    try {
      const { data, error: rpcErr } = await supabase.rpc('check_registration_duplicate', {
        p_mobile: form.mobile.trim(),
        p_full_name: form.fullName.trim(),
        p_family_code: familyMode === 'existing' ? form.familyCode.trim() : null,
      });
      if (rpcErr || !data || typeof data !== 'object') return null;
      return data as {
        mobile_matches_existing: boolean;
        exact_person_exists: boolean;
        family_code_valid: boolean;
        similar_name_in_family: boolean;
      };
    } catch {
      return null;
    }
  };

  const handleMobileBlur = async () => {
    const digits = form.mobile.replace(/\D+/g, '');
    if (digits.length < 10) {
      setDupWarning('');
      return;
    }
    const res = await checkDuplicateRecord();
    if (!res) return;
    if (res.exact_person_exists) {
      setDupWarning('');
      setError(
        isGu
          ? 'આ નામ અને મોબાઈલ નંબર પહેલેથી જ સમાજ ડિરેક્ટરીમાં નોંધાયેલ છે. કૃપા કરીને નવું ખાતું બનાવવાના બદલે લૉગિન કરો.'
          : 'A member with this exact name and mobile number is already registered. Please Sign In or contact the committee instead of creating a duplicate.'
      );
    } else if (res.mobile_matches_existing) {
      setError('');
      setDupWarning(
        isGu
          ? 'આ મોબાઈલ નંબર પહેલેથી જ એક પરિવાર સાથે જોડાયેલ છે. જો તમે તે જ પરિવારના અન્ય સભ્ય ઉમેરી રહ્યા છો, તો "Existing Family" પસંદ કરી Family ID દાખલ કરો.'
          : 'This mobile number is already linked to a household. If you are adding another family member, select "Join Existing Family" and enter your Family ID.'
      );
    } else {
      setDupWarning('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.dpdpConsent) return;
    if (isMinorDetected && !form.guardianConsent) {
      setError(
        isGu
          ? '૧૮ વર્ષથી નાના સભ્ય માટે માતા-પિતા / વાલીની સંમતિ જરૂરી છે.'
          : 'Parent or legal guardian consent is required for members under 18 years.'
      );
      return;
    }
    if (familyMode === 'existing' && !form.familyCode.trim()) {
      setError(
        isGu
          ? 'કૃપા કરીને તમારો Family ID દાખલ કરો (દા.ત. FAM-0001) અથવા "New Household" પસંદ કરો.'
          : 'Please enter your existing Family ID (e.g. FAM-0001) or switch to "New Household".'
      );
      return;
    }
    if (form.password.length < 8) {
      setError(
        isGu
          ? 'પાસવર્ડ ઓછામાં ઓછા ૮ અક્ષરોનો હોવો જોઈએ.'
          : 'Password must be at least 8 characters long.'
      );
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(
        isGu
          ? 'બંને પાસવર્ડ એકસરખા નથી.'
          : 'Passwords do not match.'
      );
      return;
    }
    if (form.countryName === 'India' && !/^\d{6}$/.test(form.pincode.trim())) {
      setError(
        isGu
          ? 'ભારત માટે કૃપા કરીને સાચો 6 અંકનો પિનકોડ દાખલ કરો.'
          : 'Please enter a valid 6-digit Indian pincode.'
      );
      return;
    }

    setLoading(true);
    const dupCheck = await checkDuplicateRecord();
    if (dupCheck) {
      if (dupCheck.exact_person_exists) {
        setLoading(false);
        setError(
          isGu
            ? 'ડુપ્લિકેટ અટકાવવામાં આવ્યું: આ નામ અને મોબાઈલ નંબર પહેલેથી જ નોંધાયેલ છે. કૃપા કરીને લૉગિન કરો અથવા સમિતિનો સંપર્ક કરો.'
            : 'Duplicate prevented: This exact name and mobile number already exist in the Samaj directory. Please Sign In or contact the committee.'
        );
        return;
      }
      if (familyMode === 'existing' && !dupCheck.family_code_valid) {
        setLoading(false);
        setError(
          isGu
            ? `Family ID "${form.familyCode.trim().toUpperCase()}" મળ્યો નથી. કૃપા કરીને સાચો ID તપાસો અથવા "New Household" પસંદ કરો.`
            : `Family ID "${form.familyCode.trim().toUpperCase()}" was not found. Please check the ID or switch to "New Household".`
        );
        return;
      }
      if (familyMode === 'existing' && dupCheck.similar_name_in_family) {
        setLoading(false);
        setError(
          isGu
            ? 'આ પરિવારમાં આ જ નામનો સભ્ય પહેલેથી જ નોંધાયેલ છે.'
            : 'A member with this exact name already exists under that Family ID.'
        );
        return;
      }
    }

    const res = await registerWithSupabase(form.email.trim(), form.password, form.fullName.trim(), {
      mobile: form.mobile.trim(),
      dob: form.dob,
      gender: form.gender,
      father_name: form.fatherName.trim(),
      mother_name: form.motherName.trim(),
      native_village: form.nativeVillage.trim(),
      current_city: form.currentCity.trim(),
      zone_slug: form.zoneSlug,
      gotra: form.gotra,
      family_code: familyMode === 'existing' ? form.familyCode.trim().toUpperCase() : '',
      relation_to_head: familyMode === 'existing' ? form.relationToHead : 'Head',
      address: combinedAddress,
      is_minor: isMinorDetected,
      guardian_consent: isMinorDetected ? form.guardianConsent : true,
    });
    setLoading(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    registerMember({
      ...form,
      address: combinedAddress,
      areaName: form.areaName.trim(),
      stateName: form.stateName.trim(),
      pincode: form.pincode.trim(),
      countryName: form.countryName.trim(),
      familyCode: familyMode === 'existing' ? form.familyCode.trim().toUpperCase() : '',
      isMinor: isMinorDetected,
    });
    setConfirmMessage(res.message);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-5 sm:p-6 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-700 mx-auto mb-3" />
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
            {isGu ? 'નોંધણી સબમિટ થઈ' : 'Registration Submitted'}
          </h1>
          <p className="mt-3 text-sm text-[#475569] leading-relaxed">
            {confirmMessage ||
              (isGu
                ? 'તમારી અરજી ચકાસણી માટે મોકલાઈ ગઈ છે. સમિતિ એડમિનની મંજૂરી બાદ તમારું ખાતું સક્રિય થશે.'
                : 'Your application is marked Pending Verification. Please verify your email address and await committee approval.')}
          </p>
          <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 text-left text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#334155]">{form.fullName}</span>
              <Badge tone="gold">{isGu ? 'ચકાસણી બાકી' : 'Pending Verification'}</Badge>
            </div>
            <p className="font-mono text-[#475569] break-all">{form.email}</p>
            <p className="text-[#475569]">
              {form.currentCity} · {form.gotra} · {form.familyCode || (isGu ? 'નવો પરિવાર' : 'New Family')}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login">
              <Button>{isGu ? 'લૉગિન કરો' : 'Go to Login'}</Button>
            </Link>
            <Link to="/">
              <Button variant="outline">{isGu ? 'મુખ્ય પેજ' : 'Return Home'}</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <Badge tone="gold">{isGu ? 'સમિતિ ચકાસણી' : 'Committee-Verified Onboarding'}</Badge>
          <h1 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
            {isGu ? 'નવા સભ્યની નોંધણી' : 'New Member Registration'}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
            {isGu
              ? 'તમારું સાચું ઈમેઈલ અને મજબૂત પાસવર્ડ વાપરીને નોંધણી કરો. સમિતિ મંજૂરી બાદ પૂર્ણ ઍક્સેસ મળશે.'
              : 'Register with your real email address and a secure password. Full directory access unlocks after committee verification.'}
          </p>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] shrink-0">
          {isGu ? 'પહેલાથી ખાતું છે?' : 'Already registered?'}{' '}
          <Link to="/login" className="font-semibold text-[#263B8C] hover:underline">
            {isGu ? 'લૉગિન કરો' : 'Sign In'}
          </Link>
        </p>
      </div>

      {GOOGLE_AUTH_ENABLED && (
        <Card className="mb-4 p-3.5 sm:px-5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC]">
          <p className="text-xs text-[#475569]">
            {isGu
              ? 'પાસવર્ડ વગર ઝડપથી ખાતું બનાવવા અથવા લૉગિન કરવા તમારા Gmail / Google એકાઉન્ટનો ઉપયોગ કરો.'
              : 'Quickest option: sign up or sign in instantly using your Gmail / Google account (no password needed).'}
          </p>
          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || loading}
            className="shrink-0 min-h-[40px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 py-2 text-xs sm:text-sm font-semibold text-[#334155] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <GoogleIcon />
            <span>
              {googleLoading
                ? isGu ? 'Google સાથે જોડાઈ રહ્યું છે...' : 'Connecting...'
                : isGu ? 'Google / Gmail થી સાઈન અપ' : 'Sign up with Google'}
            </span>
          </button>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Full-Width Form Columns */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <Card className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#263B8C]">
                {isGu ? '૧. ખાતા અને વ્યક્તિગત વિગતો' : '1. Account & Personal Details'}
              </h2>
              <div
                className="inline-flex rounded-lg bg-[#F1F5F9] p-0.5 border border-[#E2E8F0]"
                role="group"
                aria-label={isGu ? 'પરિવાર નોંધણી પ્રકાર' : 'Family registration type'}
              >
                <button
                  type="button"
                  onClick={() => { setFamilyMode('new'); setError(''); }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                    familyMode === 'new' ? 'bg-white text-[#263B8C] shadow-sm' : 'text-[#475569]'
                  }`}
                >
                  {isGu ? 'નવો પરિવાર' : 'New Household'}
                </button>
                <button
                  type="button"
                  onClick={() => { setFamilyMode('existing'); setError(''); }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                    familyMode === 'existing' ? 'bg-white text-[#263B8C] shadow-sm' : 'text-[#475569]'
                  }`}
                >
                  {isGu ? 'હાલના પરિવારમાં જોડાઓ' : 'Join Existing Family'}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              <Input label={isGu ? 'પૂરું નામ' : 'Full Name'} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
              <Input label={isGu ? 'મોબાઈલ નંબર' : 'Mobile Number'} type="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} onBlur={handleMobileBlur} required />
              <Input label={isGu ? 'ઈમેઈલ સરનામું' : 'Email Address'} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <Input label={isGu ? 'જન્મ તારીખ' : 'Date of Birth'} type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
              <Input label={isGu ? 'પાસવર્ડ (ઓછામાં ઓછા ૮ અક્ષર)' : 'Password (min 8 chars)'} type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <Input label={isGu ? 'પાસવર્ડ ફરી દાખલ કરો' : 'Confirm Password'} type="password" autoComplete="new-password" minLength={8} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
              <Select label={isGu ? 'જાતિ' : 'Gender'} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'male' | 'female' | 'other' })}>
                <option value="male">{isGu ? 'પુરુષ' : 'Male'}</option>
                <option value="female">{isGu ? 'સ્ત્રી' : 'Female'}</option>
                <option value="other">{isGu ? 'અન્ય' : 'Other'}</option>
              </Select>
              {familyMode === 'existing' ? (
                <>
                  <Input
                    label={isGu ? 'હાલનો Family ID' : 'Existing Family ID'}
                    placeholder="e.g. FAM-0001"
                    value={form.familyCode}
                    onChange={(e) => setForm({ ...form, familyCode: e.target.value })}
                    required
                  />
                  <Select
                    label={isGu ? 'મોભી સાથે સંબંધ' : 'Relation to Head'}
                    value={form.relationToHead}
                    onChange={(e) => setForm({ ...form, relationToHead: e.target.value })}
                  >
                    <option value="Self">{isGu ? 'સ્વયં (Self)' : 'Self'}</option>
                    <option value="Spouse">{isGu ? 'જીવનસાથી (પત્ની / પતિ)' : 'Spouse (Wife / Husband)'}</option>
                    <option value="Son">{isGu ? 'પુત્ર' : 'Son'}</option>
                    <option value="Daughter">{isGu ? 'પુત્રી' : 'Daughter'}</option>
                    <option value="Father">{isGu ? 'પિતા' : 'Father'}</option>
                    <option value="Mother">{isGu ? 'માતા' : 'Mother'}</option>
                    <option value="Daughter-in-law">{isGu ? 'પુત્રવધૂ' : 'Daughter-in-law'}</option>
                    <option value="Son-in-law">{isGu ? 'જમાઈ' : 'Son-in-law'}</option>
                    <option value="Brother">{isGu ? 'ભાઈ' : 'Brother'}</option>
                    <option value="Sister">{isGu ? 'બહેન' : 'Sister'}</option>
                    <option value="Grandson">{isGu ? 'પૌત્ર' : 'Grandson'}</option>
                    <option value="Granddaughter">{isGu ? 'પૌત્રી' : 'Granddaughter'}</option>
                    <option value="Family Member">{isGu ? 'અન્ય પરિવાર સભ્ય' : 'Other Family Member'}</option>
                  </Select>
                </>
              ) : (
                <div className="flex flex-col justify-end pb-1">
                  <p className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[11px] text-[#475569] leading-snug">
                    {isGu
                      ? 'મંજૂરી બાદ નવો FAM- ID ફાળવવામાં આવશે.'
                      : 'A shared FAM- ID will be assigned upon approval.'}
                  </p>
                </div>
              )}
            </div>
            {dupWarning && (
              <p className="flex items-start gap-2 rounded-lg bg-[#FEF3C7]/60 border border-[#C28E36]/40 px-3 py-2 text-xs text-[#92400E]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dupWarning}</span>
              </p>
            )}
          </Card>

          <Card className="p-4 sm:p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#263B8C] border-b border-[#E2E8F0] pb-2">
              {isGu ? '૨. પરિવાર, વતન અને સમાન સરનામું' : '2. Family, Native & Structured Address'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              <Input label={isGu ? 'પિતાનું નામ' : "Father's Name"} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} required />
              <Input label={isGu ? 'માતાનું નામ' : "Mother's Name"} value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} required />
              <Input label={isGu ? 'મૂળ વતન' : 'Native Village'} value={form.nativeVillage} onChange={(e) => setForm({ ...form, nativeVillage: e.target.value })} required />
              <Select label={isGu ? 'ગોત્ર' : 'Gotra'} value={form.gotra} onChange={(e) => setForm({ ...form, gotra: e.target.value })}>
                {GOTRA_LIST.map((g) => (
                  <option key={g.en} value={g.en}>{isGu ? g.gu : g.en}</option>
                ))}
              </Select>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] space-y-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#475569]">
                {isGu ? 'રહેઠાણ સરનામું (સમાન ફોર્મેટ)' : 'Residential Address (Uniform Format)'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <Input
                  label={isGu ? 'ફ્લેટ / મકાન / બંગલા નં.' : 'Flat / House / Bungalow No.'}
                  placeholder="e.g. B/302"
                  value={form.houseNo}
                  onChange={(e) => setForm({ ...form, houseNo: e.target.value })}
                  required
                />
                <Input
                  label={isGu ? 'બિલ્ડિંગ / સોસાયટીનું નામ' : 'Building / Society Name'}
                  placeholder="e.g. Siddharth Apartment"
                  value={form.societyName}
                  onChange={(e) => setForm({ ...form, societyName: e.target.value })}
                  required
                />
                <Input
                  label={isGu ? 'રોડ / લેન્ડમાર્ક (મરજિયાત)' : 'Road / Landmark (optional)'}
                  placeholder="e.g. Nr. Anjali Cross Road"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                />
                <Input
                  label={isGu ? 'વિસ્તાર / એરિયા' : 'Area / Locality'}
                  placeholder="e.g. Paldi / Vasna / Malad (E)"
                  value={form.areaName}
                  onChange={(e) => setForm({ ...form, areaName: e.target.value })}
                  required
                />
                <Input
                  label={isGu ? 'શહેર' : 'City'}
                  placeholder="e.g. Ahmedabad"
                  value={form.currentCity}
                  onChange={(e) => setForm({ ...form, currentCity: e.target.value })}
                  required
                />
                <Select label={isGu ? 'વિસ્તાર ઝોન' : 'Zone'} value={form.zoneSlug} onChange={(e) => setForm({ ...form, zoneSlug: e.target.value })}>
                  {OFFICIAL_ZONES.map((z) => (
                    <option key={z.slug} value={z.slug}>{isGu ? z.name_gu : z.name_en}</option>
                  ))}
                </Select>
                <Select
                  label={isGu ? 'દેશ' : 'Country'}
                  value={form.countryName}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setForm({
                      ...form,
                      countryName: nextCountry,
                      stateName: nextCountry === 'India' ? 'Gujarat' : '',
                      pincode: '',
                    });
                  }}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
                {form.countryName === 'India' ? (
                  <Select
                    label={isGu ? 'રાજ્ય' : 'State'}
                    value={form.stateName}
                    onChange={(e) => setForm({ ...form, stateName: e.target.value })}
                  >
                    {INDIA_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    label={isGu ? 'રાજ્ય / પ્રાંત' : 'State / Province'}
                    placeholder="e.g. Ontario / California"
                    value={form.stateName}
                    onChange={(e) => setForm({ ...form, stateName: e.target.value })}
                    required
                  />
                )}
                <Input
                  label={form.countryName === 'India' ? (isGu ? 'પિનકોડ (૬ અંક)' : 'Pincode (6 digits)') : (isGu ? 'પોસ્ટલ કોડ' : 'Postal / ZIP Code')}
                  placeholder={form.countryName === 'India' ? 'e.g. 380007' : 'e.g. L6R3N2 / 95054'}
                  maxLength={form.countryName === 'India' ? 6 : 12}
                  inputMode={form.countryName === 'India' ? 'numeric' : 'text'}
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pincode:
                        form.countryName === 'India'
                          ? e.target.value.replace(/\D+/g, '').slice(0, 6)
                          : e.target.value.toUpperCase(),
                    })
                  }
                  required
                />
              </div>

              {combinedAddress && (
                <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs text-[#475569]">
                  <span className="font-semibold text-[#334155]">
                    {isGu ? 'ફોર્મેટ થયેલ સરનામું: ' : 'Formatted Address Preview: '}
                  </span>
                  <span>{combinedAddress}</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sticky Right Consent & Submit Sidebar */}
        <Card className="lg:col-span-4 xl:col-span-3 p-4 sm:p-5 space-y-4 lg:sticky lg:top-20 bg-[#F8FAFC]">
          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#263B8C] border-b border-[#E2E8F0] pb-2">
            {isGu ? '૩. સંમતિ અને સબમિટ' : '3. Consent & Verification'}
          </h2>

          <div className="space-y-3 text-xs text-[#334155] leading-relaxed">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" required checked={form.dpdpConsent} onChange={(e) => setForm({ ...form, dpdpConsent: e.target.checked })} className="mt-0.5 h-4 w-4 shrink-0 accent-[#263B8C]" />
              <span>
                {isGu
                  ? 'હું DPDP કાયદા હેઠળ શ્રી બેતાલીસ દશાહુમ્મડ દિગંબર જૈન ચોખલા પંચ મુમુક્ષુ સમાજ ટ્રસ્ટના ચકાસાયેલ સમુદાય પોર્ટલમાં મારી વિગતો સાચવવાની સંમતિ આપું છું. મારો ફોન નંબર ડિફોલ્ટ રૂપે ખાનગી રહેશે.'
                  : 'I consent under the DPDP Act to store my details for verified Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj community management. My phone stays hidden by default.'}
              </span>
            </label>
            {isMinorDetected && (
              <div className="rounded-lg border border-[#263B8C]/25 bg-[#263B8C]/5 p-3 space-y-2">
                <p className="text-[11px] font-semibold text-[#263B8C]">
                  {isGu
                    ? `જન્મ તારીખ મુજબ ઉંમર ${calculatedAge} વર્ષ (૧૮ થી નાના)`
                    : `Age ${calculatedAge} detected from Date of Birth (under 18)`}
                </p>
                <label className="flex items-start gap-2.5 cursor-pointer text-[#263B8C]">
                  <input
                    type="checkbox"
                    required
                    checked={form.guardianConsent}
                    onChange={(e) => setForm({ ...form, guardianConsent: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#263B8C]"
                  />
                  <span>
                    {isGu
                      ? 'હું આ સગીરના કૌટુંબિક રેકોર્ડ માટે માતા-પિતા / કાનૂની વાલીની સંમતિની પુષ્ટિ કરું છું.'
                      : "I confirm parent / legal guardian consent for recording this minor's family record."}
                  </span>
                </label>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-white border border-[#E2E8F0] p-3 text-[11px] text-[#475569] space-y-1">
            <p className="font-semibold text-[#334155]">
              {isGu ? 'સુરક્ષા અને ચકાસણી' : 'Privacy & Approval'}
            </p>
            <p>
              {isGu
                ? '• તમારો મોબાઈલ નંબર ડિફોલ્ટ રૂપે છુપાયેલો રહેશે.'
                : '• Your mobile number stays private by default.'}
            </p>
            <p>
              {isGu
                ? '• સમિતિ એડમિનની મંજૂરી બાદ જ પૂર્ણ ઍક્સેસ મળશે.'
                : '• Full portal access activates after committee verification.'}
            </p>
          </div>

          {error && (
            <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading
              ? isGu ? 'ખાતું બની રહ્યું છે...' : 'Creating account...'
              : isGu ? 'નોંધણી મોકલો' : 'Create Account'}
          </Button>
        </Card>
      </form>
    </div>
  );
}
