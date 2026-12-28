import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function formatDate(dateStr?: string | null, lang: 'en' | 'gu' = 'en'): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'gu' ? 'gu-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function formatInvitationWhatsApp(inv: {
  title: string;
  eventDate: string;
  eventTime?: string;
  venue: string;
  hostName: string;
  url: string;
}, lang: 'en' | 'gu' = 'en'): string {
  if (lang === 'gu') {
    return `આપને હાર્દિક આમંત્રણ પાઠવીએ છીએ.\n\nપ્રસંગ: ${inv.title}\nતારીખ: ${formatDate(inv.eventDate, 'gu')}\nસમય: ${inv.eventTime || 'સમય મુજબ'}\nસ્થળ: ${inv.venue}\nવિગત: ${inv.url}\n\nસ્નેહાધીન,\n${inv.hostName}`;
  }
  return `You are cordially invited to join us for this special occasion.\n\nEvent: ${inv.title}\nDate: ${formatDate(inv.eventDate, 'en')}\nTime: ${inv.eventTime || 'As scheduled'}\nVenue: ${inv.venue}\nInvitation Details: ${inv.url}\n\nWith regards,\n${inv.hostName}`;
}

export function formatShokWhatsApp(item: {
  deceasedName: string;
  familyName: string;
  dateOfPassing: string;
  besnaDate?: string;
  besnaTime?: string;
  besnaVenue?: string;
  url: string;
}, lang: 'en' | 'gu' = 'en'): string {
  if (lang === 'gu') {
    return `શોક સંદેશ | ઓમ શાંતિ\n\nદુઃખ સાથે જણાવવાનું કે ${item.deceasedName} (${item.familyName}) તા. ${formatDate(item.dateOfPassing, 'gu')} ના રોજ સ્વર્ગવાસ પામ્યા છે.\n${item.besnaDate ? `બેસણું: ${formatDate(item.besnaDate, 'gu')} ${item.besnaTime || ''}\nસ્થળ: ${item.besnaVenue || ''}\n` : ''}વિગત: ${item.url}`;
  }
  return `Shok Sandesh | Condolence Notice\n\nWith deep sorrow, we inform the passing of ${item.deceasedName} (${item.familyName}) on ${formatDate(item.dateOfPassing, 'en')}.\n${item.besnaDate ? `Besna / Prayer Meeting: ${formatDate(item.besnaDate, 'en')} ${item.besnaTime || ''}\nVenue: ${item.besnaVenue || ''}\n` : ''}Notice Link: ${item.url}`;
}

export function buildGoogleCalendarUrl(params: {
  title: string;
  details: string;
  location: string;
  date: string;
  startTime?: string;
}): string {
  const cleanDate = params.date.replace(/-/g, '');
  const timePart = params.startTime ? params.startTime.replace(/:/g, '').slice(0, 4) + '00' : '100000';
  const endHour = params.startTime
    ? String(Math.min(23, parseInt(params.startTime.slice(0, 2), 10) + 2)).padStart(2, '0') +
      params.startTime.slice(3, 5) +
      '00'
    : '120000';
  const dates = `${cleanDate}T${timePart}/${cleanDate}T${endHour}`;
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: params.title,
    details: params.details,
    location: params.location,
    dates,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function calculateAge(dob?: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return 'Hidden';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return 'Hidden';
  return `••••••${digits.slice(-4)}`;
}

export function getCountdownLabel(dateStr: string): string {
  const target = new Date(dateStr).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target)) return '';
  if (diff <= 0) return 'Event day / Past';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

export function computeDuplicateScore(
  a: { fullName?: string; nativeVillage?: string; mobile?: string; familyCode?: string },
  b: { fullName?: string; nativeVillage?: string; mobile?: string; familyCode?: string }
): number {
  let score = 0;
  const norm = (s?: string) => (s || '').toLowerCase().trim().replace(/\s+/g, ' ');
  if (norm(a.mobile) && norm(a.mobile).slice(-10) === norm(b.mobile).slice(-10)) score += 0.55;
  if (norm(a.fullName) && norm(a.fullName) === norm(b.fullName)) score += 0.3;
  else if (norm(a.fullName) && norm(b.fullName) && (norm(a.fullName).includes(norm(b.fullName)) || norm(b.fullName).includes(norm(a.fullName)))) score += 0.15;
  if (norm(a.nativeVillage) && norm(a.nativeVillage) === norm(b.nativeVillage)) score += 0.1;
  if (norm(a.familyCode) && norm(a.familyCode) === norm(b.familyCode)) score += 0.05;
  return Math.min(1, Number(score.toFixed(2)));
}
