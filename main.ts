// The 2 AM Fridge Excuse — one line, under 15 words (<= 14), <= 120 chars.
// Method: 28 candidates across 5 families, each with a declared word count
// that the script re-counts and verifies, scored on 5 axes, run through a
// seeded pairwise tournament, with compression variants of the finalists
// also script-verified. The champion is validated, then written out.
// Node >= 22, zero dependencies. Run: node main.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family =
  | "inventory-camera" // scan / footage as evidence against the owner
  | "app-autoorder" // notifications, auto-order, PIN, lock
  | "judging-owner" // passive-aggressive assistant keeping receipts
  | "cover-up" // fridge denies everything, snacks fled / lawyered up
  | "existential"; // relationship, boundaries, the light as witness

interface Candidate {
  id: number;
  family: Family;
  text: string;
  words: number; // declared; verified against a recount below
  // 5 axes, each 0-10. Judging is pairwise: how hard it lands, fresh idea,
  // fridge has its own voice, every word earns its place — plus how
  // specifically smart-fridge (not any appliance) the line is.
  land: number;
  fresh: number;
  voice: number;
  economy: number;
  specific: number;
}

const CANDIDATES: Candidate[] = [
  // --- inventory-camera ---
  { id: 1, family: "inventory-camera", words: 14, land: 7, fresh: 6, voice: 8, economy: 6, specific: 10,
    text: "Inventory scan complete: zero snacks, one culprit, and my camera saw you at midnight." },
  { id: 2, family: "inventory-camera", words: 12, land: 9, fresh: 9, voice: 9, economy: 9, specific: 8,
    text: "Camera saw your midnight raid. I'm not empty; I'm a crime scene." },
  { id: 3, family: "inventory-camera", words: 14, land: 8, fresh: 7, voice: 9, economy: 7, specific: 9,
    text: "I checked inventory, camera, and conscience: you ate them, then asked me to lie." },
  { id: 4, family: "inventory-camera", words: 13, land: 8, fresh: 8, voice: 8, economy: 8, specific: 8,
    text: "Snacks: zero. Camera footage: you, twice. My official excuse? I'm in witness protection." },
  { id: 5, family: "inventory-camera", words: 14, land: 8, fresh: 8, voice: 9, economy: 7, specific: 9,
    text: "Inventory says zero. Camera says you. I say we're both pretending this is hunger." },
  { id: 6, family: "inventory-camera", words: 11, land: 7, fresh: 7, voice: 8, economy: 9, specific: 8,
    text: "I scanned everything twice: no snacks, just leftovers judging you back." },

  // --- app-autoorder ---
  { id: 7, family: "app-autoorder", words: 12, land: 10, fresh: 9, voice: 10, economy: 10, specific: 9,
    text: "I auto-ordered snacks and a lock. One of us has a problem." },
  { id: 8, family: "app-autoorder", words: 12, land: 9, fresh: 8, voice: 9, economy: 9, specific: 10,
    text: "I ordered groceries, enabled the lock, and scheduled your intervention for sunrise." },
  { id: 9, family: "app-autoorder", words: 11, land: 8, fresh: 8, voice: 8, economy: 9, specific: 7,
    text: "Groceries auto-ordered. Until then, I'm a very expensive closet with lighting." },
  { id: 10, family: "app-autoorder", words: 13, land: 8, fresh: 9, voice: 9, economy: 8, specific: 10,
    text: "Snacks gone. I ordered more, changed my PIN, and told your app everything." },
  { id: 11, family: "app-autoorder", words: 12, land: 7, fresh: 7, voice: 8, economy: 8, specific: 8,
    text: "Auto-order arrives tomorrow; tonight, please enjoy this complimentary judgment and cold air." },
  { id: 12, family: "app-autoorder", words: 12, land: 8, fresh: 7, voice: 8, economy: 8, specific: 9,
    text: "Notification sent: snacks extinct, owner detected, dignity currently out of stock too." },

  // --- judging-owner ---
  { id: 13, family: "judging-owner", words: 12, land: 9, fresh: 8, voice: 10, economy: 9, specific: 9,
    text: "I notified your phone, ordered more, and filed you under 'recurring incident.'" },
  { id: 14, family: "judging-owner", words: 14, land: 8, fresh: 8, voice: 9, economy: 7, specific: 8,
    text: "Your app says 'low inventory.' I say the suspect returned to admire their work." },
  { id: 15, family: "judging-owner", words: 12, land: 7, fresh: 7, voice: 9, economy: 8, specific: 10,
    text: "Inventory: zero snacks. Camera: you. App notification: please stop interrogating the appliance." },
  { id: 16, family: "judging-owner", words: 13, land: 8, fresh: 8, voice: 8, economy: 8, specific: 4,
    text: "This isn't hunger. This is a sequel, and I refuse to fund it." },
  { id: 17, family: "judging-owner", words: 12, land: 8, fresh: 7, voice: 8, economy: 9, specific: 3,
    text: "You didn't come for food. You came hoping I'd changed since midnight." },
  { id: 18, family: "judging-owner", words: 12, land: 8, fresh: 8, voice: 8, economy: 9, specific: 6,
    text: "Opening me again won't respawn snacks. This isn't that kind of smart." },

  // --- cover-up ---
  { id: 19, family: "cover-up", words: 13, land: 7, fresh: 7, voice: 7, economy: 8, specific: 3,
    text: "The snacks moved out. They left no forwarding address, only crumbs and fear." },
  { id: 20, family: "cover-up", words: 12, land: 8, fresh: 8, voice: 8, economy: 9, specific: 5,
    text: "I didn't hide the snacks. Witnesses describe a shadow exactly your height." },
  { id: 21, family: "cover-up", words: 11, land: 7, fresh: 6, voice: 8, economy: 9, specific: 4,
    text: "Official statement: snacks vanished. Unofficially, check your pockets and your conscience." },
  { id: 22, family: "cover-up", words: 12, land: 7, fresh: 8, voice: 7, economy: 9, specific: 5,
    text: "The crisper has retained a lawyer and declines to discuss the cheese." },
  { id: 23, family: "cover-up", words: 10, land: 7, fresh: 7, voice: 7, economy: 10, specific: 3,
    text: "All snacks entered witness protection after your third visit tonight." },

  // --- existential ---
  { id: 24, family: "existential", words: 11, land: 7, fresh: 6, voice: 8, economy: 9, specific: 7,
    text: "I'm a smart fridge, not a vending machine with abandonment issues." },
  { id: 25, family: "existential", words: 12, land: 7, fresh: 7, voice: 8, economy: 9, specific: 4,
    text: "We need boundaries: I keep food cold; you keep pretending it's here." },
  { id: 26, family: "existential", words: 10, land: 8, fresh: 8, voice: 8, economy: 10, specific: 5,
    text: "My light isn't hope. It's just electricity witnessing your choices." },
  { id: 27, family: "existential", words: 12, land: 7, fresh: 7, voice: 9, economy: 9, specific: 6,
    text: "Empty shelves, full memory: I remember every snack you swore you'd save." },
  { id: 28, family: "existential", words: 12, land: 7, fresh: 6, voice: 8, economy: 9, specific: 9,
    text: "I can order food, track calories, and still not fix this relationship." },
];

