/**
 * Field-guide Q&A for the Ask tab — curated, written answers to the
 * questions farmers actually ask. This replaces the old simulated chat:
 * no fake typing, no fake voice recording, just real answers that work
 * offline. Answers deliberately avoid naming chemical doses — the packet
 * label and the SAAO own that.
 */
export interface FaqEntry {
  id: string;
  icon: string;
  q: { en: string; bn: string };
  a: { en: string; bn: string };
}

export const FAQ: FaqEntry[] = [
  {
    id: 'yellow-tomato',
    icon: 'leaf',
    q: {
      en: 'Why are my tomato leaves turning yellow?',
      bn: 'আমার টমেটোর পাতা হলুদ হচ্ছে কেন?',
    },
    a: {
      en: 'Work through it in order: (1) Yellow older leaves at the bottom with brown ringed spots = early blight. (2) Whole plant pale and stunted = often nitrogen shortage or waterlogged roots. (3) Yellow with curling and sticky leaves = check the undersides for whitefly/aphids spreading virus. (4) Sudden wilting despite wet soil = bacterial wilt — pull one plant and cut the stem; milky strands in water confirm it. Scan a leaf photo in this app, and if the plant is wilting fast, call 16123.',
      bn: 'ক্রমে যাচাই করুন: (১) নিচের পুরনো পাতা হলুদ ও বাদামি বলয়দাগ = আর্লি ব্লাইট। (২) পুরো গাছ ফ্যাকাশে ও খর্ব = প্রায়ই নাইট্রোজেনের ঘাটতি বা শিকড়ে পানি জমা। (৩) হলুদ, কুঁকড়ানো ও আঠালো পাতা = পাতার নিচে সাদা মাছি/জাবপোকা দেখুন, ভাইরাস ছড়ায়। (৪) ভেজা মাটিতেও হঠাৎ ঢলে পড়া = ব্যাকটেরিয়াজনিত ঢলে পড়া রোগ — একটি গাছ তুলে কাণ্ড কেটে পানিতে রাখুন, দুধের মতো সুতো বের হলে নিশ্চিত। এই অ্যাপে পাতার ছবি স্ক্যান করুন, আর গাছ দ্রুত ঢলতে থাকলে ১৬১২৩-এ কল করুন।',
    },
  },
  {
    id: 'spray-before-rain',
    icon: 'weather-rainy',
    q: {
      en: 'Is it safe to spray fungicide before rain?',
      bn: 'বৃষ্টির আগে ছত্রাকনাশক স্প্রে করা কি ঠিক?',
    },
    a: {
      en: 'Usually no. Most contact fungicides need several dry hours to stick; rain within about 6 hours washes them off — wasted money and chemical in your soil and water. Check the Spray Window tool in this app: it uses your local weather to say spray / careful / do not spray today. If disease pressure is severe and rain is coming, a systemic product behaves differently — follow its packet label, not general advice.',
      bn: 'সাধারণত না। বেশিরভাগ কন্টাক্ট ছত্রাকনাশকের পাতায় লেগে থাকতে কয়েক ঘণ্টা শুকনো আবহাওয়া লাগে; প্রায় ৬ ঘণ্টার মধ্যে বৃষ্টি হলে ধুয়ে যায় — টাকা নষ্ট, আর রাসায়নিক মাটি-পানিতে মেশে। এই অ্যাপের স্প্রে উইন্ডো টুলটি দেখুন: আপনার এলাকার আবহাওয়া দেখে বলে দেবে আজ স্প্রে করা যাবে, সাবধানে, নাকি যাবে না। রোগের চাপ খুব বেশি হলে সিস্টেমিক পণ্যের আচরণ আলাদা — প্যাকেটের লেবেলই অনুসরণ করুন।',
    },
  },
  {
    id: 'copper-timing',
    icon: 'flask-outline',
    q: {
      en: 'What is the best time to apply copper fungicide?',
      bn: 'কপার ছত্রাকনাশক প্রয়োগের সেরা সময় কখন?',
    },
    a: {
      en: 'Early morning or late afternoon, on dry leaves, with no rain expected for at least 6 hours and low wind. Never spray in midday heat — copper can scorch leaves, especially on tender crops. Copper is a protectant: it works on the surface before infection, it does not cure tissue that is already diseased. Dose strictly from the packet label.',
      bn: 'ভোরে বা বিকেলের শেষভাগে, শুকনো পাতায়, অন্তত ৬ ঘণ্টা বৃষ্টির সম্ভাবনা না থাকলে ও বাতাস কম থাকলে। দুপুরের প্রচণ্ড গরমে কখনো নয় — কপার পাতা ঝলসে দিতে পারে, বিশেষ করে নরম ফসলে। কপার একটি সুরক্ষামূলক ওষুধ: সংক্রমণের আগে পৃষ্ঠে কাজ করে, আক্রান্ত অংশ সারায় না। ডোজ কঠোরভাবে প্যাকেটের লেবেল থেকে নিন।',
    },
  },
  {
    id: 'early-blight-spread',
    icon: 'clock-outline',
    q: {
      en: 'How fast does early blight spread?',
      bn: 'আর্লি ব্লাইট কত দ্রুত ছড়ায়?',
    },
    a: {
      en: 'In warm (24–29°C), wet weather it can move from a few lower leaves to most of the plant in 1–2 weeks. Spores travel by rain splash and wind, and survive in crop debris and soil. Slow it down: remove badly spotted lower leaves (bag them, do not compost), mulch so soil does not splash up, water at the base, and space plants for airflow.',
      bn: 'উষ্ণ (২৪–২৯°সে) ও ভেজা আবহাওয়ায় ১–২ সপ্তাহে নিচের কয়েকটি পাতা থেকে প্রায় পুরো গাছে ছড়াতে পারে। স্পোর বৃষ্টির ছিটা ও বাতাসে ছড়ায় এবং ফসলের অবশিষ্টাংশ ও মাটিতে বেঁচে থাকে। ধীর করতে: বেশি দাগযুক্ত নিচের পাতা তুলে ব্যাগে ভরে ফেলুন (কম্পোস্ট নয়), মাটির ছিটা ঠেকাতে মালচ দিন, গোড়ায় পানি দিন, বাতাস চলাচলের জন্য দূরত্ব রাখুন।',
    },
  },
  {
    id: 'mixing-products',
    icon: 'beaker-outline',
    q: {
      en: 'Can I mix fungicide with fertiliser in one spray?',
      bn: 'ছত্রাকনাশকের সঙ্গে সার মিশিয়ে স্প্রে করা যাবে?',
    },
    a: {
      en: 'Generally not recommended. Mixing can reduce how well both work, and some combinations scorch leaves. If both labels explicitly allow tank mixing, do a small jar test first and spray a few plants, then wait a day. When in doubt, apply them separately a few days apart — and never mix products just to save a trip.',
      bn: 'সাধারণত সুপারিশ করা হয় না। মেশালে দুটোরই কার্যকারিতা কমতে পারে, কিছু মিশ্রণে পাতা ঝলসে যায়। দুটি লেবেলেই ট্যাংক-মিশ্রণের অনুমতি থাকলে আগে ছোট জারে পরীক্ষা করে কয়েকটি গাছে স্প্রে করে একদিন অপেক্ষা করুন। সন্দেহ হলে কয়েক দিনের ব্যবধানে আলাদা করে দিন — শুধু একবার যাওয়া বাঁচাতে কখনো মেশাবেন না।',
    },
  },
  {
    id: 'app-unsure',
    icon: 'help-circle-outline',
    q: {
      en: 'The app said "unsure" for my leaf. What now?',
      bn: 'অ্যাপ আমার পাতার জন্য "নিশ্চিত নয়" বলল। এখন কী করব?',
    },
    a: {
      en: '"Unsure" is the app being honest: the photo did not match any known disease confidently. Retake in daylight, one leaf filling the frame, no blur, and pick the crop first — that alone fixes most cases. If it still says unsure, the problem may be a pest, nutrient issue, or a disease outside the model\'s 177 classes. That is a case for a human: call 16123 or take a sample to your upazila agriculture office.',
      bn: '"নিশ্চিত নয়" মানে অ্যাপ সৎ থাকছে: ছবিটি কোনো পরিচিত রোগের সঙ্গে আত্মবিশ্বাসের সঙ্গে মেলেনি। দিনের আলোতে আবার ছবি তুলুন — একটি পাতা যেন পুরো ফ্রেম জুড়ে থাকে, ঝাপসা নয় — আর আগে ফসল বেছে নিন; এতেই বেশিরভাগ ক্ষেত্র ঠিক হয়। তবুও নিশ্চিত না হলে সমস্যাটি পোকা, পুষ্টির ঘাটতি, বা মডেলের ১৭৭ ক্লাসের বাইরের রোগ হতে পারে। সেটি মানুষের কাজ: ১৬১২৩-এ কল করুন বা নমুনা নিয়ে উপজেলা কৃষি অফিসে যান।',
    },
  },
  {
    id: 'scout-frequency',
    icon: 'eye-outline',
    q: {
      en: 'How often should I check my field for disease?',
      bn: 'রোগের জন্য কত ঘন ঘন জমি পরীক্ষা করা উচিত?',
    },
    a: {
      en: 'Walk the field at least twice a week in the risky season, in a W pattern so you see the middle as well as the edges. Check leaf undersides, not just tops. After heavy rain or foggy nights, check again within 2–3 days — that is when blight-type diseases appear. Catching a disease on 5 plants is cheap; on 500 it is not.',
      bn: 'ঝুঁকির মৌসুমে সপ্তাহে অন্তত দুইবার W আকারে জমি হাঁটুন, যাতে কিনারার পাশাপাশি মাঝখানও দেখা হয়। পাতার শুধু উপর নয়, নিচের দিকও দেখুন। ভারী বৃষ্টি বা কুয়াশার রাতের পর ২–৩ দিনের মধ্যে আবার দেখুন — ব্লাইট-জাতীয় রোগ তখনই আসে। ৫টি গাছে রোগ ধরা সস্তা; ৫০০টিতে নয়।',
    },
  },
  {
    id: 'fertiliser-or-disease',
    icon: 'sprout',
    q: {
      en: 'How do I tell nutrient deficiency from disease?',
      bn: 'পুষ্টির ঘাটতি আর রোগের পার্থক্য বুঝব কীভাবে?',
    },
    a: {
      en: 'Pattern is the clue. Deficiency usually appears evenly across many plants and follows leaf age (older leaves first for nitrogen, edges for potassium) without distinct spots. Disease starts in patches, makes defined spots, mould or lesions, and spreads plant to plant over days. If the whole field changed uniformly after fertiliser or weather, think nutrition/water first; if it started in one corner and is marching, think disease.',
      bn: 'ধরণই সূত্র। ঘাটতি সাধারণত অনেক গাছে সমানভাবে দেখা দেয় এবং পাতার বয়স অনুসরণ করে (নাইট্রোজেনে পুরনো পাতা আগে, পটাশে কিনারা) — আলাদা দাগ থাকে না। রোগ শুরু হয় কোনো এক জায়গায়, নির্দিষ্ট দাগ, ছত্রাক বা ক্ষত তৈরি করে, দিনে দিনে গাছ থেকে গাছে ছড়ায়। সার বা আবহাওয়ার পর পুরো জমি একসঙ্গে বদলালে আগে পুষ্টি/পানির কথা ভাবুন; এক কোণ থেকে শুরু হয়ে এগোতে থাকলে রোগের কথা ভাবুন।',
    },
  },
];
