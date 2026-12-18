// Generates one self-contained page per restaurant into public/demos/<slug>/index.html
// Run: node demos/gen.mjs        (writes into ./public)
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public");

const img = (id, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&dpr=1`;
const heroImg = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1000&h=1400&fit=crop&dpr=1`;
const ar = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

// ---------------------------------------------------------------- menus
const CATS = {
  grills: { name: "مشويات", items: [
    ["كفتة مشوية", "نصف كيلو لحمة بلدي مفرومة طازة مع بقدونس وبصل", 220, "الأكثر طلبًا"],
    ["كباب لحم بلدي", "قطع لحم متبلة على الفحم مع عيش بلدي", 260, ""],
    ["شيش طاووق", "صدور فراخ بالزبادي والليمون، نصف كيلو", 190, ""],
    ["فرخة مشوية كاملة", "متبلة ١٢ ساعة ومشوية على نار هادية", 230, ""],
    ["ريش ضاني", "ريش صغيرة مع أرز أو عيش", 320, ""],
    ["حمام مشوي", "محشي فريك ومشوي على الفحم", 180, ""]] },
  sandwiches: { name: "ساندوتشات", items: [
    ["شاورما دجاج", "دجاج متبل مع ثومية وبطاطس", 55, "الأكثر طلبًا"],
    ["شاورما لحمة", "لحمة شاورما مع طحينة وبصل", 65, ""],
    ["ساندوتش كفتة", "كفتة مشوية مع طحينة وطماطم", 60, ""],
    ["ساندوتش شيش", "شيش طاووق مع ثومية وخس", 65, ""],
    ["ساندوتش فراخ مشوية", "فراخ مشوية مقطعة مع ثومية", 50, ""]] },
  sides: { name: "مقبلات", items: [
    ["بطاطس محمرة", "بطاطس طازة مقرمشة", 30, ""],
    ["بطاطس بالجبنة", "بطاطس مع جبنة موزاريلا سايحة", 40, ""],
    ["سمبوسك جبنة", "٤ قطع محمرة", 35, ""],
    ["كبيبة", "٣ قطع كبيبة محمرة", 45, ""],
    ["طحينة وسلطة بلدي", "طحينة بلدي مع سلطة خضرا", 25, ""]] },
  oriental: { name: "أطباق شرقية", items: [
    ["فطير مشلتت", "بالحواوشي أو باللحمة المفرومة", 180, "الأكثر طلبًا"],
    ["فتة لحمة", "فتة بالخل والثوم مع لحم بلدي", 160, ""],
    ["كشري", "طبق كشري بالصوص والدقة", 60, ""],
    ["ملوخية بالفراخ", "مع أرز أبيض وعيش", 110, ""],
    ["محشي مشكل", "محشي كرنب وورق عنب", 120, ""]] },
  seafood: { name: "أسماك وسيفود", items: [
    ["سمك مشوي", "سمك اليوم على الفحم مع أرز", 350, "الأكثر طلبًا"],
    ["جمبري مشوي", "جمبري بالليمون والزيت", 320, ""],
    ["كاليماري مقلي", "مع صوص طرطار", 240, ""],
    ["أرز صيادية", "أرز بالبصل والبهارات", 180, ""],
    ["طبق سيفود مشكل", "سمك وجمبري وكاليماري", 480, ""]] },
  burgers: { name: "برجر", items: [
    ["كلاسيك برجر", "لحمة ١٥٠ جرام مع جبنة وصوص", 120, "الأكثر طلبًا"],
    ["دبل تشيز برجر", "دبل لحمة ودبل جبنة", 165, ""],
    ["تشيكن برجر", "فراخ مقرمشة مع مايونيز", 110, ""],
    ["سبايسي برجر", "لحمة مع صوص حار وهالبينو", 130, ""],
    ["برجر نباتي", "قرص فاصوليا وخضار", 95, ""]] },
  fried: { name: "فرايد تشيكن", items: [
    ["٤ قطع فرايد", "مع بطاطس وكول سلو", 180, "الأكثر طلبًا"],
    ["٨ قطع فرايد", "باكت عائلي مع بطاطس", 320, ""],
    ["ستريبس", "٥ قطع دجاج مقرمش", 120, ""],
    ["ساندوتش فرايد", "دجاج مقرمش مع صوص", 90, ""],
    ["باكت مشاركة", "١٢ قطعة مع بطاطس وصوصات", 260, ""]] },
  pizza: { name: "بيتزا", items: [
    ["مارجريتا", "عجينة رقيقة وجبنة موزاريلا", 150, "الأكثر طلبًا"],
    ["بيبروني", "بيبروني وجبنة", 190, ""],
    ["دجاج رانش", "فراخ وصوص رانش", 200, ""],
    ["بيتزا خضار", "فلفل ومشروم وزيتون", 160, ""],
    ["ميكس جبن", "٤ أنواع جبنة", 210, ""]] },
  pasta: { name: "باستا", items: [
    ["ألفريدو", "كريمة ومشروم وبارميزان", 190, "الأكثر طلبًا"],
    ["بولونيز", "لحمة مفرومة وصوص طماطم", 200, ""],
    ["أربياتا", "صوص طماطم حار", 170, ""],
    ["باستا سيفود", "جمبري وكاليماري", 260, ""]] },
  coffee_hot: { name: "قهوة ساخنة", items: [
    ["فلات وايت", "دبل شوت مع حليب مخملي", 70, "الأكثر طلبًا"],
    ["كابتشينو", "إسبريسو مع رغوة حليب كثيفة", 65, ""],
    ["لاتيه", "إسبريسو مع حليب سايب", 75, ""],
    ["إسبريسو سنجل", "شوت من تحميصة الأسبوع", 45, ""],
    ["قهوة تركي", "على الرملة", 40, ""]] },
  coffee_cold: { name: "قهوة باردة", items: [
    ["آيس لاتيه", "إسبريسو مع حليب بارد وتلج", 80, "الأكثر طلبًا"],
    ["كولد برو", "تنقيط بارد ١٨ ساعة", 85, ""],
    ["آيس سبانيش لاتيه", "حليب مكثف مع إسبريسو", 90, ""],
    ["فرابيه", "قهوة مخفوقة مع كريمة", 85, ""]] },
  desserts: { name: "حلويات", items: [
    ["تشيز كيك", "قطعة مع صوص فراولة", 90, "الأكثر طلبًا"],
    ["براوني", "شوكولاتة ساخنة مع آيس كريم", 85, ""],
    ["تيراميسو", "قهوة ومسكربوني", 100, ""],
    ["كيك شوكولاتة", "قطعة كبيرة", 95, ""]] },
  chicken: { name: "فراخ مشوية", items: [
    ["فرخة مشوية كاملة", "متتبلة بنكهات مختلفة ومشوية على الفحم", 260, "الأكثر طلبًا"],
    ["نص فرخة مشوية", "مع أرز أو عيش بلدي", 140, ""],
    ["ربع فرخة", "مع أرز وصوص", 85, ""],
    ["صدور مشوية", "صدور متبلة على الفحم", 120, ""],
    ["أجنحة مشوية", "٦ قطع بنكهة حارة أو باربكيو", 95, ""]] },
  falafel: { name: "فلافل وفول", items: [
    ["ساندوتش فلافل", "فلافل طازة مع طحينة وسلطة", 15, "الأكثر طلبًا"],
    ["طبق فلافل", "٦ قطع مع طحينة وسلطة خضرا", 40, ""],
    ["فول مدمس", "طبق فول بالزيت والليمون", 30, ""],
    ["طعمية محشية", "٣ قطع محشية بالجبنة", 35, ""],
    ["فطار كامل", "فول وفلافل وبيض وسلطة", 75, ""]] },
  steak: { name: "شرائح لحم", items: [
    ["ريب آي", "شريحة لحم مشوية على الفحم مع صوص", 420, "الأكثر طلبًا"],
    ["تي بون", "شريحة كبيرة مع بطاطس مشوية", 520, ""],
    ["فيليه ستيك", "شريحة طرية مع صوص مشروم", 380, ""],
    ["ستيك ساندويتش", "لحم مشوي مع جبنة وبصل مكرمل", 190, ""],
    ["برجر لحم", "لحمة مفرومة طازة مع جبنة وصوص", 160, ""]] },
  sushi: { name: "سوشي", items: [
    ["سلمون نيجيري", "٦ قطع سلمون طازة على أرز", 195, "الأكثر طلبًا"],
    ["كاليفورنيا رول", "٨ قطع كابوريا وأفوكادو", 180, ""],
    ["ماكي تونة", "٦ قطع تونة حمراء وأرز", 190, ""],
    ["ساشيمي سلمون", "٦ شرائح سلمون طازة", 240, ""],
    ["تمبورا شريمب", "٥ قطع جمبري مقرمش", 160, ""]] },
  chinese: { name: "صيني", items: [
    ["نودلز بالفراخ", "نودلز مقلية مع فراخ وخضار وصوص الصويا", 95, "الأكثر طلبًا"],
    ["أرز مقلي", "أرز بالبيض والخضار والفراخ", 75, ""],
    ["فراخ سوييت اند ساور", "فراخ مقرمشة بصوص حلو وحامض", 130, ""],
    ["سبرينج رول", "٤ قطع مقرمشة مع صوص", 45, ""],
    ["جمبري بالثوم", "جمبري مشوح مع ثوم وزنجبيل", 165, ""]] },
  koshary: { name: "كشري", items: [
    ["كشري سوبر", "أرز ومكرونة وعدس وصلصة وبصل مقرمش، طبق كبير", 75, "الأكثر طلبًا"],
    ["كشري عادي", "الطبق الأساسي بحجم أصغر", 55, ""],
    ["كشري خاص", "مع زيادة عدس وحمص وصلصة", 65, ""],
    ["مكرونة بالصلصة", "مكرونة مسلوقة بصلصة طماطم وكمون", 40, ""],
    ["طاجن بطاطس", "بطاطس في الفرن مع صلصة", 45, ""]] },
  crepe: { name: "كريب", items: [
    ["كريب نوتيلا", "شوكولاتة وموز ومكسرات", 85, "الأكثر طلبًا"],
    ["كريب فراولة", "فراولة وكريمة", 95, ""],
    ["كريب فراخ", "فراخ وجبنة وصوص خاص", 110, ""],
    ["كريب مشروم", "مشروم وموزاريلا", 105, ""]] },
  waffles: { name: "وافل وحلويات", items: [
    ["وافل شوكولاتة", "مع صوص نوتيلا وموز", 95, "الأكثر طلبًا"],
    ["وافل فراولة", "فراولة وكريمة", 105, ""],
    ["بان كيك", "٣ قطع مع عسل", 90, ""],
    ["كريب نوتيلا", "كريب محشي شوكولاتة", 100, ""]] },
  icecream: { name: "آيس كريم", items: [
    ["سكوب آيس كريم", "أي نكهة", 35, "الأكثر طلبًا"],
    ["جيلاتو كوب", "٣ سكوب", 60, ""],
    ["كونو", "مع صوص شوكولاتة", 40, ""],
    ["ميلك شيك", "شوكولاتة أو فراولة", 75, ""]] },
  bakery: { name: "مخبوزات", items: [
    ["كرواسون", "زبدة فرنسية", 45, "الأكثر طلبًا"],
    ["بان أو شوكولا", "شوكولاتة داخل عجينة", 55, ""],
    ["سينامون رول", "قرفة وكريمة", 50, ""],
    ["دونات", "سادة أو محشي", 35, ""],
    ["خبز حرفي", "عجين مخمر طبيعي", 60, ""]] },
  juices: { name: "عصائر ومشروبات", items: [
    ["عصير برتقال", "معصور طازة", 40, ""],
    ["ليمون بالنعناع", "طازة مع تلج", 35, ""],
    ["عصير مانجو", "مانجو طبيعي", 45, ""],
    ["موهيتو", "نعناع وليمون وصودا", 50, ""]] },
  breakfast: { name: "فطار", items: [
    ["فول وفلافل", "طبق فطار كامل مع عيش", 110, "الأكثر طلبًا"],
    ["شكشوكة", "بيض مع طماطم وفلفل", 130, ""],
    ["ساندوتش حلومي", "بريوش حلومي مع بيستو", 205, ""],
    ["أومليت جبنة", "٣ بيضات مع خبز محمص", 120, ""]] },
  mexican: { name: "تاكو", items: [
    ["تاكو دجاج", "٣ قطع على تورتيلا ذرة مع صوص", 95, "الأكثر طلبًا"],
    ["تاكو لحمة", "لحمة متبلة مع بصل وكزبرة", 110, ""],
    ["تاكو جمبري", "جمبري مشوي مع صوص لايم", 130, ""],
    ["تاكو نباتي", "فاصوليا سودا وأفوكادو", 85, ""]] },
  burrito: { name: "بوريتو وكيساديا", items: [
    ["بوريتو دجاج", "محشي أرز وفاصوليا وجبنة", 140, "الأكثر طلبًا"],
    ["بوريتو لحمة", "لحمة مع جواكامولي وسالسا", 155, ""],
    ["كيساديا جبنة", "تورتيلا مع جبنة سايحة", 90, ""],
    ["ناتشوز بالجبنة", "مع صوص جبنة وهالبينو", 85, ""]] },
};

// photo pools per category (free-licence stock)
const PHOTOS = {
  grills: ["17138059", "31587901", "37080253", "18177339"],
  sandwiches: ["34106240", "14774690", "35540044"],
  sides: ["31064269", "37941279"],
  oriental: ["37941279", "36934941", "36984986"],
  seafood: ["32668760", "30946367", "31150215", "6510284"],
  burgers: ["2983101", "3219483", "22119675"],
  fried: ["5474676", "27831789", "14686449"],
  pizza: ["34380267", "29021747", "18542518"],
  pasta: ["37336687", "35719590", "1487511"],
  coffee_hot: ["15635933", "544113", "37095905", "39529658"],
  coffee_cold: ["18997241", "30471549"],
  desserts: ["8813992", "30128890", "3740197"],
  waffles: ["20377562", "31670575", "29042371"],
  icecream: ["38407689", "23531335", "36638037"],
  bakery: ["29307618", "31688651", "27969785"],
  juices: ["33789253", "8679355", "9408439"],
  breakfast: ["14774690", "31064269"],
  mexican: ["5848714", "9213983", "29007122", "37245312"],
  burrito: ["29007122", "37245312", "6399998"],
};

const CAPTIONS = {
  grills: "مشويات على الفحم", sandwiches: "ساندوتشات طازة", sides: "أطباق ومقبلات",
  oriental: "أكل شرقي", seafood: "من البحر للطبق", burgers: "برجر", fried: "فرايد تشيكن",
  pizza: "بيتزا من الفرن", pasta: "باستا", coffee_hot: "قهوة", coffee_cold: "قهوة باردة",
  desserts: "حلويات", waffles: "وافل وحلويات", icecream: "آيس كريم", bakery: "مخبوزات",
  juices: "مشروبات طازة", breakfast: "فطار", mexican: "تاكو", burrito: "بوريتو",
  koshary: "كشري", crepe: "كريب", chinese: "أكل صيني", sushi: "سوشي", chicken: "فراخ مشوية",
  falafel: "فلافل", steak: "شرائح لحم",
};

// ---------------------------------------------------------------- palettes
const PALETTES = [
  { ink: "#171210", cream: "#fbf6ee", card: "#fffdf9", line: "#e7dccb", accent: "#e8a33d", accent2: "#b1372c" },
  { ink: "#241a13", cream: "#faf7f2", card: "#fffefb", line: "#e8e0d4", accent: "#b0703f", accent2: "#3f6b52",
    bar: "rgba(36,26,19,.88)", barline: "rgba(176,112,63,.2)", callbg: "rgba(176,112,63,.14)",
    callline: "rgba(176,112,63,.38)", badgebg: "#f3ece3", badgeline: "#e4d8c9", notebg: "#f4efe7", footbg: "#1a130e" },
  { ink: "#1a1410", cream: "#fdf8f0", card: "#fffdf8", line: "#ece1d1", accent: "#d9762f", accent2: "#2f6b4f",
    bar: "rgba(26,20,16,.86)", barline: "rgba(217,118,47,.22)", callbg: "rgba(217,118,47,.14)",
    callline: "rgba(217,118,47,.4)", badgebg: "#fdeee2", badgeline: "#f6d8bf", notebg: "#f7efe4", footbg: "#14100d" },
  { ink: "#0f2a30", cream: "#f7f6f2", card: "#fffefb", line: "#dfe3df", accent: "#2b8a8a", accent2: "#c8843f",
    bar: "rgba(15,42,48,.86)", barline: "rgba(43,138,138,.25)", callbg: "rgba(43,138,138,.14)",
    callline: "rgba(43,138,138,.4)", badgebg: "#eaf4f2", badgeline: "#cfe4e0", notebg: "#eef2ef", footbg: "#0b2026" },
  { ink: "#1c1526", cream: "#f8f6f9", card: "#fffdfe", line: "#e6dfe8", accent: "#9c5f8f", accent2: "#c07b4a",
    bar: "rgba(28,21,38,.86)", barline: "rgba(156,95,143,.25)", callbg: "rgba(156,95,143,.16)",
    callline: "rgba(156,95,143,.4)", badgebg: "#f6edf4", badgeline: "#e8d5e4", notebg: "#f3eef3", footbg: "#150f1c" },
  { ink: "#141414", cream: "#fbf8f4", card: "#fffdfb", line: "#e9e2d8", accent: "#c9a227", accent2: "#7a4b2a",
    bar: "rgba(20,20,20,.87)", barline: "rgba(201,162,39,.24)", callbg: "rgba(201,162,39,.14)",
    callline: "rgba(201,162,39,.4)", badgebg: "#f8f0da", badgeline: "#ecdfba", notebg: "#f5f1e8", footbg: "#101010" },
];

// ---------------------------------------------------------------- copy by family
const FAM = {
  grill: {
    tagline: (a) => `مشاوي على الفحم وطعم بلدي، من ${a} لحد باب البيت.`,
    kicker: (a) => `${a} · مشاوي على الفحم`,
    menuhead: "كل حاجة بتتشوي على الفحم",
    menusub: "الأسعار بالجنيه المصري. أقل أوردر ١٠٠ جنيه، والتوصيل جوه المنطقة.",
    galhead: "من المطبخ", hourshead: "مفتوحين كل يوم", loch: "تعالى خدها سخنة",
    facts: (a) => [["CLOCK", "مفتوح كل يوم"], ["TRUCK", `توصيل في ${a}`], ["STAR", "مشويات على الفحم"]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١:٣٠ ص"]],
    openFrom: 720, openTo: 120, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الظهر",
  },
  oriental: {
    tagline: (a) => `أكل بيتي شرقي وطعم أصيل، من قلب ${a}.`,
    kicker: (a) => `${a} · أكل شرقي`,
    menuhead: "أطباق شرقية على الأصول",
    menusub: "الأسعار بالجنيه المصري. الطلب من ١٠٠ جنيه، والتوصيل جوه المنطقة.",
    galhead: "من المطبخ", hourshead: "مفتوحين كل يوم", loch: "تعالى كل عندنا",
    facts: (a) => [["CLOCK", "مفتوح كل يوم"], ["TRUCK", `توصيل في ${a}`], ["STAR", "أكل بيتي"]],
    hours: [["السبت — الخميس", "١١:٠٠ ص — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ١:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 660, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١١ الصبح",
  },
  cafe: {
    tagline: (a) => `قهوة وحلويات وجلسة تريح، في ${a}.`,
    kicker: (a) => `${a} · كافيه`,
    menuhead: "القهوة والحلويات",
    menusub: "الأسعار بالجنيه المصري. قهوة بتتحمص طازة، وحلويات بتتعمل في نفس اليوم.",
    galhead: "من الكافيه", hourshead: "بنفتح بدري", loch: "تعالى اقعد معانا",
    facts: (a) => [["CLOCK", "من ٨ الصبح"], ["STAR", "قهوة طازة"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "٨:٠٠ ص — ١:٠٠ ص"], ["الجمعة", "٨:٠٠ ص — ٢:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 480, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ٨ الصبح",
  },
  sweets: {
    tagline: (a) => `حلويات وآيس كريم بتتعمل طازة كل يوم في ${a}.`,
    kicker: (a) => `${a} · حلويات`,
    menuhead: "حلويات وآيس كريم",
    menusub: "الأسعار بالجنيه المصري. بنعمل الحلويات طازة كل يوم، والتورتات بالطلب.",
    galhead: "من المحل", hourshead: "مفتوحين كل يوم", loch: "تعالى خد حاجة حلوة",
    facts: (a) => [["CLOCK", "مفتوح كل يوم"], ["STAR", "طازة كل يوم"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١٠:٠٠ ص — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 600, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٠ الصبح",
  },
  fastfood: {
    tagline: (a) => `ساندوتشات وبرجر سخنين، أوردرك جاهز في دقايق من ${a}.`,
    kicker: (a) => `${a} · أوردر سريع`,
    menuhead: "منيو سريع وسخن",
    menusub: "الأسعار بالجنيه المصري. بيتعمل على الطلب، والتوصيل في أقل من ٣٠ دقيقة.",
    galhead: "من المطبخ", hourshead: "بنفتح العصر", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١٢ الضهر"], ["TRUCK", "توصيل سريع"], ["STAR", "بيتعمل على الطلب"]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١:٣٠ ص"]],
    openFrom: 720, openTo: 120, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الظهر",
  },
  pizza: {
    tagline: (a) => `بيتزا وباستا إيطالي في ${a}، عجينة بتتخمر ٢٤ ساعة.`,
    kicker: (a) => `${a} · بيتزا إيطالي`,
    menuhead: "بيتزا وباستا",
    menusub: "الأسعار بالجنيه المصري. عجينة مخمرة ٢٤ ساعة وفرن حجري.",
    galhead: "من الفرن", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١ الضهر"], ["STAR", "عجينة مخمرة ٢٤ ساعة"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١:٠٠ ظ — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 780, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١ الظهر",
  },
  bakery: {
    tagline: (a) => `مخبوزات طازة من الفرن كل يوم في ${a}.`,
    kicker: (a) => `${a} · مخبوزات`,
    menuhead: "من الفرن",
    menusub: "الأسعار بالجنيه المصري. بنخبز على دفعات طول اليوم، وبنقفل لما الكمية تخلص.",
    galhead: "من الفرن", hourshead: "بنفتح بدري", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ٧ الصبح"], ["STAR", "مخبوز طازة"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "٧:٠٠ ص — ١١:٠٠ م"], ["الجمعة", "٧:٠٠ ص — ١٢:٠٠ ص"], ["التوصيل", "لحد ١٠:٣٠ م"]],
    openFrom: 420, openTo: 0, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ٧ الصبح",
  },
  seafood: {
    tagline: (a) => `سمك وجمبري طازة من البحر للطبق، في ${a}.`,
    kicker: (a) => `${a} · مأكولات بحرية`,
    menuhead: "من البحر للطبق",
    menusub: "الأسعار بالجنيه المصري. سمك اليوم بيتغير حسب الصيد، واسأل على الطازة.",
    galhead: "من البحر", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١٢ الضهر"], ["STAR", "صيد اليوم"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 720, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الظهر",
  },
  mexican: {
    tagline: (a) => `تاكو وبوريتو مكسيكي طازة، بيتعمل قدامك على الطلب في ${a}.`,
    kicker: (a) => `${a} · مكسيكي`,
    menuhead: "منيو مكسيكي على الأصول",
    menusub: "الأسعار بالجنيه المصري. كل حاجة بتتعمل على الطلب، والتوصيل جوه المنطقة.",
    galhead: "من المطبخ", hourshead: "بنفتح العصر", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ٢ العصر"], ["TRUCK", `توصيل في ${a}`], ["STAR", "بيتعمل على الطلب"]],
    hours: [["السبت — الخميس", "٢:٠٠ م — ١٢:٠٠ ص"], ["الجمعة", "٢:٠٠ م — ١:٠٠ ص"], ["التوصيل", "لحد ١١:٣٠ م"]],
    openFrom: 840, openTo: 0, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ٢ العصر",
  },
  waffles: {
    tagline: (a) => `وافل وحلويات سخنة، بتتعمل قدامك في ${a}.`,
    kicker: (a) => `${a} · وافل وحلويات`,
    menuhead: "وافل وحلويات",
    menusub: "الأسعار بالجنيه المصري. الوافل بيتعمل على الطلب، والتوصيل جوه المنطقة.",
    galhead: "من المحل", hourshead: "بنفتح العصر", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١ الضهر"], ["STAR", "بيتعمل على الطلب"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١:٠٠ ظ — ٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١:٣٠ ص"]],
    openFrom: 780, openTo: 120, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١ الظهر",
  },
  chicken: {
    tagline: (a) => `فراخ مشوية بنكهات وتتبيلات، من ${a} لحد باب البيت.`,
    kicker: (a) => `${a} · فراخ مشوية`,
    menuhead: "فراخ مشوية بنكهات وتتبيلات",
    menusub: "الأسعار بالجنيه المصري. الفراخ بتتتبل وتتشوي على الفحم.",
    galhead: "من المشوى", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "مفتوح كل يوم"], ["STAR", "نكهات وتتبيلات"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١:٣٠ ص"]],
    openFrom: 720, openTo: 120, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الظهر",
  },
  falafel: {
    tagline: (a) => `فلافل وفول طازة، من ${a} لحد باب البيت.`,
    kicker: (a) => `${a} · فلافل وفول`,
    menuhead: "فلافل وفول",
    menusub: "الأسعار بالجنيه المصري. الفلافل بتتعمل على الطلب.",
    galhead: "من المحل", hourshead: "بنفتح بدري", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ٦ الصبح"], ["STAR", "فلافل طازة"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "٦:٠٠ ص — ١٢:٠٠ ص"], ["الجمعة", "٦:٠٠ ص — ١:٠٠ ص"], ["التوصيل", "لحد ١١:٣٠ م"]],
    openFrom: 360, openTo: 0, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ٦ الصبح",
  },
  steak: {
    tagline: (a) => `شرائح لحم مشوية على الأصول، في ${a}.`,
    kicker: (a) => `${a} · شرائح لحم`,
    menuhead: "شرائح اللحم",
    menusub: "الأسعار بالجنيه المصري. اللحم بيتشوي على الطلب.",
    galhead: "من المشوى", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "مفتوح كل يوم"], ["STAR", "لحم بيتشوي على الطلب"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١:٠٠ ظ — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 780, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١ الظهر",
  },
  sushi: {
    tagline: (a) => `سوشي ورولات بتتعمل طازة على الطلب في ${a}.`,
    kicker: (a) => `${a} · مطبخ ياباني`,
    menuhead: "سوشي ورولات طازة",
    menusub: "الأسعار بالجنيه المصري. السوشي بيتعمل على الطلب، والتوصيل جوه المنطقة.",
    galhead: "من المحل", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١ الضهر"], ["STAR", "بيتعمل على الطلب"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١:٠٠ ظ — ١٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ١٢:٠٠ ص"], ["التوصيل", "لحد ١١:٣٠ م"]],
    openFrom: 780, openTo: 0, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١ الضهر",
  },
  chinese: {
    tagline: (a) => `أكل صيني بيتعمل على الطلب، وتوصيل في ${a}.`,
    kicker: (a) => `${a} · مطبخ صيني`,
    menuhead: "أطباق صينية طازة",
    menusub: "الأسعار بالجنيه المصري. كل طبق بيتعمل على الطلب، والتوصيل في أقل من ٤٥ دقيقة.",
    galhead: "من المطبخ", hourshead: "مفتوحين كل يوم", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١٢ الضهر"], ["STAR", "بيتعمل على الطلب"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ١:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ١:٠٠ ص"], ["التوصيل", "لحد ١٢:٣٠ ص"]],
    openFrom: 720, openTo: 60, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الضهر",
  },
  crepe: {
    tagline: (a) => `كريب حلو وحادق بيتعمل على الطلب، وتوصيل في ${a}.`,
    kicker: (a) => `${a} · كريب ووجبات سريعة`,
    menuhead: "كريب حلو وحادق",
    menusub: "الأسعار بالجنيه المصري. كل حاجة بتتعمل على الطلب، والتوصيل في أقل من ٣٠ دقيقة.",
    galhead: "من المحل", hourshead: "بنفتح بدري", loch: "مكاننا",
    facts: (a) => [["CLOCK", "من ١٢ الضهر"], ["STAR", "بيتعمل على الطلب"], ["TRUCK", `توصيل في ${a}`]],
    hours: [["السبت — الخميس", "١٢:٠٠ ظ — ٢:٠٠ ص"], ["الجمعة", "١:٠٠ ظ — ٢:٠٠ ص"], ["التوصيل", "لحد ١:٣٠ ص"]],
    openFrom: 720, openTo: 120, openText: "مفتوح دلوقتي", closedText: "مقفول — بنفتح ١٢ الضهر",
  },
};