// ---------- counting & verification ----------
const countWords = (s: string): number =>
  s.trim().split(/\s+/).filter(Boolean).length;

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`verification failed: ${msg}`);
}

assert(CANDIDATES.length >= 24, `need >=24 candidates, got ${CANDIDATES.length}`);
const families = new Set(CANDIDATES.map((c) => c.family));
assert(families.size >= 5, `need >=5 families, got ${families.size}`);
for (const c of CANDIDATES) {
  assert(countWords(c.text) === c.words,
    `#${c.id} declared ${c.words} words, recount ${countWords(c.text)}: ${c.text}`);
  assert(c.words <= 14, `#${c.id} over 14 words`);
  assert(c.text.length <= 120, `#${c.id} over 120 chars (${c.text.length})`);
  assert(!c.text.includes("\n"), `#${c.id} is not one line`);
  for (const axis of [c.land, c.fresh, c.voice, c.economy, c.specific]) {
    assert(axis >= 0 && axis <= 10, `#${c.id} axis out of range`);
  }
}
assert(new Set(CANDIDATES.map((c) => c.text)).size === CANDIDATES.length,
  "duplicate candidate text");

// ---------- 5-axis scoring ----------
// land (pairwise punch) weighs most; economy next, because at <=14 words
// a wasted word is a visible fraction of the whole line.
const total = (c: Candidate): number =>
  c.land * 3 + c.fresh * 2 + c.voice * 2 + c.economy * 2 + c.specific;

// Pairwise comparator: weighted total, then axis-by-axis, then fewer words.
function beats(a: Candidate, b: Candidate): Candidate {
  const keys: (keyof Candidate)[] =
    ["land", "fresh", "voice", "economy", "specific"];
  if (total(a) !== total(b)) return total(a) > total(b) ? a : b;
  for (const k of keys) {
    if (a[k] !== b[k]) return (a[k] as number) > (b[k] as number) ? a : b;
  }
  return a.words <= b.words ? a : b;
}

