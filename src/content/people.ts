export type Credit = {
  event: string;
  year?: string;
  /** The named edition, where the poster gives one instead of a year. */
  edition?: string;
  role: string;
};

export type Group = "cap" | "tab" | "oc" | "senior" | "advisor";

export type Person = {
  slug: string;
  name: string;
  group: Group;
  role: string;
  country?: string;
  region?: string;
  photo?: string;
  affiliation?: string;
  /** A short paragraph, for people whose record is not a list of tournaments. */
  bio?: string;
  credits: Credit[];
};

export const groupLabel: Record<Group, string> = {
  cap: "Chief Adjudication Panel",
  tab: "Tabulation team",
  oc: "Organising committee",
  senior: "Senior advisor",
  advisor: "Regional advisor",
};

export const people: Person[] = [
  {
    slug: "ally-pitt",
    name: "Ally Pitt",
    group: "cap",
    role: "Chief Adjudicator",
    country: "Australia",
    region: "Oceania",
    photo: "ally-pitt",
    bio: "Ally has spoken in and chaired two consecutive Australasian Championship Grand Finals. A dedicated Australian and regional debater, she has served as the Chief Adjudicator of the Australian Nationals and the Australian Women & Gender Minorities Debating Championship, and broken at the World Universities Debating Championships as both a speaker and a judge. She studied at the Australian National University and is pursuing a PhD in Switzerland.",
    credits: [
      { event: "australs", year: "2026", role: "Open Grand Finals Chair" },
      { event: "australs", year: "2025", role: "Grand Finalist, 3rd Best Speaker" },
      { event: "easters", year: "2025", role: "Champion, Best Speaker" },
      { event: "wudc", year: "2024", role: "Quarter Finals Judge" },
      { event: "wudc", year: "2022", role: "Quarter Finalist" },
    ],
  },
  {
    slug: "pranav-kagalkar",
    name: "Pranav Kagalkar",
    group: "cap",
    role: "Chief Adjudicator",
    country: "India",
    region: "South Asia",
    photo: "pranav-kagalkar",
    bio: "Pranav is a lawyer and a Master in Public Policy Scholar at the National University of Singapore. He was a Deputy Chief Adjudicator at the World Universities Debating Championship 2025, the first Indian ever appointed to its Chief Adjudication Panel in the championship's 45-year history. He has judged four World Universities Debating Championship Finals, three Australs Finals and two Asian British Parliamentary Championship Finals, and chaired two Asian Debating Championship Finals. He was also a Deputy Chief Adjudicator at the Asian British Parliamentary Championship 2022.",
    credits: [
      { event: "wudc", year: "2025", role: "Deputy Chief Adjudicator" },
      { event: "abp", year: "2022", role: "Deputy Chief Adjudicator" },
      { event: "wudc", year: "2021", role: "Finals Judge" },
      { event: "wudc", year: "2022", role: "Finals Judge" },
      { event: "wudc", year: "2023", role: "Finals Judge" },
      { event: "wudc", year: "2026", role: "Finals Judge" },
      { event: "uadc", year: "2023", role: "Finals Chair" },
      { event: "uadc", year: "2025", role: "Finals Chair" },
      { event: "australs", year: "2021", role: "Finals Judge (two finals)" },
      { event: "australs", year: "2025", role: "Finals Judge" },
      { event: "abp", year: "2023", role: "Finals Judge" },
      { event: "abp", year: "2025", role: "Finals Judge" },
    ],
  },
  {
    slug: "sunghyun-park",
    name: "Sunghyun Park",
    group: "cap",
    role: "Chief Adjudicator",
    country: "South Korea",
    region: "North East Asia",
    photo: "sunghyun-park",
    bio: "Sunghyun is a student of Anthropology and Educational Policy at Seoul National University. He was 3rd best EFL Speaker at WUDC 2026. He also served as the Chief Adjudicator at the Asian British Parliamentary Championship 2025 and the North East Asian Debating Championship 2024.",
    credits: [
      { event: "abp", year: "2025", role: "Chief Adjudicator" },
      { event: "neadc", year: "2024", role: "Chief Adjudicator" },
      { event: "abp", year: "2024", role: "EFL Finals Chair, 2nd Best Judge" },
      { event: "australs", year: "2025", role: "Open Grand Finals Panel, 7th Best Judge" },
      { event: "wudc", year: "2025", role: "ESL Semis Judge" },
      { event: "wudc", year: "2026", role: "Open Break, 3rd Best EFL Speaker" },
    ],
  },
  {
    slug: "jemma-griffin",
    name: "Jemma Griffin",
    group: "tab",
    role: "Tab Director",
    country: "Australia",
    region: "Oceania",
    photo: "jemma-griffin",
    bio: "Jemma has served as Director of Tabulation at the Australasian Debating Championships in 2026, on the Tabulation Team for Australs in 2024 and 2025, on the Tabulation Team for the World Universities Debating Championship in 2026 and 2027, and at the Easters Debating Championship in 2025 and 2026.",
    credits: [
      { event: "australs", year: "2026", role: "Tab Director" },
      { event: "australs", year: "2024", role: "Tab Team" },
      { event: "australs", year: "2025", role: "Tab Team" },
      { event: "wudc", year: "2026", role: "Tab Team" },
      { event: "wudc", year: "2027", role: "Tab Team" },
      { event: "easters", year: "2025", role: "Tab Director" },
      { event: "easters", year: "2026", role: "Tab Director" },
    ],
  },
  {
    slug: "pranjal-singla",
    name: "Pranjal Singla",
    group: "tab",
    role: "Deputy Tab Director",
    country: "India",
    region: "South Asia",
    photo: "pranjal-singla",
    bio: "Pranjal graduated from Delhi Technological University with a degree in Information Technology in 2024 and currently works as a Software Engineer in the Capital Markets sector. She has managed tabulation of records and results at over 15 tournaments and was an ESL Semi-Finalist at the Nepal Australs Debating Championship 2021.",
    credits: [
      { event: "nalsar", year: "2024", role: "Tab Director" },
      { event: "cupd", year: "2024", role: "Tab Director" },
      { event: "delhi-debate-open", year: "2024", role: "Tab Director" },
      { event: "delhi-debate-open", year: "2025", role: "Tab Director" },
      { event: "australs", year: "2021", edition: "Nepal", role: "ESL Semi Finalist" },
      { event: "uadc", year: "2022", edition: "Malaysia", role: "Open Double Octofinalist" },
    ],
  },
  {
    slug: "v-sayiram",
    name: "V. Sayiram",
    group: "oc",
    role: "Convenor",
    country: "India",
    region: "South Asia",
    photo: "v-sayiram",
    bio: "V Sayiram graduated from Delhi Technological University in 2024 with a degree in Electrical Engineering. On graduating, he joined Boston Consulting Group, where he spent two years as a Research Associate in the Operations practice, working for some of India's largest public and private-sector clients. He served as Deputy Chief Adjudicator at the Asian British Parliamentary Championship 2025 in Kuantan and was a Semifinalist (ESL) at the Panama World Universities Debating Championships.",
    credits: [
      { event: "abp", edition: "Kuantan", role: "Deputy Chief Adjudicator" },
      { event: "wudc", edition: "Panama", role: "ESL Semifinalist" },
      { event: "india-pre-wudc-fundraiser", year: "2023", role: "Org Team" },
      { event: "the-delhi-debate", year: "2024", role: "Org Team" },
      { event: "dtu-pd", year: "2023", role: "Org Team" },
    ],
  },
  {
    slug: "krishnatara-senthil-kumar",
    name: "Krishnatara Senthil Kumar",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    affiliation: "Debate Secretary, NUALS",
    photo: "krishnatara-senthil-kumar",
    bio: "Tara is a 4th year Law Student focusing on Humanitarian and Environmental law. She has been a part of Organising Committees for 35+ events, and she dabbles in freelance graphic design frequently. She has served as the Debating Secretary at her college, co-convened the 10th edition of the flagship debate tournament of her college, and has qualified at the NLS Parliamentary Debate Tournament, PES Parliamentary Debate Tournament, and placed in the top 10 speakers at multiple other debating tournaments.",
    credits: [
      { event: "nuals-pd", year: "2026", role: "Co-Convenor" },
      { event: "nls-pd", year: "2024", role: "Quarter-Finalist" },
    ],
  },
  {
    slug: "rajat-mukherjee",
    name: "Rajat Mukherjee",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    photo: "rajat-mukherjee",
    bio: "Rajat is a final-year B.Tech CSE student working as a Talent Acquisition Consultant in Bangalore. He has convened 5+ international tournaments, including East India Pre-Worlds and East India Pre-ABP. His debating achievements include winning NIT Durgapur Debate Tournament in 2026 and finishing as runner-up at Heritage Debate Tournament 2026, alongside several other accolades.",
    credits: [
      { event: "east-india-pre-abp", year: "2026", role: "Convenor" },
      { event: "east-india-pre-wudc", year: "2025", role: "Co-Convenor" },
      { event: "nitd-pd", year: "2026", role: "Open Champion" },
    ],
  },
  {
    slug: "vani-bhardwaj",
    name: "Vani Bhardwaj",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    photo: "vani-bhardwaj",
    bio: "Vani is an advocate based in New Delhi and a graduate of Dr. RMLNLU, Lucknow. They have organised five editions of the flagship RML Parliamentary Debate Tournament, and have also served as a Quarterfinals judge at the Malaysia Asian British Parliamentary Championship 2026 and judged the ESL Finals Panel at the Australian Women & Gender Minorities Debating Championship 2025.",
    credits: [
      { event: "abp", year: "2025", role: "Quarter-Finals Panellist" },
      { event: "awgmdc", year: "2025", role: "ESL Finals Panellist" },
      { event: "rmlpd", edition: "X–XIV", role: "Org Comm" },
    ],
  },
  {
    slug: "vansh-chadha",
    name: "Vansh Chadha",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    photo: "vansh-chadha",
    bio: "Vansh is a graduate in Electronics and Communication Engineering from Delhi Technological University. He was a Grand Finalist and Asia's 5th Best Speaker at the Asian British Parliamentary Debate Championship 2025. He has also been on the Chief Adjudication Teams of the Australs Debate Championship 2026 and the Guangzhou Asian Debating Championship 2025.",
    credits: [
      { event: "australs", year: "2026", role: "Deputy Chief Adjudicator" },
      { event: "uadc", year: "2025", role: "Deputy Chief Adjudicator" },
      { event: "dtu-pd", year: "2023", role: "Convenor" },
    ],
  },
  {
    slug: "shivangi-sharma",
    name: "Shivangi Sharma",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    photo: "shivangi-sharma-2",
    bio: "Shivangi is a corporate lawyer based in New Delhi, working in Banking, Finance and M&A. She has served as a Deputy Core Adjudicator at the NALSAR Debate Championship 2026, one of India's largest debating tournaments, and currently serves as the Chairperson of the Indian Women & Gender Minorities Council. She has a range of credentials as a speaker and judge at national and international tournaments, including being an ESL Finalist at the IIT Bombay Debate 2024. She has also organised five tournaments, online and offline, hosting people across India and Asia.",
    credits: [],
  },
  {
    slug: "garvit-gosain",
    name: "Garvit Gosain",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    photo: "garvit-gosain",
    bio: "Garvit is an engineer by trade with a degree in Computer Science from Vellore Institute of Technology. He was part of the team that won the Asian Championship 2026 in Bali. He currently works in the Capital Markets Technology sector as a product manager.",
    credits: [],
  },
  {
    slug: "sanjyot",
    name: "Sanjyot Umbrajkar",
    group: "oc",
    role: "Organising Committee",
    country: "India",
    region: "South Asia",
    affiliation: "Government Law College, Mumbai",
    photo: "sanjyot",
    bio: "Sanjyot is a penultimate-year law student at Government Law College, Mumbai, with a Diploma in Cyber Law. She has served as Deputy Core Adjudicator at the 14th RML Parliamentary Debate 2026, and has a variety of credentials as a speaker and a judge at national and international tournaments, including reaching the Open Semifinals as a Judge at the Bangkok Australasian Women & Gender Minorities Debating Championship 2026. She has also organised several national and international tournaments.",
    credits: [],
  },
  {
    slug: "anjali",
    name: "Anjali Tiwary",
    group: "senior",
    role: "Senior Advisor",
    photo: "anjali",
    bio: "An EdTech entrepreneur with more than twenty years in strategy, digital transformation and consulting. She has held leadership roles at GE Capital, Genpact and in the Future Skills ecosystem, and has organised many large tournaments.",
    credits: [],
  },
  {
    slug: "kamal",
    name: "Kamal Kashyap",
    group: "senior",
    role: "Senior Advisor",
    photo: "kamal",
    bio: "Co-founder of the Indian Debating League, with a decade in EdTech. He has pushed for debating to be taught to every student, and has supported Indian teams at the major international tournaments.",
    credits: [],
  },
];