const FAMILY_OF = {
  grills: "grill", sandwiches: "grill", sides: "grill", oriental: "oriental", seafood: "seafood",
  burgers: "fastfood", fried: "fastfood", pizza: "pizza", pasta: "pizza", coffee_hot: "cafe",
  coffee_cold: "cafe", desserts: "sweets", waffles: "waffles", icecream: "sweets", bakery: "bakery",
  juices: "sweets", breakfast: "cafe", mexican: "mexican", burrito: "mexican",
  koshary: "fastfood", crepe: "crepe", chinese: "chinese", sushi: "sushi", chicken: "chicken",
  falafel: "falafel", steak: "steak",
};

// ---------------------------------------------------------------- template
const CSS = String.raw`:root{
  --ink:#171310; --ink-2:#221b16; --cream:__CREAM__; --card:__CARD__;
  --amber:__ACC__; --amber-soft:#f7e3c0; --red:__ACC2__; --muted:#7c6e61;
  --line:__LINE__; --wa:#25d366;
  --r:18px; --pad:18px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth; -webkit-text-size-adjust:100%}
body{
  margin:0; background:var(--cream); color:var(--ink);
  font-family:Cairo,"SF Arabic","Segoe UI",Tahoma,sans-serif;
  line-height:1.7; font-size:16px;
  padding-bottom:calc(96px + env(safe-area-inset-bottom));
}
img{display:block; max-width:100%}
a{color:inherit; text-decoration:none}
h1,h2,h3{margin:0; line-height:1.25; font-weight:900; letter-spacing:-.2px}
.wrap{max-width:960px; margin-inline:auto; padding-inline:var(--pad)}

/* ---------- header ---------- */
.topbar{
  position:sticky; top:0; z-index:40;
  background:__BAR__; backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px);
  border-bottom:1px solid __BARLINE__;
  transition:box-shadow .25s ease, background .25s ease;
}
.topbar.scrolled{box-shadow:0 6px 22px rgba(0,0,0,.28); background:__BAR__}
.topbar-in{display:flex; align-items:center; gap:10px; min-height:56px}
.brand{display:flex; align-items:center; gap:9px; color:#fff}
.brand svg{width:26px; height:26px; flex:none}
.brand b{font-size:17px; font-weight:900; letter-spacing:0}
.brand small{display:block; font-size:10.5px; font-weight:400; color:#c9b8a3; line-height:1; margin-top:2px}
.call-btn{
  margin-inline-start:auto; display:inline-flex; align-items:center; gap:7px;
  background:__CALLBG__; color:var(--amber); border:1px solid __CALLLINE__;
  padding:8px 13px; border-radius:999px; font-size:13px; font-weight:700;
}
.call-btn svg{width:15px; height:15px}

/* ---------- hero ---------- */
.hero{
  position:relative; color:#fff;
  min-height:min(92svh,720px); display:flex; align-items:flex-end;
  background:__INK__; overflow:hidden;
}
.hero .bg{
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0;
  filter:saturate(1.1) contrast(1.07) brightness(.97);
}
.hero::after{
  content:""; position:absolute; inset:0; z-index:1; pointer-events:none;
  background:linear-gradient(180deg, rgba(15,11,9,.66) 0%, rgba(15,11,9,.18) 22%, rgba(15,11,9,.55) 40%, rgba(15,11,9,.86) 58%, rgba(15,11,9,.96) 76%, __INK__ 100%);
}
.hero-in{position:relative; z-index:2; width:100%; padding:40px var(--pad) 26px; text-shadow:0 1px 14px rgba(0,0,0,.45)}
.kicker{
  display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:700;
  color:#f5c979; background:rgba(15,11,9,.55); border:1px solid rgba(232,163,61,.45);
  backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
  padding:5px 11px; border-radius:999px; margin-bottom:14px;
}
.kicker .dot{width:6px; height:6px; border-radius:50%; background:var(--amber); box-shadow:0 0 0 3px rgba(232,163,61,.22)}
.hero h1{font-size:clamp(40px,13vw,68px); line-height:1.02; letter-spacing:-1.6px; text-shadow:0 4px 26px rgba(0,0,0,.6)}
.hero h1.lg{font-size:clamp(31px,9.6vw,52px); letter-spacing:-1px}
.hero h1.xl{font-size:clamp(25px,7.6vw,40px); letter-spacing:-.8px}
.hero h1 span{color:var(--amber)}
.hero h1.lat{text-align:right; letter-spacing:-.8px; line-height:1.06}
.hero p.tag{margin:14px 0 0; font-size:16px; line-height:1.65; color:#f0e7db; max-width:30ch}
.hero-cta{display:flex; gap:10px; margin-top:24px; flex-wrap:wrap}
.btn{
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  min-height:48px; padding:0 20px; border-radius:999px; font-weight:700; font-size:15px;
  border:1px solid transparent; cursor:pointer;
}
.btn svg{width:18px; height:18px}
.btn-wa{background:var(--wa); color:#07301b; box-shadow:0 10px 24px rgba(37,211,102,.28)}
.btn-ghost{background:rgba(255,255,255,.08); color:#fff; border-color:rgba(255,255,255,.26)}
.hero-facts{display:flex; gap:14px; margin-top:26px; font-size:12.5px; font-weight:600; color:#f2eade; flex-wrap:wrap;
  padding:12px 15px; border:1px solid rgba(255,255,255,.16); border-radius:14px;
  background:rgba(255,255,255,.07); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px)}
.hero-facts span{display:inline-flex; align-items:center; gap:6px}
.hero-facts span + span{padding-inline-start:14px; border-inline-start:1px solid rgba(255,255,255,.16)}
.hero-facts svg{width:14px; height:14px; color:var(--amber)}

@media (prefers-reduced-motion: no-preference){
  .hero .bg{animation:heroZoom 2.2s cubic-bezier(.2,.7,.2,1) both}
  @keyframes heroZoom{from{transform:scale(1.09)}to{transform:scale(1)}}
  section.reveal{opacity:0; transform:translateY(18px);
    transition:opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1)}
  section.reveal.in{opacity:1; transform:none}
}

/* ---------- sections ---------- */
section{padding:52px 0}
.sec-head{position:relative; margin-bottom:26px; padding-bottom:14px}
.sec-head::after{content:""; position:absolute; inset-inline-start:0; bottom:0; width:54px; height:3px; border-radius:2px; background:var(--amber)}
.sec-head .eyebrow{font-size:11.5px; font-weight:700; letter-spacing:.14em; color:var(--red); text-transform:uppercase}
.sec-head h2{font-size:clamp(25px,6.8vw,36px); margin-top:7px; letter-spacing:-.6px}
.sec-head p{margin:8px 0 0; color:var(--muted); font-size:14.5px; max-width:46ch}

/* ---------- menu ---------- */
.tabs{display:flex; gap:8px; overflow-x:auto; padding-bottom:4px; margin-bottom:18px; scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{
  flex:none; border:1px solid var(--line); background:#fff; color:#4a3f35;
  padding:9px 17px; border-radius:999px; font:inherit; font-size:14px; font-weight:700; cursor:pointer;
  transition:.2s;
}
.tab[aria-selected="true"]{background:var(--ink); color:#fff; border-color:var(--ink)}
.panel[hidden]{display:none}
.menu-list{display:grid; gap:0; margin:0; padding:0; list-style:none}
.item{
  display:grid; grid-template-columns:minmax(0,1fr) auto; gap:0 12px;
  padding:16px 0; border-bottom:1px solid var(--line);
}
.item:last-child{border-bottom:none}
.item-main{min-width:0}
.item h3{font-size:16px; font-weight:800; display:flex; align-items:baseline; gap:8px}
.dots{flex:1; min-width:16px; border-bottom:1.5px dotted var(--line); transform:translateY(-4px)}
.item p{margin:6px 0 0; font-size:13px; color:var(--muted); line-height:1.6; max-width:44ch}
.badge{
  font-size:10px; font-weight:700; color:var(--red); background:__BADGEBG__;
  border:1px solid __BADGELINE__; padding:1px 7px; border-radius:999px; letter-spacing:0;
}
.price{
  flex:none; font-weight:900; font-size:16.5px; color:var(--ink); white-space:nowrap;
  font-variant-numeric:tabular-nums; align-self:start;
}
.price.na{color:#b9aa98; font-weight:400}
.price small{font-size:11px; font-weight:400; color:var(--muted); margin-inline-start:3px}
.menu-note{
  margin-top:16px; font-size:12.5px; color:var(--muted); background:__NOTEBG__;
  border:1px dashed var(--line); border-radius:12px; padding:11px 14px;
}

/* ---------- gallery ---------- */
.gallery{display:grid; grid-template-columns:repeat(2,1fr); gap:10px}
.shot{margin:0; position:relative; border-radius:14px; overflow:hidden; background:#e9dfd1; aspect-ratio:1/1}
.shot img{width:100%; height:100%; object-fit:cover; transition:transform .5s ease}
.shot:first-child{grid-column:1/-1; aspect-ratio:16/10}
.shot figcaption{
  position:absolute; inset-inline:0; bottom:0; padding:26px 12px 9px;
  font-size:12px; font-weight:700; color:#fff;
  background:linear-gradient(180deg,transparent,rgba(10,7,5,.78));
}

/* ---------- hours ---------- */
.hours{background:var(--ink); color:#f3ebe0; border-radius:0}
.hours .wrap{display:grid; gap:18px}
.hours h2{font-size:clamp(24px,6.6vw,32px)}
.hours .eyebrow{color:var(--amber)}
.hours-card{
  background:rgba(255,255,255,.045); border:1px solid rgba(232,163,61,.22);
  border-radius:var(--r); padding:6px 16px;
}
.hrow{display:flex; justify-content:space-between; gap:12px; padding:12px 0; font-size:14.5px}
.hrow + .hrow{border-top:1px solid rgba(255,255,255,.08)}
.hrow b{font-weight:700}
.hrow span{color:#c9b8a3; font-variant-numeric:tabular-nums}
.hours-note{margin:0; padding:0 2px; font-size:13.5px; line-height:1.7; color:#c9b8a3}
.hours-note b{color:var(--amber)}
.status{
  display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700;
  padding:6px 12px; border-radius:999px; margin-top:4px; width:fit-content;
}
.status.open{color:#9ef0bd; background:rgba(37,211,102,.12); border:1px solid rgba(37,211,102,.35)}
.status.closed{color:#ffb4a8; background:rgba(177,55,44,.16); border:1px solid rgba(177,55,44,.4)}
.status .dot{width:7px; height:7px; border-radius:50%; background:currentColor}

/* ---------- location ---------- */
.loc{display:grid; gap:14px}
.loc-card{
  background:var(--card); border:1px solid var(--line); border-radius:var(--r); padding:18px;
  display:grid; gap:14px;
}
.loc-line{display:flex; gap:11px; align-items:flex-start; font-size:14px}
a.loc-line{text-decoration:none; color:inherit}
.loc-line svg{width:19px; height:19px; color:var(--red); flex:none; margin-top:3px}
.loc-line b{display:block; font-size:14.5px}
.loc-line span{color:var(--muted); font-size:13px}
.loc-actions{display:flex; gap:9px; flex-wrap:wrap}
.btn-outline{border-color:var(--ink); color:var(--ink); background:transparent; min-height:44px; font-size:14px}
.btn-dark{background:var(--ink); color:#fff; min-height:44px; font-size:14px}

/* ---------- footer ---------- */
footer{background:__FOOTBG__; color:#a2937f; padding:34px 0 30px; font-size:13px}
.foot-in{display:grid; gap:14px; justify-items:center; text-align:center}
.foot-brand{display:flex; align-items:center; gap:8px; color:#fff; font-weight:900; font-size:16px}
.foot-brand svg{width:22px; height:22px; color:var(--amber)}
.socials{display:flex; gap:10px}
.socials a{
  width:40px; height:40px; border-radius:50%; display:grid; place-items:center;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1);
}
.socials svg{width:17px; height:17px; color:#e8dcc9}
.foot-note{font-size:11.5px; color:#6f6255; line-height:1.6}

/* ---------- sticky whatsapp ---------- */
.fab{
  position:fixed; inset-inline:14px; bottom:calc(14px + env(safe-area-inset-bottom)); z-index:60;
  display:flex; align-items:center; justify-content:center; gap:9px;
  height:56px; border-radius:999px; background:var(--wa); color:#06301a;
  font-weight:900; font-size:16px; box-shadow:0 12px 30px rgba(0,0,0,.3), 0 0 0 1px rgba(0,0,0,.05);
  transition:transform .18s ease, box-shadow .18s ease;
}
.fab svg{width:22px; height:22px}
.fab:active{transform:scale(.98)}
.fab::before{
  content:""; position:absolute; inset:0; border-radius:inherit;
  box-shadow:0 0 0 0 rgba(37,211,102,.55); animation:pulse 2.6s ease-out infinite;
}
@keyframes pulse{
  0%{box-shadow:0 0 0 0 rgba(37,211,102,.5)}
  70%{box-shadow:0 0 0 16px rgba(37,211,102,0)}
  100%{box-shadow:0 0 0 0 rgba(37,211,102,0)}
}
@media (prefers-reduced-motion:reduce){
  .fab::before{animation:none}
  html{scroll-behavior:auto}
}

/* ---------- larger screens ---------- */
@media (min-width:720px){
  body{padding-bottom:0}
  .fab{inset-inline:auto; inset-inline-start:24px; width:auto; padding:0 26px; bottom:24px}
  .gallery{grid-template-columns:repeat(3,1fr)}
  .shot:first-child{grid-column:span 2; aspect-ratio:16/11}
  .menu-list{grid-template-columns:1fr 1fr; gap:12px}
  .hero-in{padding-bottom:34px}
  .hero h1{font-size:clamp(56px,5.4vw,76px)}
  .hero h1.lg{font-size:clamp(44px,4.2vw,60px)}
  .hero h1.xl{font-size:clamp(36px,3.4vw,50px)}
  .hero p.tag{font-size:17px; max-width:34ch}
}`;

