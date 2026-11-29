import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "state.json");

const NAMES = ["Aanya","Rohan","Meera","Kabir","Isha","Arjun","Diya","Vihaan","Riya","Aarav","Sana","Neil","Tara","Dev","Kiara","Rahul","Naina","Veer","Anika","Ishaan","Myra","Karan","Zoya","Aditya","Pooja","Sameer","Tanvi","Yash","Ritika","Om"];
const PLACES = ["IIT Bombay","Pune","Nashik","COEP Pune","Mumbai","SPPU","Delhi University","Bangalore","VJTI Mumbai","Goa"];
const BIOS = ["Chai over coffee, always.","Looking for someone to split fries with.","Weekend trekker, weekday coder.","Bad at texting, great at memes.","Will beat you at Mario Kart.","Film buff. Ask me my top 5.","Gym in the morning, biryani at night.","Guitar, books, and long walks.","Startup nerd who loves street food.","Professional overthinker."];
const INTERESTS = ["Music","Trekking","Coding","Movies","Cricket","Books","Travel","Photography","Gaming","Cooking","Fitness","Art","Anime","Dance"];


function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const r = rng(42);
const pick = (arr) => arr[Math.floor(r() * arr.length)];


const ALL = NAMES.map((name, i) => ({
  id: `p${i + 1}`,
  name,
  age: 19 + Math.floor(r() * 9),
  photo: `https://picsum.photos/seed/coy-${i + 1}/600/800`,
  bio: pick(BIOS),
  place: pick(PLACES),
  interests: [...INTERESTS].sort(() => r() - 0.5).slice(0, 3),
  likesYou: i % 3 === 0, 
}));

const publicProfile = ({ likesYou, ...rest }) => rest; 


const r2 = rng(7);
const ORDER = [...ALL].sort(() => r2() - 0.5).map((p) => p.id);

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return { swipes: {}, matches: [] };
  }
}
function save(state) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE + ".tmp", JSON.stringify(state, null, 2));
  fs.renameSync(FILE + ".tmp", FILE); // atomic write
}

export function getFeed() {
  const { swipes } = load();
  return ORDER.filter((id) => !swipes[id]).map((id) => publicProfile(ALL.find((p) => p.id === id)));
}

export function recordSwipe(profileId, direction) {
  const profile = ALL.find((p) => p.id === profileId);
  if (!profile) return { error: "Unknown profile", status: 404 };
  if (!["like", "pass"].includes(direction)) return { error: "direction must be 'like' or 'pass'", status: 400 };

  const state = load();
 
  if (state.swipes[profileId]) {
    return { match: false, alreadySwiped: true };
  }
  state.swipes[profileId] = direction;


  const isMatch = direction === "like" && profile.likesYou;
  if (isMatch) state.matches.push({ id: profileId, at: new Date().toISOString() });
  save(state);

  return { match: isMatch, profile: isMatch ? publicProfile(profile) : undefined };
}

export function getMatches() {
  return load().matches.map((m) => ({ ...publicProfile(ALL.find((p) => p.id === m.id)), matchedAt: m.at }));
}
