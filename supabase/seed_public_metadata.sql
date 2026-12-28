-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — VERIFIED PUBLIC METADATA SEED
-- ZERO private personal records, phone numbers, or emails are included here.
-- Sources: Aug 2022 Vastipatrak Supplement (Pages 7-8) & 42dhdjainsamaj.com
-- Bank account numbers remain EXCLUDED until committee verification toggle.
-- ==============================================================================

insert into public.admin_roles (code, name_en, name_gu, description_en, hierarchy_rank) values
  ('super_admin', 'Super Administrator', 'સુપર એડમિનિસ્ટ્રેટર', 'Full platform control, roles, security, and audit logs', 100),
  ('main_admin', 'Main Admin', 'મુખ્ય એડમિન', 'Community administration, approvals, and reports', 80),
  ('committee_admin', 'Committee Administrator', 'સમિતિ એડમિન', 'Assigned zone, event, and verification workflows', 60),
  ('family_rep', 'Family Representative', 'કુટુંબ પ્રતિનિધિ', 'Manages authorized family records and drafts tree updates', 40),
  ('content_editor', 'Content Editor', 'કન્ટેન્ટ એડિટર', 'Creates and manages news, announcements, and galleries', 35),
  ('matrimonial_member', 'Matrimonial Member', 'લગ્ન પરિચય સભ્ય', 'Eligible verified member with private matrimonial access', 25),
  ('verified_member', 'Verified Member', 'ચકાસાયેલ સભ્ય', 'Approved member with E-Vastipatrak and portal access', 20),
  ('pending_member', 'Pending Member', 'મંજૂરી બાકી સભ્ય', 'Registered user awaiting committee verification', 10)
on conflict (code) do nothing;

-- 10 Official Community Zones (Aug 2022 Vastipatrak Supplement Page 7)
insert into public.zones (slug, name_en, name_gu, sort_order, historical_2022_families, historical_2022_members) values
  ('mumbai', 'Mumbai', 'મુંબઈ', 1, 354, 1550),
  ('ahmedabad', 'Ahmedabad', 'અમદાવાદ', 2, 336, 1476),
  ('himmatnagar', 'Himmatnagar', 'હિંમતનગર', 3, 106, 417),
  ('talod', 'Talod', 'તલોદ', 4, 55, 269),
  ('others-zone', 'Others Zone', 'અન્ય ઝોન', 5, 39, 153),
  ('dehgam-rakhiyal', 'Dehgam-Rakhiyal', 'દહેગામ-રખીયાલ', 6, 35, 155),
  ('vadodara', 'Vadodara', 'વડોદરા', 7, 34, 142),
  ('vapi', 'Vapi', 'વાપી', 8, 20, 88),
  ('surat', 'Surat', 'સુરત', 9, 15, 59),
  ('pune', 'Pune', 'પુણે', 10, 7, 28)
on conflict (slug) do nothing;

-- Common Gotras observed in community records (no personal links)
insert into public.gotra_records (name_en, name_gu) values
  ('Uttareshwar', 'ઉત્તરેશ્વર'),
  ('Budheshwar', 'બુધેશ્વર'),
  ('Kheraj', 'ખેરજ'),
  ('Mantreshwar', 'મંત્રેશ્વર'),
  ('Bileshwar', 'બિલેશ્વર'),
  ('Siddhatva', 'સિદ્ધત્વ')
on conflict (name_en) do nothing;

-- News Categories
insert into public.news_categories (slug, name_en, name_gu, sort_order) values
  ('samaj-news', 'Samaj News', 'સમાજ સમાચાર', 1),
  ('religious-activities', 'Religious Activities', 'ધાર્મિક પ્રવૃત્તિઓ', 2),
  ('educational-updates', 'Educational Updates', 'શૈક્ષણિક અપડેટ્સ', 3),
  ('social-activities', 'Social Activities', 'સામાજિક પ્રવૃત્તિઓ', 4),
  ('youth-forum', 'Youth Forum', 'યુવા ફોરમ', 5),
  ('community-achievements', 'Community Achievements', 'સમાજ સિદ્ધિઓ', 6),
  ('important-announcements', 'Important Announcements', 'મહત્વપૂર્ણ સૂચનાઓ', 7),
  ('general-information', 'General Information', 'સામાન્ય માહિતી', 8)