const ICON = {
  CLOCK: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  TRUCK: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h11v8H3z"/><path d="M14 10h4l3 3v2h-7z"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/></svg>',
  STAR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3 2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 16.5 6.8 19.3l1-5.9L3.5 9.2l5.9-.8L12 3Z"/></svg>',
  PHONE: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2Z"/></svg>',
  PIN: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  WA: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-1.9-.7-3.9-2.3-5.1-4.5-.4-.7-.6-1.4-.5-2 0-.5.4-1 .7-1.2.2-.2.4-.2.6-.2h.4c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .5.4.7 1.6 1.9 2.5 2.3.2.1.3.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.6.8c.2.1.3.2.3.3.1.2 0 .8-.1 1.1Z"/></svg>',
  FLAME: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2c.6 3.2-.6 4.6-2 6.2C8.3 10.2 7 11.8 7 14.2 7 17.4 9.2 20 12.2 20c3.2 0 5.4-2.4 5.4-5.4 0-1.9-.9-3.4-2-4.6-.6 1-1.3 1.6-2 1.9.5-2.6-.3-5.6-1.6-7.4-.5-.7-1-1.3-1-2.5Z" fill="#e8a33d"/><path d="M12 20c-1.7 0-3-1.3-3-3 0-1.9 1.4-2.8 2.2-4.2.5.9 1.1 1.4 1.8 2.1.7.7 1 .7 1 2.1 0 1.7-1.3 3-2 3Z" fill="#b1372c"/></svg>',
  IG: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
  TT: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-2.6v11.2a2.4 2.4 0 1 1-1.9-2.3V9.2A5 5 0 1 0 16.5 14V8.4c.9.8 2 1.3 3.3 1.3V7.1a3.3 3.3 0 0 1-3.3-3.3Z"/></svg>',
  FB: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.5-1.4h1.4V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5v7h3Z"/></svg>',
};

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%23120e0b'/%3E%3Cpath d='M12 4c.6 2.6-.5 3.7-1.7 5C9.2 10.2 8.2 11.5 8.2 13.4 8.2 16 10 18 12.2 18c2.6 0 4.4-2 4.4-4.4 0-1.6-.7-2.8-1.6-3.8-.5.8-1 1.3-1.6 1.6.4-2.1-.2-4.6-1.4-6.1Z' fill='%23e8a33d'/%3E%3C/svg%3E";

