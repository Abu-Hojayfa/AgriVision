import type { RiskLevel } from '../types';

/**
 * Seasonal disease watch for Bangladesh — standard crop-calendar risk
 * windows, NOT live outbreak reports. Each entry lists the months when
 * the disease normally becomes a risk, what to look for, and a risk level
 * for that window. The screen splits entries into "this season" (current
 * month inside the window) and "watch all year" (the rest), so what the
 * farmer sees is computed from the real calendar — no fabricated alerts.
 */
export interface SeasonalRisk {
  id: string;
  crop: { en: string; bn: string };
  disease: { en: string; bn: string };
  months: number[]; // 1-12
  risk: RiskLevel;
  watch: { en: string; bn: string };
}

export const SEASONAL_RISKS: SeasonalRisk[] = [
  {
    id: 'potato-late-blight',
    crop: { en: 'Potato', bn: 'আলু' },
    disease: { en: 'Late blight', bn: 'লেট ব্লাইট (নাবি ধসা)' },
    months: [11, 12, 1, 2],
    risk: 'high',
    watch: {
      en: 'Cool nights with fog or dew are the danger sign. Check leaf undersides for white mildew and dark, water-soaked patches — it can destroy a field in days.',
      bn: 'কুয়াশা বা শিশিরসহ ঠান্ডা রাতই বিপদের লক্ষণ। পাতার নিচে সাদা ছত্রাক ও গাঢ় পানিসিক্ত দাগ দেখুন — কয়েক দিনে পুরো জমি নষ্ট হতে পারে।',
    },
  },
  {
    id: 'rice-blast-boro',
    crop: { en: 'Rice (Boro)', bn: 'ধান (বোরো)' },
    disease: { en: 'Blast', bn: 'ব্লাস্ট' },
    months: [2, 3, 4],
    risk: 'high',
    watch: {
      en: 'Risk peaks at heading when nights are cool. Look for spindle-shaped spots on leaves and dark lesions at the neck of the panicle.',
      bn: 'রাত ঠান্ডা থাকলে শীষ বের হওয়ার সময় ঝুঁকি সবচেয়ে বেশি। পাতায় তাকের আকারের দাগ ও শীষের গলায় গাঢ় ক্ষত দেখুন।',
    },
  },
  {
    id: 'rice-blb',
    crop: { en: 'Rice', bn: 'ধান' },
    disease: { en: 'Bacterial leaf blight', bn: 'ব্যাকটেরিয়াজনিত পাতা ঝলসানো' },
    months: [6, 7, 8, 9, 10],
    risk: 'medium',
    watch: {
      en: 'Spreads with monsoon rain and flood water. Leaves yellow and dry from the tip and edges in a wavy pattern.',
      bn: 'বর্ষার বৃষ্টি ও বন্যার পানিতে ছড়ায়। পাতার আগা ও কিনারা থেকে ঢেউয়ের মতো হলুদ হয়ে শুকিয়ে যায়।',
    },
  },
  {
    id: 'rice-sheath-blight',
    crop: { en: 'Rice', bn: 'ধান' },
    disease: { en: 'Sheath blight', bn: 'খোল ঝলসানো' },
    months: [7, 8, 9],
    risk: 'medium',
    watch: {
      en: 'Starts at the water line in dense, humid fields — oval grey-green patches on the leaf sheath that climb upward.',
      bn: 'ঘন ও আর্দ্র জমিতে পানির রেখা থেকে শুরু হয় — পাতার খোলে ডিম্বাকার ধূসর-সবুজ দাগ উপরে উঠতে থাকে।',
    },
  },
  {
    id: 'tomato-early-blight',
    crop: { en: 'Tomato', bn: 'টমেটো' },
    disease: { en: 'Early blight', bn: 'আর্লি ব্লাইট (আগাম ধসা)' },
    months: [10, 11, 12, 1, 2, 3],
    risk: 'medium',
    watch: {
      en: 'Older leaves first: brown spots with rings like a target, yellowing around them. Remove badly affected lower leaves.',
      bn: 'আগে পুরনো পাতায়: লক্ষ্যের মতো বলয়সহ বাদামি দাগ, চারপাশ হলুদ। বেশি আক্রান্ত নিচের পাতা সরিয়ে ফেলুন।',
    },
  },
  {
    id: 'wheat-rust',
    crop: { en: 'Wheat', bn: 'গম' },
    disease: { en: 'Leaf rust', bn: 'পাতার মরিচা' },
    months: [1, 2, 3],
    risk: 'medium',
    watch: {
      en: 'Orange-brown powdery pustules on leaves that rub off on your fingers. Spreads fast in cool, moist weather.',
      bn: 'পাতায় কমলা-বাদামি গুঁড়োর মতো ফুসকুড়ি, আঙুলে লাগে। ঠান্ডা ও আর্দ্র আবহাওয়ায় দ্রুত ছড়ায়।',
    },
  },
  {
    id: 'mango-anthracnose',
    crop: { en: 'Mango', bn: 'আম' },
    disease: { en: 'Anthracnose', bn: 'অ্যানথ্রাকনোজ' },
    months: [3, 4, 5],
    risk: 'medium',
    watch: {
      en: 'Black spots on flowers, young fruit and leaves during flowering and fruit set, worse after rain. Infected fruit rots after harvest.',
      bn: 'ফুল আসা ও ফল ধরার সময় ফুল, কচি ফল ও পাতায় কালো দাগ; বৃষ্টির পর বাড়ে। আক্রান্ত ফল তোলার পর পচে যায়।',
    },
  },
  {
    id: 'banana-sigatoka',
    crop: { en: 'Banana', bn: 'কলা' },
    disease: { en: 'Sigatoka leaf spot', bn: 'সিগাটোকা পাতার দাগ' },
    months: [6, 7, 8, 9],
    risk: 'medium',
    watch: {
      en: 'Dark streaks parallel to the leaf veins in wet months, turning into dry grey patches. Remove heavily spotted old leaves.',
      bn: 'বর্ষায় পাতার শিরার সমান্তরালে গাঢ় রেখা, পরে শুকনো ধূসর দাগ। বেশি দাগযুক্ত পুরনো পাতা কেটে ফেলুন।',
    },
  },
  {
    id: 'chilli-anthracnose',
    crop: { en: 'Chilli', bn: 'মরিচ' },
    disease: { en: 'Anthracnose & die-back', bn: 'অ্যানথ্রাকনোজ ও আগা মরা' },
    months: [3, 4, 5, 6],
    risk: 'medium',
    watch: {
      en: 'Sunken dark spots with rings on ripe fruit; twig tips dry back from the top. Pick and destroy infected fruit — do not compost it.',
      bn: 'পাকা ফলে বলয়সহ গভীর গাঢ় দাগ; ডগা উপর থেকে শুকিয়ে আসে। আক্রান্ত ফল তুলে ধ্বংস করুন — কম্পোস্টে দেবেন না।',
    },
  },
  {
    id: 'cucurbit-downy-mildew',
    crop: { en: 'Cucumber & gourds', bn: 'শসা ও লাউ-জাতীয়' },
    disease: { en: 'Downy mildew', bn: 'ডাউনি মিলডিউ' },
    months: [6, 7, 8],
    risk: 'medium',
    watch: {
      en: 'Yellow angular patches bounded by leaf veins on top, grey-purple fuzz underneath in the morning. Spreads quickly in rain.',
      bn: 'পাতার উপরে শিরায় সীমাবদ্ধ হলুদ কোণাকার দাগ, সকালে নিচে ধূসর-বেগুনি আস্তরণ। বৃষ্টিতে দ্রুত ছড়ায়।',
    },
  },
  {
    id: 'brinjal-phomopsis',
    crop: { en: 'Brinjal (eggplant)', bn: 'বেগুন' },
    disease: { en: 'Phomopsis blight & fruit rot', bn: 'ফমোপসিস ব্লাইট ও ফল পচা' },
    months: [6, 7, 8],
    risk: 'low',
    watch: {
      en: 'Round grey-brown spots with tiny black dots on leaves; fruit develops pale sunken patches that rot. Use clean seed and rotate crops.',
      bn: 'পাতায় ছোট কালো বিন্দুসহ গোল ধূসর-বাদামি দাগ; ফলে ফ্যাকাশে গভীর দাগ ধরে পচে যায়। পরিষ্কার বীজ ব্যবহার ও ফসল আবর্তন করুন।',
    },
  },
  {
    id: 'crucifer-alternaria',
    crop: { en: 'Cabbage & cauliflower', bn: 'বাঁধাকপি ও ফুলকপি' },
    disease: { en: 'Alternaria leaf spot', bn: 'অল্টারনারিয়া পাতার দাগ' },
    months: [11, 12, 1],
    risk: 'low',
    watch: {
      en: 'Dark spots with concentric rings on older leaves in the cool season. Space plants for airflow and avoid wetting leaves late in the day.',
      bn: 'শীতকালে পুরনো পাতায় বলয়সহ গাঢ় দাগ। বাতাস চলাচলের জন্য দূরত্ব রাখুন এবং দিনের শেষে পাতা ভেজানো এড়িয়ে চলুন।',
    },
  },
];