/** Names, countries and records as printed in the bid document's advisor pages. */
const advisors: { name: string; country: string; region: string; affiliation?: string; credits: Credit[] }[] = [
  {
    name: "Aayana Rai Bhojani",
    country: "India",
    region: "South Asia",
    credits: [
      { event: "abp", year: "2023", role: "Deputy Chief Adjudicator" },
      { event: "wudc", year: "2022", role: "Octofinalist" },
    ],
  },
  {
    name: "Daniel Victor",
    country: "Sri Lanka",
    region: "South Asia",
    affiliation: "President, Debaters\u2019 Council of Sri Lanka",
    credits: [
      { event: "wsdc-asia-pacific", year: "2024", role: "Breaking Adjudicator" },
    ],
  },
  {
    name: "Sajid Asbat Khandaker",
    country: "Bangladesh",
    region: "South Asia",
    credits: [
      { event: "wudc", year: "2027", role: "Chief Adjudicator" },
      { event: "wudc", year: "2022", role: "Champion" },
    ],
  },
  {
    name: "Srijan Poudel",
    country: "Nepal",
    region: "South Asia",
    credits: [
      { event: "australs", year: "2022", role: "Deputy Chief Adjudicator" },
      { event: "uadc", year: "2022", role: "Finalist" },
    ],
  },
  {
    name: "Bea Legaspi",
    country: "Philippines",
    region: "South East Asia",
    credits: [
      { event: "australs", year: "2024", role: "Chief Adjudicator" },
      { event: "australs", year: "2022", role: "Finalist" },
    ],
  },
  {
    name: "Ian Dylan Chai",
    country: "Malaysia / Singapore",
    region: "South East Asia",
    credits: [
      { event: "uadc", year: "2025", role: "Champion" },
      { event: "wudc", year: "2026", role: "Quarter-Finalist" },
    ],
  },
  {
    name: "Patrick Cheang",
    country: "Malaysia",
    region: "South East Asia",
    credits: [
      { event: "uadc", year: "2026", role: "4th Best Judge" },
      { event: "uadc", year: "2021", role: "Champion" },
    ],
  },
  {
    name: "Tengku Omar",
    country: "Indonesia",
    region: "South East Asia",
    credits: [
      { event: "australs", year: "2023", role: "Deputy Chief Adjudicator" },
      { event: "abp", year: "2022", role: "Deputy Chief Adjudicator" },
    ],
  },
  {
    name: "Vũ Anh Tuấn",
    country: "Vietnam",
    region: "South East Asia",
    credits: [
      { event: "wsdc", year: "2023", role: "Convenor" },
      { event: "wudc", year: "2024", role: "Tab Director" },
    ],
  },
  {
    name: "Donner Tang",
    country: "Macau",
    region: "North East Asia",
    credits: [
      { event: "neadc", year: "2023", role: "Finalist" },
      { event: "uadc", year: "2025", role: "Finals Judge" },
    ],
  },
  {
    name: "Minami Matsushima",
    country: "Japan",
    region: "North East Asia",
    credits: [
      { event: "australs", year: "2026", role: "Chief Adjudicator" },
      { event: "australs", year: "2024", role: "Finals Chair" },
    ],
  },
  {
    name: "Ricky Jin",
    country: "China",
    region: "North East Asia",
    credits: [
      { event: "uadc", year: "2026", role: "Deputy Chief Adjudicator" },
      { event: "abp", year: "2023", role: "Finalist" },
    ],
  },
  {
    name: "Youngwoo Park",
    country: "South Korea",
    region: "North East Asia",
    credits: [
      { event: "wudc", year: "2027", role: "Deputy Chief Adjudicator" },
      { event: "australs", year: "2024", role: "Deputy Chief Adjudicator" },
    ],
  },
  {
    name: "Aisha O'Malley",
    country: "New Zealand",
    region: "Oceania",
    credits: [
      { event: "australs", year: "2025", role: "Chief Adjudicator" },
      { event: "nz-3v3", year: "2023", role: "Champion" },
    ],
  },
  {
    name: "Jordyn Gibson",
    country: "Australia",
    region: "Oceania",
    credits: [
      { event: "australs", year: "2026", role: "Chief Adjudicator" },
      { event: "wudc", year: "2026", role: "Quarter-Finalist" },
    ],
  },
  {
    name: "Kat Cheng",
    country: "Australia",
    region: "Oceania",
    credits: [
      { event: "wudc", year: "2025", role: "Deputy Chief Adjudicator" },
      { event: "australs", year: "2022", role: "Deputy Chief Adjudicator" },
    ],
  },
  {
    name: "Jane Mentzinger",
    country: "USA",
    region: "Beyond Australasia",
    credits: [
      { event: "wudc", year: "2027", role: "Chief Adjudicator" },
      { event: "wudc", year: "2025", role: "Deputy Chief Adjudicator" },
    ],
  },
  {
    name: "Juanita Hincapié Restrepo",
    country: "Colombia",
    region: "Beyond Australasia",
    credits: [
      { event: "wudc", year: "2025", role: "Chief Adjudicator" },
      { event: "wudc", year: "2022", role: "Deputy Chief Adjudicator" },
    ],
  },
  {
    name: "Marta Vasić",
    country: "Serbia",
    region: "Beyond Australasia",
    credits: [
      { event: "wudc", year: "2026", role: "Chief Adjudicator" },
      { event: "wudc", year: "2025", role: "Deputy Chief Adjudicator" },
    ],
  },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

for (const a of advisors) {
  const slug = slugify(a.name);
  people.push({ ...a, slug, group: "advisor", role: "Regional Advisor", photo: slug });
}

export const personBySlug = Object.fromEntries(people.map((p) => [p.slug, p]));

export const regions = [
  "South Asia",
  "South East Asia",
  "North East Asia",
  "Oceania",
  "Beyond Australasia",
];

/** Everyone who holds a credit at a given tournament, newest year first. */
export function peopleAtEvent(slug: string) {
  return people
    .flatMap((p) => p.credits.filter((c) => c.event === slug).map((c) => ({ person: p, credit: c })))
    .sort((a, b) => (b.credit.year ?? "0").localeCompare(a.credit.year ?? "0"));
}

export const creditCount = people.reduce((n, p) => n + p.credits.length, 0);