const NEWP = {
  grills: ["15060447","31249644","8250430","36958915"],
  oriental: ["9738983","36691304","6544376"],
  seafood: ["37642157","14786461","10895800","27277231","8351649"],
  burgers: ["27988502","5179783"],
  fried: ["36989868","28635476","39853099"],
  pizza: ["30948829","34474031","13062441","36178132"],
  coffee_hot: ["27860686","6747870"],
  desserts: ["18613262","18784859"],
  bakery: ["36238400","34565248"],
  juices: ["8215113","18071816","31823001"],
  icecream: ["7761650","38987559","38407689"],
  breakfast: ["34041969","566564","38081718"],
  mexican: ["18574183","14930613"],
  burrito: ["10027451"],
  sandwiches: ["5848057","5639682","24796900","39122376","18674114"],
  koshary: ["36691304","9738983","7491952"],
  crepe: ["12392915","19119979","39037870"],
  chinese: ["39999747","11905679","18500865","5531093","31637793","36388454","19141541"],
  sushi: ["36292349","4193752","11064614"],
  falafel: ["31064269","37941279","14774690"],
  steak: ["37080253","31587901","17138059"],
};
for (const k in NEWP) PHOTOS[k] = Array.from(new Set([...NEWP[k], ...(PHOTOS[k] || [])]));


