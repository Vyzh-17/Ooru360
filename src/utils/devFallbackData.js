// Development-only sample dataset used strictly when Firebase environment variables
// are not yet configured in local development mode (import.meta.env.DEV).

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
const daysFromNow = (d) => new Date(now + d * 86400 * 1000).toISOString().slice(0, 10);

export const DEV_CATEGORIES = [
  { id: 'cat-local', name: 'Local', name_ta: 'உள்ளூர்', slug: 'local' },
  { id: 'cat-state', name: 'State', name_ta: 'மாநிலம்', slug: 'state' },
  { id: 'cat-national', name: 'National', name_ta: 'தேசியம்', slug: 'national' },
  { id: 'cat-international', name: 'International', name_ta: 'உலகம்', slug: 'international' },
  { id: 'cat-politics', name: 'Politics', name_ta: 'அரசியல்', slug: 'politics' },
  { id: 'cat-business', name: 'Business', name_ta: 'வணிகம்', slug: 'business' },
  { id: 'cat-economy', name: 'Economy', name_ta: 'பொருளாதாரம்', slug: 'economy' },
  { id: 'cat-technology', name: 'Technology', name_ta: 'தொழில்நுட்பம்', slug: 'technology' },
  { id: 'cat-science', name: 'Science', name_ta: 'அறிவியல்', slug: 'science' },
  { id: 'cat-environment', name: 'Environment', name_ta: 'சுற்றுச்சூழல்', slug: 'environment' },
  { id: 'cat-health', name: 'Health', name_ta: 'சுகாதாரம்', slug: 'health' },
  { id: 'cat-education', name: 'Education', name_ta: 'கல்வி', slug: 'education' },
  { id: 'cat-sports', name: 'Sports', name_ta: 'விளையாட்டு', slug: 'sports' },
  { id: 'cat-entertainment', name: 'Entertainment', name_ta: 'பொழுதுபோக்கு', slug: 'entertainment' },
];

