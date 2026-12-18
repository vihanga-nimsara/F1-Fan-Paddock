/* Blog tags + categories.
   Every story gets one category (used for filtering) and up to three tags
   (drivers, teams, circuits, language) derived from its own text. No schema
   change needed: the rules run over title + excerpt at render time. */

export type TagSet = { category: string; tags: string[] };

const SINHALA = /[\u0D80-\u0DFF]/;

const TEAMS: [RegExp, string][] = [
  [/red\s*bull|verstappen|hadjar/i, "Red Bull"],
  [/ferrari|leclerc|hamilton/i, "Ferrari"],
  [/mclaren|norris|piastri/i, "McLaren"],
  [/mercedes|russell|antonelli/i, "Mercedes"],
  [/aston\s*martin|alonso|stroll/i, "Aston Martin"],
  [/williams|sainz|albon/i, "Williams"],
  [/alpine|gasly|colapinto/i, "Alpine"],
  [/haas|ocon|bearman/i, "Haas"],
  [/sauber|audi|hulkenberg|bortoleto/i, "Sauber"],
  [/racing\s*bulls|lawson|lindblad/i, "Racing Bulls"],
];

const CIRCUITS: [RegExp, string][] = [
  [/monaco|monte\s*carlo/i, "Monaco"],
  [/monza|italian\s*gp/i, "Monza"],
  [/silverstone|british\s*gp/i, "Silverstone"],
  [/spa|belgian\s*gp/i, "Spa"],
  [/abu\s*dhabi|yas\s*marina/i, "Abu Dhabi"],
  [/qatar|losail|lusail/i, "Qatar"],
  [/las\s*vegas/i, "Las Vegas"],
  [/interlagos|brazil/i, "Interlagos"],
  [/suzuka|japan/i, "Suzuka"],
  [/bahrain/i, "Bahrain"],
  [/jeddah|saudi/i, "Jeddah"],
  [/miami/i, "Miami"],
  [/canada|montreal/i, "Montréal"],
  [/austria|spielberg/i, "Austria"],
  [/hungaroring|hungary/i, "Hungary"],
  [/zandvoort|dutch/i, "Zandvoort"],
  [/baku|azerbaijan/i, "Baku"],
  [/singapore|marina\s*bay/i, "Singapore"],
  [/mexico|hermanos\s*rodriguez/i, "Mexico"],
  [/austin|cota|united\s*states/i, "Austin"],
  [/le\s*mans/i, "Le Mans"],
];

const PEOPLE: [RegExp, string][] = [
  [/senna/i, "Senna"],
  [/schumacher/i, "Schumacher"],
  [/prost/i, "Prost"],
  [/lauda/i, "Lauda"],
  [/hunt/i, "Hunt"],
  [/newey/i, "Newey"],
];

const CATEGORY_RULES: [RegExp, string][] = [
  [/recap|report|race\s*day|grand\s*prix|gp\b|podiu|qualif/i, "Race Report"],
  [/analysis|decode|explain|how\s|why\s|guide|zero|rules|regulation/i, "Analysis"],
  [/history|senna|schumacher|legend|story\s*of|retro|mp4/i, "History"],
  [/tech|engine|aero|upgrade|car\b|power\s*unit/i, "Tech"],
  [/review|rating|rank|top\s*\d/i, "Review"],
  [/vlog|podcast|ep\s*\d|episode/i, "Vlog"],
];

export function getTags(title: string, excerpt = ""): TagSet {
  const text = `${title} ${excerpt}`;

  let category = "Paddock";
  for (const [re, name] of CATEGORY_RULES) {
    if (re.test(text)) {
      category = name;
      break;
    }
  }

  const tags: string[] = [];
  if (SINHALA.test(text)) tags.push("සිංහල");

  for (const [re, name] of TEAMS) {
    if (re.test(text) && !tags.includes(name)) tags.push(name);
  }
  for (const [re, name] of CIRCUITS) {
    if (re.test(text) && !tags.includes(name)) tags.push(name);
  }
  for (const [re, name] of PEOPLE) {
    if (re.test(text) && !tags.includes(name)) tags.push(name);
  }

  return { category, tags: tags.slice(0, 3) };
}

/* Stable ordering for the filter row on /stories. */
export const CATEGORY_ORDER = [
  "Race Report",
  "Analysis",
  "History",
  "Tech",
  "Review",
  "Vlog",
  "Paddock",
];