function pickPhotos(cats, seed) {
  const out = [];
  for (const c of cats) {
    const pool = PHOTOS[c] || [];
    for (const id of pool) if (!out.includes(id)) out.push(id);
  }
  return out.slice(0, 6);
}

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function build(r, idx) {
  const fam = FAM[FAMILY_OF[r.cats[0]]];
  const B = esc(r.brand);
  const pal = PALETTES[r.pal % PALETTES.length];
  const area = r.area;
  const placeholders = r.placeholders === true;
  // sampleMenu: a placeholder page that still shows the category's example dishes,
  // with no prices and an explicit note that they are examples, not the real menu.
  const sampleMenu = r.sampleMenu === true;
  const place = r.street ? `${area} · ${r.street}` : area;
  // Real hours for this business when its listing gave them: [["كل يوم", "١٢:٠٠ ظ — ٢:٠٠ ص"], ...]
  const realHours = Array.isArray(r.hours) && r.hours.length ? r.hours : null;
  const tagline = placeholders ? `نموذج تجريبي لموقع ${B} في ${area}` : fam.tagline(area);
  const isLatin = /[A-Za-z]/.test(r.brand) && !/[\u0600-\u06FF]/.test(r.brand);
  const photos = (r.photos && r.photos.length) ? r.photos.slice(0, 6) : pickPhotos(r.cats, idx);
  const hero = photos[0];
  const waText = `أهلاً، عايز أطلب من ${B}`;
  // 20 + 1 + 9 digits is a mobile (WhatsApp can reach it); a shorter 20 + area code
  // number is a landline: show it and let people call, but never point WhatsApp at it.
  const rawPhone = String(r.phone || "").trim();
  const isMobile = /^201\d{9}$/.test(rawPhone);
  const isLandline = /^20[2-9]\d{7,8}$/.test(rawPhone);
  const hasPhone = isMobile || isLandline;
  const canWa = isMobile && r.wa !== false;
  const wa = canWa ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(waText)}` : "";
  const tel = hasPhone ? `tel:+${rawPhone}` : "";
  const phoneLocal = hasPhone ? rawPhone.replace(/^20/, "0") : "";
  const phoneDisp = isMobile
    ? phoneLocal.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3")
    : isLandline ? (phoneLocal.length === 10
        ? phoneLocal.replace(/^(0\d\d)(\d+)$/, "$1 $2")
        : phoneLocal.replace(/^(0\d)(\d+)$/, "$1 $2")) : "";

  const rawPhone2 = String(r.phone2 || "").trim();
  const phone2Ok = /^201\d{9}$/.test(rawPhone2) || /^20[2-9]\d{7,8}$/.test(rawPhone2);
  const phone2Disp = phone2Ok
    ? rawPhone2.replace(/^20/, "0").replace(/^(0\d{4})(\d{3})(\d{4})$/, "$1 $2 $3")
    : "";

  const tabs = r.cats.map((c, i) =>
    `<button class="tab" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}">${CATS[c].name}</button>`).join("\n        ");

  const panels = r.cats.map((c, i) => {
    const items = CATS[c].items.map((it) => {
      if (sampleMenu) return `          <li class="item"><div class="item-main"><h3>${it[0]}<span class="dots"></span></h3></div><div class="price na">—</div></li>`;
      const badge = it[3] ? ` <span class="badge">${it[3]}</span>` : "";
      return `          <li class="item"><div class="item-main"><h3>${it[0]}${badge}<span class="dots"></span></h3><p>${it[1]}</p></div><div class="price">${ar(it[2])}<small>ج.م</small></div></li>`;
    }).join("\n");
    return `      <div class="panel" id="panel-${i}" role="tabpanel" aria-labelledby="tab-${i}"${i ? " hidden" : ""}>\n        <ul class="menu-list">\n${items}\n        </ul>\n      </div>`;
  }).join("\n\n");

  const gallery = photos.slice(1, 6).map((id, i) => {
    // r.captions (optional) lines up with r.photos, so a gallery shot can be
    // labelled by what it actually shows instead of by menu tab order.
    const cap = (r.captions && r.captions[i + 1]) || CAPTIONS[r.cats[Math.min(i, r.cats.length - 1)]] || "من المطعم";
    return `        <figure class="shot"><img src="${img(id)}" alt="${cap}" loading="lazy" width="800" height="600"><figcaption>${cap}</figcaption></figure>`;
  }).join("\n");

  const facts = fam.facts(area).map(([k, t]) => `<span>${ICON[k] || ICON.STAR} ${t}</span>`).join("\n        ");
  const hrows = fam.hours.map(([a, b]) => `<div class="hrow"><b>${a}</b><span>${b}</span></div>`).join("\n        ");
  const social = r.social
    ? `<a href="https://www.instagram.com/${r.social}" target="_blank" rel="noopener" aria-label="إنستجرام">${ICON.IG}</a>`
    : `<a href="https://www.instagram.com/${r.slug}" target="_blank" rel="noopener" aria-label="إنستجرام">${ICON.IG}</a>`;

  const css = CSS
    .replace(/__INK__/g, pal.ink).replace(/__CREAM__/g, pal.cream).replace(/__CARD__/g, pal.card)
    .replace(/__ACC__/g, pal.accent).replace(/__ACC2__/g, pal.accent2).replace(/__LINE__/g, pal.line)
    .replace(/__BAR__/g, pal.bar || "rgba(18,14,11,.86)")
    .replace(/__BARLINE__/g, pal.barline || "rgba(232,163,61,.18)")
    .replace(/__CALLBG__/g, pal.callbg || "rgba(232,163,61,.14)")
    .replace(/__CALLLINE__/g, pal.callline || "rgba(232,163,61,.4)")
    .replace(/__BADGEBG__/g, pal.badgebg || "#fdece9")
    .replace(/__BADGELINE__/g, pal.badgeline || "#f6d3cd")
    .replace(/__NOTEBG__/g, pal.notebg || "#f6efe3")
    .replace(/__FOOTBG__/g, pal.footbg || "#100d0b");

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${B} | ${r.cl} في ${area}</title>
<meta name="description" content="${B} — ${tagline}${canWa ? " اطلب على واتساب في دقيقة." : ""}">
<meta name="theme-color" content="${pal.ink}">
<meta property="og:type" content="restaurant">
<meta property="og:title" content="${B} | ${r.cl}">
<meta property="og:description" content="${tagline}">
<meta property="og:image" content="${img(hero, 1200)}">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.pexels.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${img(hero, 1200)}" fetchpriority="high">
<style>${css}</style>
</head>
<body>