export const DEV_NEWS = [
  {
    id: 'news-1',
    title: 'Madurai Corporation Launches Smart Stormwater Drain Upgrade Across 18 Flood-Prone Wards',
    title_ta: 'மதுரை மாநகராட்சியின் 18 வார்டுகளில் மழைநீர் வடிகால் மேம்பாட்டுப் பணிகள் தொடக்கம்',
    summary:
      'Civic engineers have begun Phase II stormwater drainage reinforcement around Anna Nagar, Sellur, and Simmakkal ahead of the monsoon season to prevent waterlogging and improve traffic flow.',
    summary_ta:
      'அண்ணா நகர், செல்லூர் மற்றும் சிம்மக்கல் பகுதிகளில் மழைநீர் தேங்குவதைத் தடுக்க இரண்டாம் கட்ட வடிகால் பணிகள் தொடங்கப்பட்டுள்ளன.',
    content:
      'The Madurai Municipal Corporation announced targeted desilting and culvert widening across 18 wards. Commuters are advised to check ward-level diversion schedules published on the civic portal.',
    image_url:
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Madurai Civic Bulletin',
    source_url: 'https://www.maduraicorporation.co.in/',
    category: { id: 'cat-local', name: 'Local', name_ta: 'உள்ளூர்', slug: 'local' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Madurai', city: 'Madurai', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(1.5),
    is_breaking: true,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-2',
    title: 'RBI Holds Benchmark Repo Rate Steady While Signaling Liquidity Support for MSMEs',
    title_ta: 'ரிசர்வ் வங்கி ரெப்போ வட்டி விகிதத்தை மாற்றாமல் தொடர்கிறது; சிறு தொழில்களுக்கு கடன் ஆதரவு',
    summary:
      'The Monetary Policy Committee kept the policy repo rate unchanged to balance inflation stability with steady credit growth for small businesses, homebuyers, and rural borrowers.',
    summary_ta:
      'பணவீக்கத்தைக் கட்டுக்குள் வைத்திருக்கும் வகையில் ரெப்போ வட்டி விகிதத்தை ரிசர்வ் வங்கி மாற்றாமல் வைத்துள்ளது.',
    content:
      'The Reserve Bank of India reiterated its focus on bringing headline CPI inflation closer to the 4% target while ensuring adequate banking liquidity during the festive and agricultural quarter.',
    image_url:
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Reserve Bank of India / PIB',
    source_url: 'https://www.rbi.org.in/',
    category: { id: 'cat-economy', name: 'Economy', name_ta: 'பொருளாதாரம்', slug: 'economy' },
    location: { country: 'India', state: 'Maharashtra', district: 'Mumbai', city: 'Mumbai', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(3),
    is_breaking: true,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-3',
    title: 'Tamil Nadu Expands Free Morning Breakfast Scheme to Aided Rural Primary Schools',
    title_ta: 'தமிழ்நாட்டில் அரசு உதவி பெறும் கிராமப்புற ஆரம்பப் பள்ளிகளுக்கும் காலை உணவுத் திட்டம் விரிவாக்கம்',
    summary:
      'Over 2.2 lakh additional primary school students across rural districts including Madurai, Dindigul, and Theni will receive freshly prepared nutritious breakfast on school days.',
    summary_ta:
      'மதுரை, திண்டுக்கல், தேனி உள்ளிட்ட கிராமப்புற பள்ளிகளில் படிக்கும் 2.2 லட்சம் மாணவர்கள் கூடுதலாகப் பயன்பெறுவர்.',
    content:
      'State School Education officials reported improved classroom attendance and nutritional metrics following earlier phases of the CM Breakfast Scheme.',
    image_url:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Tamil Nadu DIPR',
    source_url: 'https://www.tn.gov.in/',
    category: { id: 'cat-state', name: 'State', name_ta: 'மாநிலம்', slug: 'state' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(4.5),
    is_breaking: false,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-4',
    title: 'ISRO Completes Key Cryogenic Engine Hot Test for Upcoming Heavy-Lift Launch Mission',
    title_ta: 'இஸ்ரோவின் கனரக ராக்கெட் கிரையோஜெனிக் என்ஜின் சோதனை வெற்றி',
    summary:
      'Propulsion engineers at Mahendragiri verified throttle stability and restart reliability for India’s next-generation commercial and scientific satellite launches.',
    summary_ta:
      'மகேந்திரகிரியில் நடைபெற்ற கிரையோஜெனிக் என்ஜின் சோதனை வெற்றிகரமாக முடிவடைந்துள்ளது.',
    content:
      'The test at the ISRO Propulsion Complex in Tamil Nadu validates thermal endurance over a full mission duration burn.',
    image_url:
      'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=1200&q=80',
    source_name: 'ISRO Official Press Release',
    source_url: 'https://www.isro.gov.in/',
    category: { id: 'cat-science', name: 'Science', name_ta: 'அறிவியல்', slug: 'science' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Tirunelveli', city: 'Tirunelveli', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(6),
    is_breaking: true,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-5',
    title: 'UN Climate Talks Focus on Loss-and-Damage Financing for Coastal and Farming Communities',
    title_ta: 'கடலோர மற்றும் விவசாய சமூகங்களுக்கான பருவநிலை இழப்பீட்டு நிதி குறித்து ஐ.நா. பேச்சுவார்த்தை',
    summary:
      'Negotiators from developing nations urged faster disbursement of adaptation grants to protect smallholder farmers and coastal infrastructure from extreme weather.',
    summary_ta:
      'பருவநிலை மாற்றத்தால் பாதிக்கப்படும் விவசாயிகள் மற்றும் கடலோரப் பகுதிகளுக்கு விரைவான நிதி உதவி வழங்க வலியுறுத்தப்பட்டுள்ளது.',
    content:
      'Delegates reviewed transparent tracking frameworks so adaptation funds reach municipal bodies and agricultural cooperatives directly.',
    image_url:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    source_name: 'UN News / Reuters',
    source_url: 'https://news.un.org/',
    category: { id: 'cat-international', name: 'International', name_ta: 'உலகம்', slug: 'international' },
    location: { country: 'United Kingdom', state: 'England', district: 'Greater London', city: 'London', region: 'Europe' },
    language: 'en',
    published_at: hoursAgo(8),
    is_breaking: false,
    verification_status: 'source_checked',
  },
  {
    id: 'news-6',
    title: 'Vaigai Riverfront Eco-Corridor Adds Solar Lighting and Community Walking Trails in Dindigul–Madurai Belt',
    title_ta: 'வைகை நதிக்கரை சுற்றுச்சூழல் பாதையில் சூரிய சக்தி விளக்குகள் மற்றும் நடைபாதைகள் அமைப்பு',
    summary:
      'District public works and forest officials inaugurated 6 km of restored native riverine greenery and solar pedestrian pathways.',
    summary_ta:
      'வைகை நதிக்கரையில் 6 கி.மீ தூரத்திற்கு சூரிய சக்தி விளக்குகளுடன் கூடிய பசுமை நடைபாதை திறக்கப்பட்டுள்ளது.',
    content:
      'Local citizen groups partnered with municipal teams to clear invasive prosopis shrubs and plant native vetiver grass.',
    image_url:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
    source_name: 'District Public Works Update',
    source_url: 'https://madurai.nic.in/',
    category: { id: 'cat-environment', name: 'Environment', name_ta: 'சுற்றுச்சூழல்', slug: 'environment' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Dindigul', city: 'Dindigul', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(10),
    is_breaking: false,
    verification_status: 'source_checked',
  },
  {
    id: 'news-7',
    title: 'India’s Digital Public Infrastructure Sparks New Cross-Border UPI Remittance Corridors',
    title_ta: 'இந்தியாவின் டிஜிட்டல் கட்டமைப்பு மூலம் சர்வதேச யுபிஐ பணப்பரிமாற்ற வழித்தடங்கள் விரிவாக்கம்',
    summary:
      'NPCI International expanded instant QR and remittance linkages with Southeast Asian and Gulf banking networks, cutting transfer fees for migrant workers.',
    summary_ta:
      'வெளிநாடு வாழ் இந்தியர்கள் எளிதாகப் பணம் அனுப்பும் வகையில் சர்வதேச யுபிஐ இணைப்புகள் விரிவுபடுத்தப்பட்டுள்ளன.',
    content:
      'Lower transaction charges and real-time settlement benefit families in Tamil Nadu, Kerala, and across India who rely on overseas remittances.',
    image_url:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
    source_name: 'PIB / NPCI',
    source_url: 'https://www.npci.org.in/',
    category: { id: 'cat-technology', name: 'Technology', name_ta: 'தொழில்நுட்பம்', slug: 'technology' },
    location: { country: 'Singapore', state: 'Singapore', district: 'Central', city: 'Singapore', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(12),
    is_breaking: false,
    verification_status: 'source_checked',
  },
  {
    id: 'news-8',
    title: 'National Medical Commission Issues Updated Guidelines on Rural Telemedicine & Primary Health Clinics',
    title_ta: 'கிராமப்புற டெலிமெடிசின் மற்றும் ஆரம்ப சுகாதார நிலையங்களுக்கான புதிய வழிகாட்டுதல்கள் வெளியீடு',
    summary:
      'Community health centers will integrate standardized digital prescriptions and specialist tele-consultations to reduce travel time for patients.',
    summary_ta:
      'கிராமப்புற நோயாளிகளின் பயண நேரத்தைக் குறைக்க டிஜிட்டல் மருத்துவ ஆலோசனை முறைகள் மேம்படுத்தப்படுகின்றன.',
    content:
      'District hospitals will maintain dedicated tele-ICU and maternal care triage desks connected with block PHCs.',
    image_url:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Ministry of Health & Family Welfare',
    source_url: 'https://www.mohfw.gov.in/',
    category: { id: 'cat-health', name: 'Health', name_ta: 'சுகாதாரம்', slug: 'health' },
    location: { country: 'India', state: 'Delhi', district: 'New Delhi', city: 'New Delhi', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(15),
    is_breaking: false,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-9',
    title: 'UGC Announces Flexible Credit Framework for Industry Apprenticeships in Undergraduate Degrees',
    title_ta: 'இளங்கலைப் பட்டப்படிப்புகளில் தொழில் பழகுநர் பயிற்சிக்கு யுஜிசி புதிய கிரெடிட் முறை அறிமுகம்',
    summary:
      'Colleges across India can now award up to 20% degree credits for verified internships and skill apprenticeships.',
    summary_ta:
      'அங்கீகரிக்கப்பட்ட தொழில் பயிற்சிகளுக்குப் பட்டப்படிப்பில் 20% வரை மதிப்பெண் வழங்க யுஜிசி அனுமதி அளித்துள்ளது.',
    content:
      'The policy aims to bridge classroom theory with hands-on manufacturing, software, and public-sector experience.',
    image_url:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
    source_name: 'University Grants Commission',
    source_url: 'https://www.ugc.gov.in/',
    category: { id: 'cat-education', name: 'Education', name_ta: 'கல்வி', slug: 'education' },
    location: { country: 'India', state: 'Delhi', district: 'New Delhi', city: 'New Delhi', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(18),
    is_breaking: false,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-10',
    title: 'Indian Chess & Athletics Contingents Open Asian Circuit With Record Youth Podium Finishes',
    title_ta: 'ஆசிய தடகளம் மற்றும் சதுரங்கப் போட்டிகளில் இந்திய இளம் வீரர்கள் சாதனை',
    summary:
      'Young athletes from Tamil Nadu, Haryana, and Maharashtra secured multiple medals in rapid chess and middle-distance track events.',
    summary_ta:
      'தமிழ்நாடு, ஹரியானா உள்ளிட்ட மாநிலங்களைச் சேர்ந்த இளம் வீரர்கள் பதக்கங்களை வென்றுள்ளனர்.',
    content:
      'Sports Authority centers credited district-level grassroots academies for the surge in junior talent.',
    image_url:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Sports Authority of India',
    source_url: 'https://sportsauthorityofindia.nic.in/',
    category: { id: 'cat-sports', name: 'Sports', name_ta: 'விளையாட்டு', slug: 'sports' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(22),
    is_breaking: false,
    verification_status: 'source_checked',
  },
  {
    id: 'news-11',
    title: 'Global Semiconductor Supply Chains Diversify Across Asia-Pacific Manufacturing Hubs',
    title_ta: 'ஆசிய-பசிபிக் பிராந்தியத்தில் செமிகண்டக்டர் உற்பத்தி மையங்கள் விரிவாக்கம்',
    summary:
      'New assembly and testing investments in India, Malaysia, and Japan aim to cushion electronics makers against supply shocks.',
    summary_ta:
      'இந்தியா, மலேசியா மற்றும் ஜப்பானில் புதிய சிப் உற்பத்தி மற்றும் சோதனை மையங்கள் அமைக்கப்படுகின்றன.',
    content:
      'Analysts expect engineering talent demand in embedded systems and VLSI verification to grow steadily over the next five years.',
    image_url:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Global Tech Wire',
    source_url: 'https://www.reuters.com/technology/',
    category: { id: 'cat-business', name: 'Business', name_ta: 'வணிகம்', slug: 'business' },
    location: { country: 'United States', state: 'New York', district: 'New York', city: 'New York', region: 'North America' },
    language: 'en',
    published_at: hoursAgo(26),
    is_breaking: false,
    verification_status: 'source_checked',
  },
  {
    id: 'news-12',
    title: 'Parliamentary Panel Reviews Draft Digital Competition & Consumer Transparency Rules',
    title_ta: 'டிஜிட்டல் போட்டி மற்றும் நுகர்வோர் பாதுகாப்பு வரைவு விதிகள் குறித்து நாடாளுமன்றக் குழு ஆய்வு',
    summary:
      'Lawmakers examined safeguards against dark patterns in e-commerce checkout flows and clearer data-portability rights for small sellers.',
    summary_ta:
      'ஆன்லைன் வணிகத்தில் நுகர்வோரை ஏமாற்றும் நடைமுறைகளைத் தடுக்க புதிய விதிகள் பரிசீலிக்கப்படுகின்றன.',
    content:
      'Public comments from consumer advocacy groups and startups were tabled during the committee session.',
    image_url:
      'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
    source_name: 'Sansad / PIB',
    source_url: 'https://sansad.in/',
    category: { id: 'cat-politics', name: 'Politics', name_ta: 'அரசியல்', slug: 'politics' },
    location: { country: 'India', state: 'Delhi', district: 'New Delhi', city: 'New Delhi', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(30),
    is_breaking: false,
    verification_status: 'officially_verified',
  },
  {
    id: 'news-13',
    title: 'Chennai & Madurai Heritage Film Archives Complete 4K Restoration of Classic Tamil Cinema',
    title_ta: 'சென்னை மற்றும் மதுரை பாரம்பரிய திரைப்பட ஆவணக் காப்பகங்கள் பழமையான தமிழ் படங்களை 4K தரத்தில் மீட்டெடுத்தன',
    summary:
      'Public screenings of restored mid-century social dramas will tour district cultural centers with free student passes.',
    summary_ta:
      'மீட்டெடுக்கப்பட்ட செவ்வியல் தமிழ் திரைப்படங்கள் மாணவர்களுக்கான இலவசக் காட்சிகளுடன் திரையிடப்பட உள்ளன.',
    content:
      'Archivists digitized fragile nitrate and acetate reels to preserve regional literary and musical history.',
    image_url:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    source_name: 'National Film Heritage Mission',
    source_url: 'https://nfai.gov.in/',
    category: { id: 'cat-entertainment', name: 'Entertainment', name_ta: 'பொழுதுபோக்கு', slug: 'entertainment' },
    location: { country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai', region: 'Asia' },
    language: 'en',
    published_at: hoursAgo(34),
    is_breaking: false,
    verification_status: 'source_checked',
  },
];

export const DEV_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'TNPSC Combined Civil Services & Technical Recruitment Portal Updates',
    organization: 'Tamil Nadu Public Service Commission (TNPSC)',
    description:
      'Check active official TNPSC recruitment notifications, syllabus updates, and one-time registration schedules directly on the official TNPSC portal.',
    opportunity_type: 'government_job',
    sector: 'government',
    work_mode: 'onsite',
    experience_level: 'fresher',
    qualification: 'Any Bachelor Degree / 10th / 12th (varies by notification)',
    eligibility: 'Indian citizens meeting age & Tamil language eligibility rules per official notification',
    age_limit: '18 - 32 years (relaxations per TN govt norms)',
    location: 'Tamil Nadu (All Districts)',
    salary_or_stipend: 'Pay Level 10 - Level 22 (Official Scale)',
    application_start: daysFromNow(-10),
    application_deadline: daysFromNow(18),
    official_notification_url: 'https://www.tnpsc.gov.in/',
    application_url: 'https://apply.tnpscexams.in/',
    source_url: 'https://www.tnpsc.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-2',
    title: 'AICTE & Ministry of Education National Apprenticeship Training Scheme (NATS 2.0)',
    organization: 'Board of Apprenticeship Training / Ministry of Education',
    description:
      'One-year paid industry & public-sector apprenticeship program for recent engineering graduates and diploma holders across India.',
    opportunity_type: 'apprenticeship',
    sector: 'government',
    work_mode: 'onsite',
    experience_level: 'fresher',
    qualification: 'B.E. / B.Tech / Diploma / General Degree Graduates',
    eligibility: 'Graduated within the last 3 years; registered on NATS 2.0 portal',
    age_limit: '18 - 28 years',
    location: 'Pan India (Chennai, Madurai, Bengaluru, Pune)',
    salary_or_stipend: '₹8,000 - ₹15,000 / month stipend',
    application_start: daysFromNow(-15),
    application_deadline: daysFromNow(25),
    official_notification_url: 'https://nats.education.gov.in/',
    application_url: 'https://nats.education.gov.in/',
    source_url: 'https://nats.education.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-3',
    title: 'National Scholarship Portal (NSP) — Central & State Merit-cum-Means Scholarships',
    organization: 'Ministry of Electronics & IT / National Scholarship Portal',
    description:
      'Unified portal for pre-matric, post-matric, and higher-education scholarships for school and college students across India.',
    opportunity_type: 'scholarship',
    sector: 'government',
    work_mode: 'remote',
    experience_level: 'student',
    qualification: 'Class 9 to Postgraduate / Professional Degree Students',
    eligibility: 'Check scheme-specific family income and academic merit criteria on NSP',
    age_limit: 'As per scheme guidelines',
    location: 'All India',
    salary_or_stipend: 'Tuition & maintenance allowance per scheme',
    application_start: daysFromNow(-20),
    application_deadline: daysFromNow(12),
    official_notification_url: 'https://scholarships.gov.in/',
    application_url: 'https://scholarships.gov.in/',
    source_url: 'https://scholarships.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-4',
    title: 'ISRO Student Internship & Project Trainee Program (VSSC / LPSC / SAC)',
    organization: 'Indian Space Research Organisation (ISRO)',
    description:
      'Academic internship and final-semester project opportunities for undergraduate and postgraduate science/engineering students at ISRO centers.',
    opportunity_type: 'internship',
    sector: 'government',
    work_mode: 'onsite',
    experience_level: 'student',
    qualification: 'B.E./B.Tech, M.E./M.Tech, M.Sc (Physics/CS/Electronics)',
    eligibility: 'Minimum 60% aggregate / CGPA 6.32; Indian citizens enrolled in recognized universities',
    age_limit: 'Student status required',
    location: 'Thiruvananthapuram / Mahendragiri / Bengaluru',
    salary_or_stipend: 'Academic project placement (check center notice)',
    application_start: daysFromNow(-5),
    application_deadline: daysFromNow(4),
    official_notification_url: 'https://www.isro.gov.in/Careers.html',
    application_url: 'https://www.isro.gov.in/Careers.html',
    source_url: 'https://www.isro.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-5',
    title: 'Zoho Schools of Learning & Associate Software Engineer Careers',
    organization: 'Zoho Corporation',
    description:
      'Direct career track and alternative technology training opportunities in Chennai, Tenkasi, and Madurai rural tech hubs.',
    opportunity_type: 'private_job',
    sector: 'private',
    work_mode: 'hybrid',
    experience_level: 'fresher',
    qualification: '12th Pass (Zoho Schools) or Any Graduate (Engineering/Product roles)',
    eligibility: 'Strong problem-solving skills; portfolio or coding assessment',
    age_limit: 'No upper limit for developer roles',
    location: 'Chennai / Tenkasi / Madurai, Tamil Nadu',
    salary_or_stipend: 'Competitive industry package + stipends during school track',
    application_start: daysFromNow(-30),
    application_deadline: daysFromNow(30),
    official_notification_url: 'https://www.zoho.com/careers/',
    application_url: 'https://www.zoho.com/careers/',
    source_url: 'https://www.zoho.com/careers/',
    verification_status: 'source_checked',
  },
  {
    id: 'opp-6',
    title: 'Smart India Hackathon & Civic Tech Challenge Portal',
    organization: 'AICTE Innovation Cell',
    description:
      'Nationwide problem-solving competition inviting student teams to build software and hardware solutions for public-sector problem statements.',
    opportunity_type: 'hackathon',
    sector: 'academic',
    work_mode: 'hybrid',
    experience_level: 'student',
    qualification: 'Enrolled UG / PG / PhD Students in Indian HEIs',
    eligibility: '6-member interdisciplinary teams with faculty mentor',
    age_limit: 'Enrolled students',
    location: 'Pan India / Nodal Centers',
    salary_or_stipend: '₹1,00,000+ prize pool per problem statement',
    application_start: daysFromNow(-8),
    application_deadline: daysFromNow(21),
    official_notification_url: 'https://www.sih.gov.in/',
    application_url: 'https://www.sih.gov.in/',
    source_url: 'https://www.sih.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-7',
    title: 'Gandhi Fellowship — District Education & Public Systems Leadership',
    organization: 'Piramal Foundation',
    description:
      'Two-year grassroots fellowship working alongside district education officers and government school leaders across India.',
    opportunity_type: 'fellowship',
    sector: 'nonprofit',
    work_mode: 'onsite',
    experience_level: 'fresher',
    qualification: 'Graduate or Postgraduate in any discipline',
    eligibility: 'Age 18-26; commitment to full-time field work',
    age_limit: '18 - 26 years',
    location: 'Multiple States across India',
    salary_or_stipend: '₹14,000 - ₹18,500 / month + accommodation support',
    application_start: daysFromNow(-12),
    application_deadline: daysFromNow(28),
    official_notification_url: 'https://gandhifellowship.org/',
    application_url: 'https://gandhifellowship.org/',
    source_url: 'https://gandhifellowship.org/',
    verification_status: 'source_checked',
  },
  {
    id: 'opp-8',
    title: 'SWAYAM & IIT Madras BS in Data Science Foundation Track',
    organization: 'IIT Madras / Ministry of Education',
    description:
      'Flexible online higher education degree and certificate pathway open to anyone who has completed Class 12, regardless of age or background.',
    opportunity_type: 'higher_education',
    sector: 'academic',
    work_mode: 'remote',
    experience_level: 'student',
    qualification: 'Class 12 / Equivalent',
    eligibility: 'Open to learners, working professionals, and college students',
    age_limit: 'No age limit',
    location: 'Remote / Exam Centers across India',
    salary_or_stipend: 'Fee waivers up to 75% for eligible categories',
    application_start: daysFromNow(-14),
    application_deadline: daysFromNow(16),
    official_notification_url: 'https://study.iitm.ac.in/ds/',
    application_url: 'https://study.iitm.ac.in/ds/',
    source_url: 'https://study.iitm.ac.in/ds/',
    verification_status: 'officially_verified',
  },
  {
    id: 'opp-9',
    title: 'SSC & Railway Recruitment Previous Cycle Archive Notice (Expired Sample)',
    organization: 'Staff Selection Commission (SSC)',
    description:
      'Archived reference notice demonstrating how closed recruitment windows are clearly separated from active applications.',
    opportunity_type: 'government_job',
    sector: 'government',
    work_mode: 'onsite',
    experience_level: 'fresher',
    qualification: 'Graduate / 12th Pass',
    eligibility: 'Closed cycle — view official portal for upcoming calendar.',
    age_limit: '18 - 30 years',
    location: 'All India',
    salary_or_stipend: 'Central Pay Matrix Level 4-7',
    application_start: daysFromNow(-60),
    application_deadline: daysFromNow(-5),
    official_notification_url: 'https://ssc.gov.in/',
    application_url: 'https://ssc.gov.in/',
    source_url: 'https://ssc.gov.in/',
    verification_status: 'expired',
  },
];

export const DEV_CURRENT_AFFAIRS = [
  {
    id: 'ca-1',
    headline: 'Reserve Bank of India Monetary Policy Committee & Inflation Targeting Framework',
    headline_ta: 'இந்திய ரிசர்வ் வங்கியின் நிதிக் கொள்கைக் குழு மற்றும் பணவீக்க இலக்கு கட்டமைப்பு',
    exam_category: ['UPSC', 'TNPSC', 'Banking', 'SSC'],
    subject: 'Economy',
    simplified_explanation:
      'The RBI Monetary Policy Committee (MPC) decides the repo rate—the interest rate at which the central bank lends short-term money to commercial banks. Keeping it steady balances price stability (CPI inflation target of 4% +/- 2%) with economic growth.',
    simplified_explanation_ta:
      'ரிசர்வ் வங்கியின் நிதிக் கொள்கைக் குழு ரெப்போ வட்டி விகிதத்தை நிர்ணயிக்கிறது. இது பணவீக்கத்தைக் கட்டுப்படுத்தவும் பொருளாதார வளர்ச்சியை ஊக்குவிக்கவும் உதவுகிறது.',
    important_facts: [
      'MPC consists of 6 members: 3 from RBI (including Governor as ex-officio Chairperson) and 3 nominated by Central Government.',
      'Statutory basis: Section 45ZB of the RBI Act, 1934 (amended via Finance Act, 2016).',
      'Flexible Inflation Targeting (FIT) target in India is 4% CPI inflation with a +/- 2% tolerance band.',
    ],
    why_it_matters:
      'Directly governs home/education loan EMIs, fixed deposit interest rates, MSME credit flow, and rupee liquidity.',
    exam_relevance: 'UPSC Prelims (Indian Economy), TNPSC Group I/II, IBPS PO/Clerk Monetary Policy',
    source_url: 'https://www.rbi.org.in/',
    published_date: daysFromNow(0),
  },
  {
    id: 'ca-2',
    headline: 'ISRO Mahendragiri Cryogenic Propulsion Milestone for Heavy-Lift Launchers',
    headline_ta: 'மகேந்திரகிரி இஸ்ரோ மையத்தில் கிரையோஜெனிக் என்ஜின் சோதனை சாதனை',
    exam_category: ['UPSC', 'TNPSC', 'SSC', 'Railway'],
    subject: 'Science & Technology',
    simplified_explanation:
      'Cryogenic engines use liquid oxygen and liquid hydrogen stored at extremely low temperatures, giving rockets higher payload efficiency for heavy communication and deep-space satellites.',
    simplified_explanation_ta:
      'கிரையோஜெனிக் என்ஜின்கள் மிகக் குறைந்த வெப்பநிலையில் உள்ள திரவ ஆக்ஸிஜன் மற்றும் திரவ ஹைட்ரஜனை எரிபொருளாகப் பயன்படுத்தி அதிக எடையுள்ள செயற்கைக்கோள்களை விண்ணில் செலுத்துகின்றன.',
    important_facts: [
      'ISRO Propulsion Complex (IPRC) is located at Mahendragiri in Tirunelveli district, Tamil Nadu.',
      'Cryogenic fuels: Liquid Oxygen (LOX at -183°C) and Liquid Hydrogen (LH2 at -253°C).',
      'CE-20 is the indigenous cryogenic engine powering LVM3 upper stage.',
    ],
    why_it_matters:
      'Strengthens India’s self-reliance in heavy-lift commercial launches and Gaganyaan human spaceflight readiness.',
    exam_relevance: 'TNPSC Science & Space Tech, UPSC GS Paper III, RRB NTPC General Awareness',
    source_url: 'https://www.isro.gov.in/',
    published_date: daysFromNow(0),
  },
  {
    id: 'ca-3',
    headline: 'Tamil Nadu Chief Minister’s Breakfast Scheme Expansion to Aided Rural Schools',
    headline_ta: 'அரசு உதவி பெறும் ஊரகப் பள்ளிகளுக்கு தமிழ்நாடு முதலமைச்சரின் காலை உணவுத் திட்டம் விரிவாக்கம்',
    exam_category: ['TNPSC', 'State Govt'],
    subject: 'Government Schemes',
    simplified_explanation:
      'Launched in Madurai in September 2022 for Class 1–5 government school children, the breakfast scheme now covers aided rural primary schools to combat morning hunger and boost enrollment.',
    simplified_explanation_ta:
      '2022 செப்டம்பரில் மதுரையில் தொடங்கப்பட்ட காலை உணவுத் திட்டம், இப்போது ஊரக அரசு உதவி பெறும் ஆரம்பப் பள்ளிகளுக்கும் விரிவுபடுத்தப்பட்டுள்ளது.',
    important_facts: [
      'First launched on 15 September 2022 in Madurai (birth anniversary of C.N. Annadurai).',
      'Targets students in Classes 1 to 5 to eliminate classroom hunger and improve nutrition.',
      'Implemented jointly with local bodies and women self-help groups.',
    ],
    why_it_matters:
      'Demonstrates measurable gains in primary school attendance, nutritional equity, and women SHG livelihood.',
    exam_relevance: 'TNPSC Group I/II/IV Unit 9 (Development Administration in Tamil Nadu)',
    source_url: 'https://www.tn.gov.in/',
    published_date: daysFromNow(-1),
  },
  {
    id: 'ca-4',
    headline: 'Loss and Damage Climate Fund & Adaptation Finance Architecture',
    headline_ta: 'பருவநிலை இழப்பு மற்றும் சேத நிதியம் (Loss and Damage Fund)',
    exam_category: ['UPSC', 'TNPSC', 'SSC'],
    subject: 'Environment',
    simplified_explanation:
      'The Loss and Damage Fund helps climate-vulnerable developing countries recover from irreversible impacts like floods, cyclones, and sea-level rise.',
    simplified_explanation_ta:
      'வெள்ளம், புயல் மற்றும் கடல் மட்ட உயர்வு போன்ற பருவநிலை பேரிடர்களால் பாதிக்கப்படும் வளரும் நாடுகளுக்கு உதவ இழப்பு மற்றும் சேத நிதியம் உருவாக்கப்பட்டுள்ளது.',
    important_facts: [
      'Operationalized at COP28 with the World Bank serving as interim host trustee for 4 years.',
      'Distinct from mitigation finance (cutting emissions) and adaptation finance (building resilience).',
      'Board headquarters selected in Manila, Philippines.',
    ],
    why_it_matters:
      'Key international climate justice mechanism protecting coastal cities and agrarian livelihoods.',
    exam_relevance: 'UPSC Prelims & Mains GS-III (Environment), Current International Summits',
    source_url: 'https://unfccc.int/',
    published_date: daysFromNow(-2),
  },
];

export const DEV_QUIZ_QUESTIONS = [
  {
    id: 'q-1',
    current_affairs_id: 'ca-1',
    question: 'Under Section 45ZB of the RBI Act, 1934, how many members constitute India’s Monetary Policy Committee (MPC)?',
    option_a: '4 members (2 RBI, 2 Government)',
    option_b: '6 members (3 RBI, 3 Central Government nominees)',
    option_c: '5 members (all appointed by RBI Governor)',
    option_d: '8 members (including State Finance Secretaries)',
    correct_option: 'B',
    explanation:
      'The MPC has 6 members: 3 officials from the RBI (including the Governor as Chairperson with a casting vote) and 3 external members appointed by the Central Government.',
  },
  {
    id: 'q-2',
    current_affairs_id: 'ca-2',
    question: 'Where is the ISRO Propulsion Complex (IPRC), which conducts cryogenic and liquid stage engine hot tests, located?',
    option_a: 'Sriharikota, Andhra Pradesh',
    option_b: 'Mahendragiri, Tamil Nadu',
    option_c: 'Hassan, Karnataka',
    option_d: 'Balasore, Odisha',
    correct_option: 'B',
    explanation:
      'IPRC is located at Mahendragiri in Tirunelveli district, Tamil Nadu, and handles testing and assembly of liquid and cryogenic propulsion stages.',
  },
  {
    id: 'q-3',
    current_affairs_id: 'ca-3',
    question: 'In which Tamil Nadu city was the Chief Minister’s Breakfast Scheme originally inaugurated in September 2022?',
    option_a: 'Coimbatore',
    option_b: 'Tiruchirappalli',
    option_c: 'Madurai',
    option_d: 'Salem',
    correct_option: 'C',
    explanation:
      'The Tamil Nadu Chief Minister’s Breakfast Scheme was first launched in Madurai on September 15, 2022.',
  },
  {
    id: 'q-4',
    current_affairs_id: 'ca-4',
    question: 'Which international institution was designated as the interim host for the UNFCCC Loss and Damage Fund?',
    option_a: 'International Monetary Fund (IMF)',
    option_b: 'World Bank',
    option_c: 'Asian Development Bank (ADB)',
    option_d: 'World Trade Organization (WTO)',
    correct_option: 'B',
    explanation:
      'At COP28, parties agreed that the World Bank would serve as the interim host and trustee of the Loss and Damage Fund for an initial four-year period.',
  },
];

export const DEV_EVENTS = [
  {
    id: 'evt-1',
    title: 'Madurai Civic Tech & Open Data Meetup',
    description:
      'Community developers, students, and urban planners gather to discuss open civic transit maps, rainwater tracking, and local Tamil digital tools.',
    event_type: 'tech_meetup',
    venue: 'TCE Innovation Hub, Thiruparankundram',
    location: 'Madurai, Tamil Nadu',
    organizer: 'Madurai Open Source Collective',
    start_date: new Date(now + 4 * 86400 * 1000).toISOString(),
    end_date: new Date(now + 4 * 86400 * 1000 + 3 * 3600 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    registration_url: 'https://www.meetup.com/',
    source_url: 'https://www.meetup.com/',
    verification_status: 'source_checked',
  },
  {
    id: 'evt-2',
    title: 'Tamil Nadu State Science & Innovation Exhibition for School & College Teams',
    description:
      'Public exhibition showcasing renewable energy prototypes, agricultural robotics, and low-cost water testing kits built by students.',
    event_type: 'exhibition',
    venue: 'Anna Centenary Library Auditorium, Kotturpuram',
    location: 'Chennai, Tamil Nadu',
    organizer: 'Tamil Nadu State Council for Science & Technology',
    start_date: new Date(now + 7 * 86400 * 1000).toISOString(),
    end_date: new Date(now + 9 * 86400 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
    registration_url: 'https://www.tanscst.tn.gov.in/',
    source_url: 'https://www.tanscst.tn.gov.in/',
    verification_status: 'officially_verified',
  },
  {
    id: 'evt-3',
    title: 'Free UPSC & TNPSC Current Affairs Strategy Workshop',
    description:
      'Open orientation session covering newspaper note-making, Economic Survey reading, and Tamil Nadu administration syllabus strategy.',
    event_type: 'workshop',
    venue: 'District Central Library Seminar Hall',
    location: 'Madurai, Tamil Nadu',
    organizer: 'Public Library Aspirants Forum',
    start_date: new Date(now + 10 * 86400 * 1000).toISOString(),
    end_date: new Date(now + 10 * 86400 * 1000 + 4 * 3600 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
    registration_url: 'https://tamilnadulibraries.tn.gov.in/',
    source_url: 'https://tamilnadulibraries.tn.gov.in/',
    verification_status: 'source_checked',
  },
  {
    id: 'evt-4',
    title: 'South India Book Fair & Tamil Literary Festival',
    description:
      'Ten-day cultural festival featuring independent publishers, author dialogues, heritage walks, and children’s storytelling workshops.',
    event_type: 'cultural_event',
    venue: 'Tamukkam Grounds',
    location: 'Madurai, Tamil Nadu',
    organizer: 'BAPASI & District Cultural Wing',
    start_date: new Date(now + 14 * 86400 * 1000).toISOString(),
    end_date: new Date(now + 24 * 86400 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
    registration_url: 'https://www.bapasi.com/',
    source_url: 'https://www.bapasi.com/',
    verification_status: 'officially_verified',
  },
];