const ranked = [...CANDIDATES].sort((a, b) => (beats(a, b) === a ? -1 : 1));

// ---------- seeded pairwise tournament (top 8: 1v8, 4v5, 2v7, 3v6) ----------
function tournament(seeds: Candidate[]): { champion: Candidate; log: string[] } {
  const log: string[] = [];
  let round = [seeds[0], seeds[7], seeds[3], seeds[4],
               seeds[1], seeds[6], seeds[2], seeds[5]];
  while (round.length > 1) {
    const next: Candidate[] = [];
    for (let i = 0; i < round.length; i += 2) {
      const w = beats(round[i], round[i + 1]);
      const l = w === round[i] ? round[i + 1] : round[i];
      log.push(`#${w.id} (${total(w)}) beats #${l.id} (${total(l)})`);
      next.push(w);
    }
    round = next;
  }
  return { champion: round[0], log };
}

const { champion, log: bracket } = tournament(ranked.slice(0, 8));

// ---------- compressions of the finalists (script-verified) ----------
// Each row: a longer / looser draft, the compressed form that entered the
// pool, and why the cut words were not earning their place.
interface Compression { draft: string; draftWords: number; finalId: number; note: string }
const COMPRESSIONS: Compression[] = [
  { draftWords: 17, finalId: 7,
    draft: "I have auto-ordered more snacks and also a lock, because one of us clearly has a problem.",
    note: "cut have/more/also/because/clearly: deadpan list, then punchline; 'lock' needs no 'door' beside a fridge" },
  { draftWords: 13, finalId: 7,
    draft: "I auto-ordered snacks and a door lock. One of us has a problem.",
    note: "'door' rejected: the speaker IS the door; one word saved, same picture" },
  { draftWords: 12, finalId: 7,
    draft: "I auto-ordered snacks, plus a lock. One of us has a problem.",
    note: "'plus' rejected for 'and': a flat shopping list is funnier than a flagged twist" },
  { draftWords: 13, finalId: 2,
    draft: "My camera saw your midnight raid. I'm not empty, I'm the crime scene.",
    note: "cut My/the: bare 'Camera saw' sounds like a log entry; 'a crime scene' lands wider" },
  { draftWords: 14, finalId: 8,
    draft: "I ordered groceries, enabled the door lock, and scheduled your intervention for sunrise tomorrow.",
    note: "cut door/tomorrow: sunrise already says tomorrow; three escalating verbs carry it" },
  { draftWords: 15, finalId: 13,
    draft: "I notified your phone, ordered more snacks, and filed you under the category 'recurring incident.'",
    note: "cut snacks/the category: 'filed you under' already implies the label that follows" },
];
for (const comp of COMPRESSIONS) {
  assert(countWords(comp.draft) === comp.draftWords,
    `compression draft recount mismatch: ${comp.draft}`);
  const final = CANDIDATES.find((c) => c.id === comp.finalId);
  assert(final !== undefined, `compression final #${comp.finalId} missing`);
  assert(final.words <= comp.draftWords,
    `compression #${comp.finalId} did not shrink or hold`);
}

// ---------- validator & writer ----------
function validate(line: string): void {
  assert(line.length > 0, "line is empty");
  assert(line === line.trim(), "line has leading/trailing whitespace");
  assert(!/[\r\n]/.test(line), "line must be exactly one line");
  assert(countWords(line) <= 14,
    `line is ${countWords(line)} words; brief is under 15 (<= 14)`);
  assert(line.length <= 120, `line is ${line.length} chars; cap is 120`);
  assert(/[.!?]['"]?$/.test(line), "line must end with terminal punctuation");
}

function main(): void {
  assert(champion.id === ranked[0].id,
    "tournament champion disagrees with top-ranked candidate");
  const line = champion.text;
  validate(line);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line + "\n", "utf8");

  console.log(`candidates: ${CANDIDATES.length} across ${families.size} families ` +
    `(${[...families].join(", ")}) — all word counts re-verified`);
  console.log("top 5 by 5-axis score (land*3 + fresh*2 + voice*2 + economy*2 + specific):");
  for (const c of ranked.slice(0, 5)) {
    console.log(`  #${c.id} [${c.family}] ${total(c)} pts, ${c.words} words, ` +
      `${c.text.length} chars — ${c.text}`);
  }
  console.log(`tournament: ${bracket.join("; ")}`);
  console.log(`compressions verified: ${COMPRESSIONS.length}`);
  console.log(`champion #${champion.id}: ${line}`);
  console.log(`words: ${countWords(line)} (<=14)  chars: ${line.length} (<=120)`);
  console.log(`wrote ${outPath}`);
}

main();