<header class="topbar" id="topbar">
  <div class="wrap topbar-in">
    <a class="brand" href="#top" aria-label="${B} - الرئيسية">
      ${ICON.FLAME}
      <span><b>${B}</b><small>${r.cl}</small></span>
    </a>
    ${hasPhone ? `<a class="call-btn" href="${tel}" aria-label="اتصل بالمطعم">${ICON.PHONE} اتصل</a>` : ""}
  </div>
</header>

<main id="top">
  <section class="hero">
    <img class="bg" src="${heroImg(hero)}" alt="${placeholders ? "صورة توضيحية" : `${CAPTIONS[r.cats[0]]} في ${B}`}" width="800" height="1200" fetchpriority="high" decoding="async">
    <div class="wrap hero-in">
      <span class="kicker"><span class="dot"></span> ${placeholders ? `${r.cl} · ${area}` : fam.kicker(area)}</span>
      <h1 class="${r.brand.length > 15 ? "xl" : r.brand.length > 11 ? "lg" : ""}${isLatin ? " lat" : ""}"${isLatin ? ' dir="ltr"' : ""}>${B}</h1>
      <p class="tag">${tagline}</p>
      <div class="hero-cta">
        ${canWa ? `<a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${ICON.WA} اطلب على واتساب</a>
        <a class="btn btn-ghost" href="#menu">شوف المنيو</a>`
        : hasPhone ? `<a class="btn btn-wa" href="${tel}">${ICON.PHONE} اتصل بينا</a>
        <a class="btn btn-ghost" href="#menu">شوف المنيو</a>`
        : `<a class="btn btn-wa" href="#menu">شوف المنيو</a>`}
      </div>
      ${placeholders ? "" : `<div class="hero-facts">
        ${facts}
      </div>`}
    </div>
  </section>

  <section id="menu">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">المنيو</div>
        <h2>${placeholders ? (sampleMenu ? "المنيو" : "المنيو والأسعار") : fam.menuhead}</h2>
        <p>${placeholders ? (sampleMenu ? "دي أصناف الفئة بشكل مبدئي، مش منيو المحل. المنيو والأسعار الحقيقية لسه مش معانا." : "المنيو والأسعار لسه مش متاحة في النسخة التجريبية.") : fam.menusub}</p>
      </div>
      ${placeholders && !sampleMenu ? "" : `<div class="tabs" role="tablist" aria-label="أقسام المنيو">
        ${tabs}
      </div>

${panels}

      <p class="menu-note">${sampleMenu ? `<b>الأصناف دي أمثلة</b> — مش منيو ${B} الحقيقي، وبدون أسعار. أول ما نوصلنا المنيو والأسعار بنحطها هنا بالكامل.` : `<b>المنيو ده نموذج تجريبي</b> — الأصناف والأسعار معمولة كنموذج، وأول ما نستلم منيو ${B} الحقيقي بنستبدله بالكامل.`}</p>`}
    </div>
  </section>

  <section id="gallery">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">صور</div>
        <h2>${placeholders ? "صور توضيحية" : fam.galhead}</h2>
      </div>
      <div class="gallery">