on conflict (slug) do nothing;

-- 22 Affiliated Trusts & Institutions (Aug 2022 Supplement Page 8; bank numbers excluded until committee review)
insert into public.organization_details (org_type, name_en, name_gu, city, sort_order, is_verified) values
  ('affiliated_trust', 'Pujya Shree Kundkund Kahan Dharmaratna Pt. Babubhai Mehta Digambar Jain Sat Samagam Public Charitable Trust "Chaitanyadham"', 'પૂજ્ય શ્રી કુંદકુંદ કહાન ધર્મરત્ન પં. શ્રી બાબુભાઈ મહેતા દિગમ્બર જૈન સત્ સમાગમ પબ્લિક ચેરીટેબલ ટ્રસ્ટ "ચૈતન્યધામ"', 'Dhanap', 1, true),
  ('affiliated_trust', 'Chaitanya Vidyaniketan Charitable Trust', 'ચૈતન્ય વિદ્યાનિકેતન ચેરીટેબલ ટ્રસ્ટ', 'Dhanap', 2, true),
  ('affiliated_trust', 'Dharmaratna Pt. Babubhai Chunilal Mehta Fatepur Abhinandan Smruti Tatvagyan Prachar Trust', 'ધર્મરત્ન પં. શ્રી બાબુભાઈ ચુનીલાલ મહેતા ફતેપુર અભિનંદન સ્મૃતિ તત્ત્વજ્ઞાન પ્રચાર ટ્રસ્ટ', 'Fatepur', 3, true),
  ('affiliated_trust', 'Late Hiraben & Smt. Lalitaben Chandulal Kotadiya 42 DHD Jain Samaj Arogyaseva Samaj Trust', 'સ્વ. હીરાબેન ચંદુલાલ કોટડિયા તથા શ્રીમતી લલીતાબેન ચંદુલાલ કોટડિયા બેતાલીસ દશા હુમ્મડ દિ.જૈન સમાજ આરોગ્ય સેવા સમાજ ટ્રસ્ટ', 'Vadodara', 4, true),
  ('affiliated_trust', 'Sheth Shree Kodarlal Hathichand Gandhi Stree Kelavni Fund', 'શેઠ શ્રી કોદરલાલ હાથીચંદ ગાંધી સ્ત્રી કેળવણી ફંડ', 'Talod', 5, true),
  ('affiliated_trust', 'Smt. Hiraben Kodarlal Hathichand Gandhi Shree Kundkund 42 DHD Jain Scholarship Fund Trust', 'શ્રીમતી હીરાબેન કોદરલાલ હાથીચંદ ગાંધી શ્રી કુંદકુંદ બેતાલીસ દશા હુમ્મડ દિગંબર જૈન સ્કોલરશીપ ફંડ ટ્રસ્ટ', 'Talod', 6, true),
  ('affiliated_trust', 'Late Kantaben Tarachand Mafatlal Gandhi 42 DHD Jain Kalyan Trust', 'સ્વ. કાન્તાબેન તારાચંદ મફતલાલ ગાંધી બેતાલીસ દશા હુમ્મડ દિ. જૈન કલ્યાણ ટ્રસ્ટ', 'Talod', 7, true),
  ('affiliated_trust', 'Smt. Madhuben Tarachand Mafatlal Gandhi 42 DHD Jain Vitrag Vigyan Adhyatmik Prasar Trust', 'શ્રીમતી મધુબેન તારાચંદ મફતલાલ ગાંધી બેતાલીસ દશા હુમ્મડ દિ. જૈન વીતરાગ વિજ્ઞાન આધ્યાત્મિક પ્રસાર ટ્રસ્ટ', 'Talod', 8, true),
  ('affiliated_trust', 'Sheth Shree Jashwantlal Chhotalal Bhaichand Mehta 42 DHD Jain Samaj Sarvoday Mandal', 'શેઠ શ્રી જશવંતલાલ છોટાલાલ ભાઈચંદ મહેતા બેતાલીસ દશા હુમ્મડ દિ. જૈન સમાજ સર્વોદય મંડળ', 'Ahmedabad (Khadia)', 9, true),
  ('affiliated_trust', 'Sheth Shree Jaywantlal Chhotalal Bhaichand Mehta 42 DHD Jain Samaj Sarvoday Mandal', 'શેઠ શ્રી જયવંતલાલ છોટાલાલ ભાઈચંદ મહેતા બેતાલીસ દશા હુમ્મડ દિ. જૈન સમાજ સર્વોદય મંડળ', 'Mumbai - Ahmedabad', 10, true),
  ('youth_forum', 'Akhil Bharatiya Jain Yuva Federation, Gujarat Branch', 'અખિલ ભારતીય જૈન યુવા ફેડરેશન, ગુજરાત શાખા', 'Gujarat', 11, true),
  ('hostel', 'Sheth Shree Kevaldas Dhanjibhai Gu. Di. Jain Chhatralaya', 'શેઠ શ્રી કેવલદાસ ધનજીભાઈ ગુ. દિ. જૈન છાત્રાલય', 'Prantij', 12, true),
  ('affiliated_trust', 'Sheth Shree Mohanlal Keshavlal Gandhi Smruti Nidhi Fund (Award Distribution)', 'શેઠ શ્રી મોહનલાલ કેશવલાલ ગાંધી સ્મૃતિ નિધિ ફંડ (ઈનામ વિતરણ સંસ્થા)', 'Gujarat', 13, true),
  ('dharamshala', 'Smt. Diwaliben Digambar Jain Dharamshala, Chokhabazar', 'શ્રીમતી દિવાળીબેન દિ. જૈન ધર્મશાળા ચોખાબજાર', 'Ahmedabad', 14, true),
  ('affiliated_trust', 'Shree Vitrag Vigyan Pathshala, Gujarat Board, Chaitanyadham', 'શ્રી વીતરાગ વિજ્ઞાન પાઠશાળા, ગુજરાત બોર્ડ, ચૈતન્યધામ', 'Dhanap', 15, true),
  ('affiliated_trust', 'Shree Jain Kutumb Suraksha Group', 'શ્રી જૈન કુટુંબ સુરક્ષા ગ્રુપ', 'Ahmedabad', 16, true),
  ('affiliated_trust', 'Sheth Shree Chandulal Popatlal Kotadiya Arthik Sahay Trust', 'શેઠ શ્રી ચંદુલાલ પોપટલાલ કોટડિયા આર્થિક સહાય ટ્રસ્ટ', 'Gujarat', 17, true),
  ('youth_forum', 'Chaitanya Yuva Forum Charitable Trust (CYF)', 'ચૈતન્ય યુવા ફોરમ ચેરીટેબલ ટ્રસ્ટ (CYF)', 'Gujarat', 18, true),
  ('women_forum', 'Chaitanya Dharma Sangini Forum (CDF)', 'ચૈતન્ય ધર્મ સંગીની ફોરમ (CDF)', 'Gujarat', 19, true),
  ('temple', 'Shree Adinath Digambar Jain Temple, Mandvi ni Pol (Joint Institution)', 'શ્રી આદિનાથ દિ. જૈન મંદિર, માંડવીની પોળ (સમાજની સંયુક્ત સંસ્થા)', 'Ahmedabad', 20, true),
  ('joint_institution', 'Shree 42 Dasha Hummad Digambar Jain Mandal, Mumbai (Joint Institution)', 'શ્રી બેતાલીસ દશા હુમ્મડ દિ. જૈન મંડળ, મુંબઈ (સમાજની સંયુક્ત સંસ્થા)', 'Mumbai', 21, true),
  ('temple', 'Shree Vijapur Digambar Jain Temple (Joint Institution)', 'શ્રી વિજાપુર દિ. જૈન મંદિર, વિજાપુર (સમાજની સંયુક્ત સંસ્થા)', 'Vijapur', 22, true);
