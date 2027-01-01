import type { Invitation } from './types';

export interface InvitationTemplate {
  id: string;
  category: Invitation['category'];
  label_en: string;
  label_gu: string;
  blessing_en: string;
  blessing_gu: string;
  title_en: string;
  title_gu: string;
  description_en: string;
  description_gu: string;
  accentHex: string;
  tintBg: string;
  borderHex: string;
  image: string;
}

export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  {
    id: 'marriage',
    category: 'marriage',
    label_en: 'Marriage',
    label_gu: 'લગ્ન આમંત્રણ',
    blessing_en: '॥ Shree Jinendraya Namah ॥',
    blessing_gu: '॥ શ્રી જિનેન્દ્રાય નમઃ ॥',
    title_en: 'Wedding Ceremony of [Bride Name] & [Groom Name]',
    title_gu: 'ચિ. [કન્યાનું નામ] અને ચિ. [વરનું નામ] ના શુભ લગ્ન',
    description_en:
      'With the blessings of Lord Jinendra and our elders, we cordially invite you and your family to grace the auspicious wedding ceremony and bless the newlywed couple with your presence.',
    description_gu:
      'પરમ કૃપાળુ શ્રી જિનેન્દ્ર ભગવાનની અસીમ કૃપા અને વડીલોના આશીર્વાદથી અમારા પરિવારના આ શુભ લગ્ન પ્રસંગે સહપરિવાર પધારી નવદંપતીને આશીર્વાદ આપવા હાર્દિક નિમંત્રણ છે.',
    accentHex: '#263B8C',
    tintBg: '#F4F6FB',
    borderHex: '#C7D2EC',
    image: '/images/card-matrimonial.webp',
  },
  {
    id: 'birthday',
    category: 'birthday',
    label_en: 'Birthday',
    label_gu: 'જન્મદિવસ',
    blessing_en: 'Warm Celebration',
    blessing_gu: 'શુભેચ્છા અને આશીર્વાદ',
    title_en: 'Birthday Celebration of [Name]',
    title_gu: 'ચિ. [નામ] નો શુભ જન્મદિવસ',
    description_en:
      'Join us with your family to celebrate a joyful birthday filled with blessings, laughter, and togetherness. Your presence and warm wishes will make the day truly special.',
    description_gu:
      'આનંદ અને ઉલ્લાસભર્યા જન્મદિવસની ઉજવણીમાં સહપરિવાર પધારી અમારા આનંદમાં સહભાગી થવા અને શુભ આશીર્વાદ આપવા ભાવભીનું આમંત્રણ છે.',
    accentHex: '#E04F26',
    tintBg: '#FDF6F3',
    borderHex: '#F3CFC3',
    image: '/images/card-events.webp',
  },
  {
    id: 'baby_shower',
    category: 'baby_shower',
    label_en: 'Baby Shower',
    label_gu: 'સીમંત સંસ્કાર',
    blessing_en: '॥ Auspicious Seemant Sanskar ॥',
    blessing_gu: '॥ શુભ સીમંત સંસ્કાર ॥',
    title_en: 'Baby Shower (Seemant Sanskar) of [Name]',
    title_gu: 'સૌ. [નામ] નો શુભ સીમંત સંસ્કાર',
    description_en:
      'With immense joy and gratitude, we warmly invite you and your family to bless the mother-to-be at the auspicious Seemant Sanskar ceremony followed by lunch.',
    description_gu:
      'અપાર હર્ષ અને આનંદ સાથે આપ સૌને સૌ. [નામ] ના શુભ સીમંત સંસ્કાર પ્રસંગે પધારી આશીર્વાદ આપવા અને સ્નેહભોજનમાં સહભાગી થવા હાર્દિક આમંત્રણ છે.',
    accentHex: '#B45309',
    tintBg: '#FDF9F2',
    borderHex: '#EAD8B7',
    image: '/images/invitation-motif.webp',
  },
  {
    id: 'housewarming',
    category: 'housewarming',
    label_en: 'Gruhpravesh',
    label_gu: 'ગૃહપ્રવેશ',
    blessing_en: '॥ Shubh Gruhpravesh ॥',
    blessing_gu: '॥ શુભ ગૃહપ્રવેશ ॥',
    title_en: 'Gruhpravesh & Vastu Poojan — [Family Name]',
    title_gu: '[પરિવારનું નામ] પરિવારનો શુભ ગૃહપ્રવેશ અને વાસ્તુ પૂજન',
    description_en:
      'As we step into our new home, we humbly invite you and your family to join us for the auspicious Gruhpravesh, Poojan, and Swadhyay, followed by prasad & meal.',
    description_gu:
      'અમારા નવા નિવાસસ્થાનના શુભ ગૃહપ્રવેશ અને વાસ્તુ પૂજન પ્રસંગે સહપરિવાર પધારી નૂતન ગૃહને આપના શુભાશિષથી પાવન કરવા હાર્દિક નિમંત્રણ છે.',
    accentHex: '#263B8C',
    tintBg: '#F4F6FB',
    borderHex: '#CBD5E1',
    image: '/images/hero-heritage.webp',
  },
  {
    id: 'anniversary',
    category: 'anniversary',
    label_en: 'Anniversary',
    label_gu: 'લગ્નતિથિ / વર્ષગાંઠ',
    blessing_en: 'Celebrating Years Together',
    blessing_gu: 'સ્નેહ અને સાથના શુભ વર્ષો',
    title_en: '[25th / 50th] Wedding Anniversary of [Couple Name]',
    title_gu: '[દંપતીનું નામ] ની શુભ લગ્નતિથિ (વર્ષગાંઠ)',
    description_en:
      'With love and gratitude for the journey shared together, we warmly invite family and friends to celebrate our Wedding Anniversary and bless us with your gracious presence.',
    description_gu:
      'પરિવારના સ્નેહ અને વડીલોના આશીર્વાદથી અમારી શુભ લગ્નતિથિની ઉજવણી પ્રસંગે સહપરિવાર પધારી અમારો ઉત્સાહ વધારવા હાર્દિક નિમંત્રણ છે.',
    accentHex: '#475569',
    tintBg: '#F4F6F9',
    borderHex: '#CBD5E1',
    image: '/images/community-gathering.webp',
  },
  {
    id: 'engagement',
    category: 'engagement',
    label_en: 'Engagement',
    label_gu: 'સગાઈ આમંત્રણ',
    blessing_en: '॥ Shree Jinendraya Namah ॥',
    blessing_gu: '॥ શ્રી જિનેન્દ્રાય નમઃ ॥',
    title_en: 'Engagement Ceremony of [Name] & [Name]',
    title_gu: 'ચિ. [નામ] અને ચિ. [નામ] ની શુભ સગાઈ',
    description_en:
      'We are delighted to invite you and your family to celebrate the engagement ceremony and bestow your blessings upon the couple as they begin a new chapter.',
    description_gu:
      'નવી જીવનયાત્રાના શુભારંભે અમારા પરિવારના આ સગાઈ પ્રસંગે સહપરિવાર પધારી યુગલને આશીર્વાદ આપવા ભાવભીનું આમંત્રણ છે.',
    accentHex: '#263B8C',
    tintBg: '#F4F6FB',
    borderHex: '#C7D2EC',
    image: '/images/card-matrimonial.webp',
  },
  {
    id: 'religious',
    category: 'religious',
    label_en: 'Religious / Pooja',
    label_gu: 'ધાર્મિક પ્રસંગ',
    blessing_en: '॥ Jai Jinendra ॥',
    blessing_gu: '॥ જય જિનેન્દ્ર ॥',
    title_en: '[Poojan / Vidhan / Swadhyay] Invitation',
    title_gu: '[પૂજન / વિધાન / સ્વાધ્યાય] ધાર્મિક આમંત્રણ',
    description_en:
      'With devotion to Lord Jinendra, we cordially invite all Samaj members and families to participate in this sacred religious ceremony and receive spiritual benefit.',
    description_gu:
      'ધર્મલાભ અને આત્મકલ્યાણની ભાવના સાથે આ પાવન ધાર્મિક પ્રસંગે સહપરિવાર પધારી દર્શન અને પૂજનનો લાભ લેવા વિનંતી છે.',
    accentHex: '#E04F26',
    tintBg: '#FDF6F3',
    borderHex: '#F3CFC3',
    image: '/images/card-events.webp',
  },
  {
    id: 'community_gathering',
    category: 'community_gathering',
    label_en: 'Community / Other',
    label_gu: 'સામાજિક / અન્ય',
    blessing_en: 'Unity · Cooperation · Growth',
    blessing_gu: 'સંપ · સહકાર · વિકાસ',
    title_en: '[Event Name] — Community Gathering',
    title_gu: '[કાર્યક્રમનું નામ] — સ્નેહમિલન / સમારંભ',
    description_en:
      'We warmly invite all members and families of our Samaj to join this gathering, strengthen our bonds, and participate together.',
    description_gu:
      'આપણા સમાજના તમામ પરિવારો અને સભ્યોને આ સામાજિક સમારંભમાં સહપરિવાર ઉપસ્થિત રહેવા હાર્દિક આમંત્રણ છે.',
    accentHex: '#475569',
    tintBg: '#F4F6F9',
    borderHex: '#CBD5E1',
    image: '/images/community-gathering.webp',
  },
];