${gallery}
      </div>
    </div>
  </section>

  <section class="hours" id="hours">
    <div class="wrap">
      <div>
        <div class="sec-head">
          <div class="eyebrow">مواعيد العمل</div>
          <h2>${placeholders ? (sampleMenu ? "مواعيد العمل" : "المواعيد لسه مش متاحة") : fam.hourshead}</h2>
        </div>
        ${placeholders ? "" : `<span class="status open" id="status"><span class="dot"></span> <span id="status-text">مفتوح دلوقتي</span></span>`}
      </div>
      ${placeholders ? (realHours ? `<div class="hours-card">
        ${realHours.map(([a, b]) => `<div class="hrow"><b>${a}</b><span>${b}</span></div>`).join("\n        ")}
      </div>
      <p class="hours-note">المواعيد دي من صفحة ${B} على الخريطة، وأي تغيير فيها بنحدّثه.</p>` : sampleMenu ? `<div class="hours-card">
        <div class="hrow"><b>السبت — الخميس</b><span>لسه مش متأكدين</span></div>
        <div class="hrow"><b>الجمعة</b><span>لسه مش متأكدين</span></div>
      </div>
      <p class="hours-note"><b>المواعيد مش متأكدة</b> — أول ما توصلنا مواعيد ${B} الحقيقية بنحطها هنا.</p>` : "") : `<div class="hours-card">
        ${hrows}
      </div>
      <p class="hours-note"><b>المواعيد دي نموذج تجريبي</b> — أول ما توصلنا مواعيدكم الحقيقية بنحدّثها، وشارة «مفتوح دلوقتي» بتشتغل عليها.</p>`}
    </div>
  </section>

  <section id="location">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">مكاننا</div>
        <h2>${placeholders ? "المنطقة" : fam.loch}</h2>
      </div>
      <div class="loc">
        <div class="loc-card">
          <div class="loc-line">${ICON.PIN}<div><b>${B}</b><span>${place}</span></div></div>
          ${hasPhone ? `<div class="loc-line">${ICON.PHONE}<div><b dir="ltr">${phoneDisp}</b><span>${canWa ? "للحجز والطلب — واتساب متاح" : "للحجز والطلب — اتصال"}</span></div></div>` : ""}
          ${phone2Disp ? `<a class="loc-line" href="tel:+${rawPhone2}">${ICON.PHONE}<div><b dir="ltr">${phone2Disp}</b><span>رقم تاني — اتصال</span></div></a>` : ""}
          ${r.social ? `<a class="loc-line" href="https://www.instagram.com/${r.social}" target="_blank" rel="noopener">${ICON.IG}<div><b dir="ltr">@${r.social}</b><span>إنستجرام</span></div></a>` : ""}
          <div class="loc-actions">
            <a class="btn btn-dark" href="https://maps.google.com/?q=${encodeURIComponent(r.brand + " " + area)}" target="_blank" rel="noopener">الاتجاهات على الخريطة</a>
            ${hasPhone ? `<a class="btn btn-outline" href="${tel}">اتصل بينا</a>` : ""}
          </div>
        </div>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap foot-in">
    <div class="foot-brand">${ICON.FLAME} ${B}</div>
    <div class="socials">
      ${placeholders && !r.social ? "" : social}
      ${canWa ? `<a href="${wa}" target="_blank" rel="noopener" aria-label="واتساب">${ICON.WA}</a>` : ""}
    </div>
    <div class="foot-note">
      ${place}${hasPhone ? " · " + phoneDisp : ""}<br>
      ${placeholders ? `صفحة تجريبية لـ ${B}. الصور للتوضيح وليست صور المكان.` : `صفحة تجريبية اتعملت مخصوص لـ ${B} — المنيو والصور نماذج للتوضيح وبتتبدل بصور المطعم الحقيقية.`}
    </div>
  </div>
