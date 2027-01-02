export interface NameParts {
  firstName: string;
  middleName: string;
  surname: string;
}

export function splitFullName(full: string | undefined | null): NameParts {
  const parts = (full || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', middleName: '', surname: '' };
  if (parts.length === 1) return { firstName: parts[0], middleName: '', surname: '' };
  if (parts.length === 2) return { firstName: parts[0], middleName: '', surname: parts[1] };
  return {
    firstName: parts[0],
    middleName: parts.slice(1, -1).join(' '),
    surname: parts[parts.length - 1],
  };
}

export function joinFullName(n: NameParts): string {
  return [n.firstName, n.middleName, n.surname]
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ');
}

export function getOccupationLabels(occupation: string, isGu: boolean) {
  switch (occupation) {
    case 'Business':
      return {
        show: true,
        nameLabel: isGu ? 'વ્યવસાય / પેઢીનું નામ' : 'Business / Firm Name',
        addressLabel: isGu ? 'વ્યવસાયનું સરનામું' : 'Business Address',
        namePlaceholder: isGu ? 'દા.ત. શાહ ટ્રેડિંગ કંપની' : 'e.g. Shah Trading Co.',
      };
    case 'Service':
      return {
        show: true,
        nameLabel: isGu ? 'કંપની / સંસ્થાનું નામ' : 'Company / Employer Name',
        addressLabel: isGu ? 'ઓફિસનું સરનામું' : 'Office / Work Address',
        namePlaceholder: isGu ? 'દા.ત. TCS / HDFC બેંક' : 'e.g. TCS / HDFC Bank',
      };
    case 'Professional':
      return {
        show: true,
        nameLabel: isGu ? 'ફર્મ / ક્લિનિક / પ્રેક્ટિસનું નામ' : 'Firm / Clinic / Practice Name',
        addressLabel: isGu ? 'ઓફિસ / ક્લિનિકનું સરનામું' : 'Office / Clinic Address',
        namePlaceholder: isGu ? 'દા.ત. મહેતા એન્ડ એસોસિયેટ્સ' : 'e.g. Mehta & Associates',
      };
    case 'Student':
      return {
        show: true,
        nameLabel: isGu ? 'શાળા / કોલેજ / યુનિવર્સિટીનું નામ' : 'School / College / University',
        addressLabel: isGu ? 'શિક્ષણ સંસ્થાનું સરનામું' : 'Institution Address',
        namePlaceholder: isGu ? 'દા.ત. ગુજરાત યુનિવર્સિટી' : 'e.g. Gujarat University',
      };
    case 'Homemaker':
      return {
        show: false,
        nameLabel: isGu ? 'અન્ય સંસ્થા (મરજિયાત)' : 'Organization (Optional)',
        addressLabel: isGu ? 'કાર્ય સ્થળ સરનામું (મરજિયાત)' : 'Work Address (Optional)',
        namePlaceholder: '',
      };
    case 'Retired':
      return {
        show: true,
        nameLabel: isGu ? 'પૂર્વ કંપની / સંસ્થા (મરજિયાત)' : 'Former Organization (Optional)',
        addressLabel: isGu ? 'પૂર્વ કાર્ય સરનામું (મરજિયાત)' : 'Former Work Address (Optional)',
        namePlaceholder: isGu ? 'મરજિયાત' : 'Optional',
      };
    default:
      return {
        show: true,
        nameLabel: isGu ? 'કાર્ય / સંસ્થાનું નામ' : 'Organization / Work Name',
        addressLabel: isGu ? 'કાર્ય સ્થળ સરનામું' : 'Work / Occupation Address',
        namePlaceholder: '',
      };
  }
}

export const INDIA_STATES = [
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

export const COUNTRIES = ['India', 'USA', 'Canada', 'Australia', 'UK', 'UAE', 'Kenya', 'Other'];

export interface AddressParts {
  houseNo: string;
  societyName: string;
  landmark: string;
  areaName: string;
  city: string;
  stateName: string;
  pincode: string;
  countryName: string;
}

export const EMPTY_ADDRESS: AddressParts = {
  houseNo: '',
  societyName: '',
  landmark: '',
  areaName: '',
  city: '',
  stateName: 'Gujarat',
  pincode: '',
  countryName: 'India',
};

export function formatUniformAddress(a: AddressParts): string {
  const street = [a.houseNo, a.societyName, a.landmark]
    .map((v) => v.trim())
    .filter(Boolean)
    .join(', ');
  const cityState = [a.areaName.trim(), a.city.trim(), a.stateName.trim()]
    .filter(Boolean)
    .join(', ');
  const tail = a.pincode.trim()
    ? `${cityState ? `${cityState} - ` : ''}${a.pincode.trim()}`
    : cityState;
  const country = a.countryName.trim() && a.countryName.trim().toLowerCase() !== 'india'
    ? a.countryName.trim()
    : '';
  return [street, tail, country].filter(Boolean).join(', ');
}

export function parseAddressToParts(raw: string | undefined | null, fallbackCity = ''): AddressParts {
  const base: AddressParts = { ...EMPTY_ADDRESS, city: fallbackCity || '' };
  const text = (raw || '').trim();
  if (!text) return base;

  // Extract trailing 6-digit Indian pincode if present
  const pinMatch = text.match(/[-,\s]+(\d{6})\b/);
  let working = text;
  if (pinMatch) {
    base.pincode = pinMatch[1];
    working = text.replace(pinMatch[0], '').trim().replace(/,+$/, '');
  }

  const tokens = working
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) return base;

  // Peel known country & Indian state off the tail
  const lastLower = tokens[tokens.length - 1]?.toLowerCase();
  const matchedCountry = COUNTRIES.find((c) => c.toLowerCase() === lastLower);
  if (matchedCountry) {
    base.countryName = matchedCountry;
    tokens.pop();
  }

  const maybeState = tokens[tokens.length - 1]?.toLowerCase();
  const matchedState = INDIA_STATES.find((s) => s.toLowerCase() === maybeState);
  if (matchedState) {
    base.stateName = matchedState;
    tokens.pop();
  }

  if (tokens.length >= 1 && fallbackCity && tokens[tokens.length - 1].toLowerCase() === fallbackCity.toLowerCase()) {
    base.city = tokens.pop()!;
  } else if (tokens.length >= 4) {
    base.city = tokens.pop()!;
  }

  if (tokens.length === 1) {
    base.societyName = tokens[0];
  } else if (tokens.length === 2) {
    base.houseNo = tokens[0];
    base.societyName = tokens[1];
  } else if (tokens.length === 3) {
    base.houseNo = tokens[0];
    base.societyName = tokens[1];
    base.areaName = tokens[2];
  } else if (tokens.length >= 4) {
    base.houseNo = tokens[0];
    base.societyName = tokens[1];
    base.landmark = tokens.slice(2, -1).join(', ');
    base.areaName = tokens[tokens.length - 1];
  }

  return base;
}