export interface ShokTemplate {
  id: string;
  label_en: string;
  label_gu: string;
  heading_en: string;
  heading_gu: string;
  message_en: string;
  message_gu: string;
}

export const SHOK_TEMPLATES: ShokTemplate[] = [
  {
    id: 'sadma',
    label_en: 'Sadma / Condolence',
    label_gu: 'દુઃખદ અવસાન / શોક સંદેશ',
    heading_en: 'In Loving Memory · Shradhanjali',
    heading_gu: 'દુઃખદ અવસાન · શ્રદ્ધાંજલિ',
    message_en:
      'With deep sorrow, we inform you of the peaceful passing of [Deceased Name] on [Date]. May the departed soul attain eternal peace and Moksha.',
    message_gu:
      'અત્યંત દુઃખ સાથે જણાવવામાં આવે છે કે અમારા સ્વજન [નામ] નું તારીખ [તારીખ] ના રોજ દુઃખદ અવસાન થયું છે. પરમ કૃપાળુ પરમાત્મા સદ્ગતના આત્માને શાંતિ અને મોક્ષગતિ આપે એ જ પ્રાર્થના.',
  },
  {
    id: 'besna',
    label_en: 'Besna / Prarthana Sabha',
    label_gu: 'બેસણું / પ્રાર્થના સભા',
    heading_en: 'Besna & Condolence Gathering',
    heading_gu: 'બેસણું / પ્રાર્થના સભા',
    message_en:
      'With heavy hearts, we inform you of the passing of [Deceased Name]. The Besna / Prarthana Sabha will be held on [Date] from [Time] at [Venue].',
    message_gu:
      'અત્યંત દુઃખ સાથે જણાવવાનું કે અમારા સ્વજન [નામ] નું દુઃખદ અવસાન થયેલ છે. સદ્ગતનું બેસણું / પ્રાર્થના સભા તારીખ [તારીખ] ના રોજ સમય [સમય] થી [સ્થળ] ખાતે રાખવામાં આવેલ છે.',
  },
  {
    id: 'uthamna',
    label_en: 'Uthamna / Antim Vidhi',
    label_gu: 'ઉઠમણું / અંતિમ વિધિ',
    heading_en: 'Antim Vidhi / Uthamna Notice',
    heading_gu: 'અંતિમ વિધિ / ઉઠમણું',
    message_en:
      'With profound grief, we announce the passing of [Deceased Name]. The final rites / Uthamna will take place on [Date] at [Time] from [Venue].',
    message_gu:
      'દુઃખદ હૃદયે જણાવવામાં આવે છે કે [નામ] નું અવસાન થયેલ છે. તેમની અંતિમ યાત્રા / ઉઠમણું તારીખ [તારીખ] ના રોજ [સમય] વાગ્યે [સ્થળ] ખાતેથી રાખેલ છે.',
  },
  {
    id: 'smruti',
    label_en: 'Shradhanjali / Smruti',
    label_gu: 'શ્રદ્ધાંજલિ / સ્મૃતિ સભા',
    heading_en: 'Smruti Sabha & Tribute',
    heading_gu: 'પુણ્યતિથિ / સ્મૃતિ સભા',
    message_en:
      'Remembering [Deceased Name] with love, gratitude, and respect. Please join our family for a quiet Smruti Sabha / prayer gathering on [Date] at [Venue].',
    message_gu:
      'અમારા પ્રિય સ્વજન [નામ] ની પાવન સ્મૃતિમાં અને ભાવભીની શ્રદ્ધાંજલિ અર્પણ કરવા તારીખ [તારીખ] ના રોજ [સ્થળ] ખાતે સ્મૃતિ સભા / પ્રાર્થના સભા રાખવામાં આવેલ છે.',
  },
];