</footer>

${canWa ? `<a class="fab" id="wa" href="${wa}" target="_blank" rel="noopener" aria-label="اطلب على واتساب">${ICON.WA} اطلب على واتساب</a>`
: hasPhone ? `<a class="fab" id="wa" href="${tel}" aria-label="اتصل بينا" style="background:var(--ink);color:var(--amber)">${ICON.PHONE} اتصل بينا</a>` : ""}

<script>
(function(){
  var tabs = document.querySelectorAll('.tab');
  Array.prototype.forEach.call(tabs, function(tab){
    tab.addEventListener('click', function(){
      Array.prototype.forEach.call(tabs, function(t){
        t.setAttribute('aria-selected','false');
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = true;
      });
      tab.setAttribute('aria-selected','true');
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = false;
    });
  });
  var bar = document.getElementById('topbar');
  var onScroll = function(){
    if (window.scrollY > 8) bar.classList.add('scrolled');
    else bar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  ${placeholders ? "" : `var FROM = ${fam.openFrom}, TO = ${fam.openTo};
  var now = new Date();
  var mins = now.getHours() * 60 + now.getMinutes();
  var open = FROM <= TO ? (mins >= FROM && mins < TO) : (mins >= FROM || mins < TO);
  var st = document.getElementById('status'), stx = document.getElementById('status-text');
  if (st && stx) {
    st.className = 'status ' + (open ? 'open' : 'closed');
    stx.textContent = open ? ${JSON.stringify(fam.openText)} : ${JSON.stringify(fam.closedText)};
  }`}
})();
</script>
<script>
(function(){try{
  var secs=[].slice.call(document.querySelectorAll('main > section:not(.hero)'));
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  secs.forEach(function(x){x.classList.add('reveal')});
  var io=new IntersectionObserver(function(en){
    en.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.08, rootMargin:'0px 0px -30px 0px'});
  secs.forEach(function(x){io.observe(x)});
}catch(e){}})();
</script>
</body>
</html>
`;
}

const RESTAURANTS = JSON.parse(fs.readFileSync(path.join(ROOT, "demos", "restaurants.json"), "utf8"));
fs.mkdirSync(path.join(OUT, "demos"), { recursive: true });
let n = 0;
RESTAURANTS.forEach((r, i) => {
  const dir = path.join(OUT, "demos", r.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), build(r, i), "utf8");
  n++;
});
// index of all demos, handy for the user to browse them
const links = RESTAURANTS.map((r) => `<li><a href="demos/${r.slug}/">${esc(r.brand)}</a> — ${r.cl} · ${r.area}</li>`).join("\n");
fs.writeFileSync(path.join(OUT, "demos", "index.html"),
  `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>الديمو</title><body style="font-family:system-ui;padding:24px;line-height:2"><h1>ديمو المطاعم</h1><ul>${links}</ul>
</body></html>`, "utf8");
console.log(`generated ${n} demos into ${OUT}/demos`);
