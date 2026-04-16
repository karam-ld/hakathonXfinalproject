import { useState, useEffect, useRef, useCallback } from "react";

// ─── CONSTANTS ────────────────────────────────────────────
const TILE = 40;
const COLS = 30;
const ROWS = 22;
const FPS = 60;
const FRAME_TIME = 1000 / FPS;

const COLORS = {
  bg: "#0a0e17",
  wall: "#2a3f4f",
  wallLight: "#3a5565",
  wallDark: "#1a2f3f",
  floor: "#1a2832",
  floorAlt: "#1e2e3a",
  torch: "#ff8833",
  torchGlow: "rgba(255,136,50,0.15)",
  chest: "#c8952a",
  chestGem: "#33ccaa",
  door: "#3a2a1a",
  doorFrame: "#4a6a7a",
  bossFloor: "#1a1a24",
  uiPanel: "#0d1520",
  uiPanelBorder: "#2a4a5a",
  uiAccent: "#44ddff",
  uiAccentDim: "#225566",
  uiGold: "#ffcc33",
  uiRed: "#ff4455",
  uiGreen: "#44ff88",
  uiPurple: "#aa44ff",
  hpBar: "#ff3344",
  xpBar: "#44ccff",
  mage: "#2244cc",
  mageLight: "#4466ee",
  warrior: "#cc4422",
  warriorLight: "#ee6644",
  tank: "#44aa44",
  tankLight: "#66cc66",
  skeleton: "#b0c4cc",
  skeletonDark: "#7a8e98",
  darkMage: "#882288",
  phisher: "#338833",
  goblin: "#886633",
  boss: "#cc2222",
  bossArmor: "#884400",
  projectile: "#44ddff",
  projectileEnemy: "#ff44aa",
  particle: "#ffcc44",
  white: "#ffffff",
  black: "#000000",
};

// ─── KNOWLEDGE BASE ───────────────────────────────────────
const KNOWLEDGE = [
  { id: 0, title: "Private Keys", icon: "🔑", topic: "keys", text: "A cryptographic key acting like a PIN. It gives you control over crypto at a specific blockchain address. Not your keys, not your coins!" },
  { id: 1, title: "Hardware Wallets", icon: "🛡️", topic: "wallets", text: "Hardware wallets like Ledger keep your private keys entirely offline (cold storage), protecting them from online hacks unlike software wallets." },
  { id: 2, title: "Blockchain Basics", icon: "⛓️", topic: "blockchain", text: "A distributed, immutable digital ledger recording transactions across a network of nodes. No single entity controls it." },
  { id: 3, title: "Consensus Mechanisms", icon: "🤝", topic: "blockchain", text: "Blockchains use Proof of Work or Proof of Stake to validate transactions and maintain consensus across the network." },
  { id: 4, title: "Seed Phrase", icon: "🌱", topic: "seed", text: "A 12 to 24-word master key that acts as the ultimate backup. It can restore your entire wallet and is generated offline." },
  { id: 5, title: "Securing Your Phrase", icon: "📝", topic: "security", text: "NEVER type your seed phrase on a computer, phone, or cloud. Write it on paper or engrave it on metal for safekeeping." },
  { id: 6, title: "PIN Security", icon: "🔒", topic: "security", text: "Set a strong 8-digit PIN for your Ledger device. Never use your birth date. Ledger will never ask for your seed phrase." },
  { id: 7, title: "Email Phishing", icon: "🎣", topic: "scams", text: "Scammers send fake emails urging you to update firmware or verify identity. If asked to enter your 24 words online, it's a scam!" },
  { id: 8, title: "Fake Apps & NFTs", icon: "⚠️", topic: "scams", text: "Watch out for fake Ledger Live apps and unsolicited NFTs with malicious links. Only download from official sources." },
  { id: 9, title: "Cold vs Hot Wallets", icon: "🧊", topic: "wallets", text: "Cold wallets (hardware) stay offline and secure. Hot wallets (software) are internet-connected and more vulnerable to attacks." },
  { id: 10, title: "Transaction Signing", icon: "✍️", topic: "signing", text: "When you sign a transaction on Ledger, you verify the details on the device screen. The private key never leaves the Secure Element chip." },
  { id: 11, title: "DeFi Risks", icon: "🏦", topic: "defi", text: "Decentralized Finance lets you lend, borrow, and trade without banks. But smart contract bugs and exploits can drain funds — always verify what you approve." },
  { id: 12, title: "Token Approvals", icon: "📋", topic: "defi", text: "When you approve a DApp to spend tokens, you're granting access. Unlimited approvals are dangerous — revoke them regularly using Ledger Live or Revoke.cash." },
  { id: 13, title: "Clear Signing", icon: "👁️", topic: "signing", text: "Clear signing shows human-readable transaction details on your Ledger screen. Blind signing hides details — avoid it! It's how most wallet drains happen." },
  { id: 14, title: "Secure Element Chip", icon: "🔬", topic: "hardware", text: "Ledger uses a CC EAL5+ certified Secure Element — the same chip technology used in passports and credit cards. It resists physical and software attacks." },
];

/** Demo campaign length — difficulty scales up each floor */
const MAX_LEVEL = 8;

/** Floor 1 only: fewer chests + smaller map so live demos finish quickly. Floors 2+ unchanged. */
const FLOOR1_CHESTS_REQUIRED = 2;
const FULL_FLOOR_CHESTS = 10;

function getChestsRequired(floor) {
  return floor === 1 ? FLOOR1_CHESTS_REQUIRED : FULL_FLOOR_CHESTS;
}

const LEVEL_META = [
  { chapter: "I", title: "Foundations", subtitle: "Keys & custody — quick demo", story: "You descend into the Cold Vault. Every step reminds you: self-custody begins with understanding keys. (This chapter is intentionally short so you can show the full loop in a few minutes.)" },
  { chapter: "II", title: "The Ledger Path", subtitle: "Hardware & hygiene", story: "Steel doors give way to training halls where hardware and habit decide who keeps their coins." },
  { chapter: "III", title: "Chain Truth", subtitle: "Ledgers & consensus", story: "The corridors widen into mirrored galleries — thousands of nodes agreeing on a single history." },
  { chapter: "IV", title: "Sealed Words", subtitle: "Recovery & PIN", story: "Whispers echo about seed phrases scratched in steel and PINs that must never rhyme with birthdays." },
  { chapter: "V", title: "Inbox of Lies", subtitle: "Phishing & fakes", story: "Torchlight reveals forged letters and fake apps promising safety if you just type the magic words." },
  { chapter: "VI", title: "Hot & Cold Winds", subtitle: "Wallets compared", story: "Air shifts between blazing hot apps and frost-kissed cold storage — only one path keeps keys offline." },
  { chapter: "VII", title: "Signed Intent", subtitle: "Transactions on-device", story: "The chamber narrows. Every gesture must match what your eyes read and what your Ledger shows." },
  { chapter: "VIII", title: "DeFi Depths", subtitle: "Clear signing & approvals", story: "The final maze: contracts, approvals, and the split second where users become their own bank." },
];

/** Sequential curriculum per level (wraps KNOWLEDGE). Floor 1 uses fewer cards — demo length. */
function getLevelKnowledgeList(floor) {
  const f = Math.min(Math.max(floor, 1), MAX_LEVEL);
  const count = getChestsRequired(f);
  const start = (f - 1) * FULL_FLOOR_CHESTS;
  const out = [];
  for (let i = 0; i < count; i++) out.push(KNOWLEDGE[(start + i) % KNOWLEDGE.length]);
  return out;
}

function getLevelTopics(floor) {
  return [...new Set(getLevelKnowledgeList(floor).map(k => k.topic))];
}

/** Rotating rewards announced on each correct quiz answer (demo — values feed end-of-quiz bonuses) */
const PER_ANSWER_REWARD_CYCLE = [
  { headline: "Stamina Surge", detail: "+10 Energy reserve — push further in the next arena.", stat: "stamina", delta: 10 },
  { headline: "Shield Weave", detail: "+0.2s Shield duration for your next combat segment.", stat: "shield", delta: 200 },
  { headline: "Armor Polish", detail: "+1 Defense tier — cosmetic gear upgrade for this demo.", stat: "gear", delta: 1 },
];

/** topic matches KNOWLEDGE[].topic — quizzes pull from the level curriculum */
const QUIZ_BANK = [
  // ── DIFFICULTY 1 (Easy — Floors 1-2) ──
  { q: "What is a private key in cryptocurrency?", opts: ["A password you create on an exchange website", "A cryptographic key giving you control over crypto at a blockchain address", "The serial number on your Ledger device", "A code Ledger sends you by email"], correct: 1, difficulty: 1, topic: "keys" },
  { q: "What makes hardware wallets more secure than software wallets?", opts: ["They use stronger Wi-Fi encryption", "They store private keys entirely offline, away from internet threats", "They automatically change passwords every day", "They are insured by the government"], correct: 1, difficulty: 1, topic: "wallets" },
  { q: "What is a blockchain?", opts: ["A centralized database controlled by one company", "A type of cryptocurrency coin", "A distributed, immutable digital ledger across a network of nodes", "An encryption algorithm used by Ledger devices"], correct: 2, difficulty: 1, topic: "blockchain" },
  { q: "What is a seed phrase used for?", opts: ["Speeding up blockchain transactions", "Restoring your entire wallet if your device is lost", "Mining cryptocurrency faster", "Logging into the Ledger website"], correct: 1, difficulty: 1, topic: "seed" },
  { q: "What is a 'cold wallet'?", opts: ["A wallet stored in a refrigerator", "A hardware wallet that keeps keys offline", "A wallet that only works in winter", "A software wallet with extra encryption"], correct: 1, difficulty: 1, topic: "wallets" },
  { q: "How many words can a seed phrase have?", opts: ["6 or 8 words", "12 or 24 words", "Any number of words", "Exactly 10 words"], correct: 1, difficulty: 1, topic: "seed" },
  { q: "What does 'Not your keys, not your coins' mean?", opts: ["You need physical keys to access crypto", "If you don't control your private keys, you don't truly own your crypto", "Coins can only be used with Ledger keys", "Keys are shared between all users on a blockchain"], correct: 1, difficulty: 1, topic: "keys" },

  // ── DIFFICULTY 2 (Medium — Floors 2-4) ──
  { q: "You receive an email asking for your 24-word recovery phrase. What should you do?", opts: ["Enter it quickly to stay secure", "Reply asking if it's legitimate", "Recognize it as a scam — Ledger will never ask for your seed phrase", "Enter only the first 12 words"], correct: 2, difficulty: 2, topic: "scams" },
  { q: "How should you store your seed phrase?", opts: ["In a cloud storage note", "In a text file on your computer", "Written on paper or engraved on metal in a secure location", "In a private social media message to yourself"], correct: 2, difficulty: 2, topic: "security" },
  { q: "What should you NEVER use as your Ledger PIN?", opts: ["A random 8-digit number", "Your birth date", "A number only you would know", "A combination you've memorized"], correct: 1, difficulty: 2, topic: "security" },
  { q: "What are signs of a fake Ledger app?", opts: ["It's downloaded from the official Ledger website", "It asks for your seed phrase during setup", "It has the official Ledger logo", "It receives regular updates"], correct: 1, difficulty: 2, topic: "scams" },
  { q: "Which consensus mechanism does NOT exist?", opts: ["Proof of Work", "Proof of Stake", "Proof of Keys", "Both PoW and PoS are real"], correct: 2, difficulty: 2, topic: "blockchain" },
  { q: "What is 'clear signing' on a Ledger device?", opts: ["Signing with a transparent case", "Seeing human-readable transaction details before approving", "Using a clear PIN code", "Signing transactions faster"], correct: 1, difficulty: 2, topic: "signing" },
  { q: "Why are unsolicited NFTs in your wallet dangerous?", opts: ["They slow down your wallet", "They can contain malicious links that drain your funds", "They're always worthless", "They use too much storage"], correct: 1, difficulty: 2, topic: "scams" },
  { q: "What happens if someone finds your seed phrase?", opts: ["Nothing — they still need your PIN", "They can only see your balance", "They can restore your wallet and steal all your funds", "They can only access one account"], correct: 2, difficulty: 2, topic: "seed" },

  // ── DIFFICULTY 3 (Hard — Floors 3+) ──
  { q: "What is 'blind signing' and why is it dangerous?", opts: ["Signing while blindfolded for extra security", "Signing a transaction without being able to read its full details", "A type of two-factor authentication", "Signing with an expired device certificate"], correct: 1, difficulty: 3, topic: "signing" },
  { q: "What security certification does Ledger's Secure Element chip hold?", opts: ["ISO 9001", "CC EAL5+, the same as passports and credit cards", "SSL Level 3", "AES-512 Standard"], correct: 1, difficulty: 3, topic: "hardware" },
  { q: "Why should you revoke token approvals regularly?", opts: ["To save on gas fees", "To speed up future transactions", "Because approved contracts retain access to spend your tokens indefinitely", "Approvals expire after 30 days anyway"], correct: 2, difficulty: 3, topic: "defi" },
  { q: "What is the main risk of unlimited token approvals in DeFi?", opts: ["Higher transaction fees", "Slower transaction speed", "A compromised contract can drain all approved tokens from your wallet", "Your tokens get automatically staked"], correct: 2, difficulty: 3, topic: "defi" },
  { q: "A DApp asks you to 'blind sign' a transaction. What should you do?", opts: ["Proceed if the DApp looks trustworthy", "Always refuse — use clear signing to verify what you're approving", "Only blind sign small amounts", "Ask the DApp developer first"], correct: 1, difficulty: 3, topic: "signing" },
  { q: "What makes Ledger's Secure Element different from a regular chip?", opts: ["It's faster at processing", "It physically isolates keys and resists both software and physical attacks", "It connects to Wi-Fi for updates", "It stores more data"], correct: 1, difficulty: 3, topic: "hardware" },
  { q: "How do most wallet drains actually happen?", opts: ["Hackers break the blockchain encryption", "Users approve malicious transactions (often via blind signing)", "Ledger devices get hacked remotely", "Private keys are guessed by brute force"], correct: 1, difficulty: 3, topic: "signing" },
  { q: "What should you verify on your Ledger screen before confirming a transaction?", opts: ["Only the gas fee amount", "The recipient address and amount — what you see on the device is what gets signed", "Just the transaction ID", "Only that the network is correct"], correct: 1, difficulty: 3, topic: "signing" },
];

function buildQuizForFloor(floor) {
  const topics = getLevelTopics(floor);
  const maxDiff = floor <= 2 ? 1 : floor <= 4 ? 2 : 3;
  const numQs = floor <= 1 ? 4 : Math.min(12, 4 + floor * 2);
  let candidates = QUIZ_BANK.filter(q => topics.includes(q.topic) && q.difficulty <= maxDiff);
  if (candidates.length < numQs) {
    candidates = QUIZ_BANK.filter(q => topics.includes(q.topic));
  }
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  const seen = new Set();
  const picked = [];
  for (const q of shuffled) {
    if (seen.has(q.q)) continue;
    seen.add(q.q);
    picked.push(q);
    if (picked.length >= numQs) break;
  }
  if (picked.length === 0) {
    return QUIZ_BANK.filter(q => q.difficulty <= maxDiff).slice(0, Math.min(numQs, 8));
  }
  return picked;
}

// ─── CLASS DEFINITIONS ────────────────────────────────────
const CLASSES = {
  mage: { name: "Mage", icon: "🧙", color: COLORS.mage, colorLight: COLORS.mageLight, hp: 80, atk: 18, def: 3, speed: 3.2, range: 200, atkSpeed: 800, desc: "Ranged arcane blasts. Glass cannon with high damage." },
  warrior: { name: "Warrior", icon: "⚔️", color: COLORS.warrior, colorLight: COLORS.warriorLight, hp: 120, atk: 14, def: 6, speed: 3.5, range: 50, atkSpeed: 500, desc: "Fast melee strikes. Balanced offense and defense." },
  tank: { name: "Tank", icon: "🛡️", color: COLORS.tank, colorLight: COLORS.tankLight, hp: 180, atk: 10, def: 12, speed: 2.8, range: 45, atkSpeed: 650, desc: "Heavy shield bearer. Absorbs damage, slow but mighty." },
};

// ─── DUNGEON GENERATOR ────────────────────────────────────
function generateMap(floor) {
  const map = Array(ROWS).fill(null).map(() => Array(COLS).fill(1));
  const rooms = [];
  const attempts = 80;
  const minSize = 4, maxSize = 7;
  const maxRooms = floor === 1 ? 4 : 8;

  for (let i = 0; i < attempts && rooms.length < maxRooms; i++) {
    const w = minSize + Math.floor(Math.random() * (maxSize - minSize));
    const h = minSize + Math.floor(Math.random() * (maxSize - minSize));
    const x = 2 + Math.floor(Math.random() * (COLS - w - 4));
    const y = 2 + Math.floor(Math.random() * (ROWS - h - 4));
    const overlap = rooms.some(r =>
      x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y
    );
    if (!overlap) {
      rooms.push({ x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) });
      for (let ry = y; ry < y + h; ry++)
        for (let rx = x; rx < x + w; rx++)
          map[ry][rx] = 0;
    }
  }

  for (let i = 1; i < rooms.length; i++) {
    let { cx: x1, cy: y1 } = rooms[i - 1];
    let { cx: x2, cy: y2 } = rooms[i];
    while (x1 !== x2) { map[y1][x1] = 0; x1 += x1 < x2 ? 1 : -1; }
    while (y1 !== y2) { map[y1][x1] = 0; y1 += y1 < y2 ? 1 : -1; }
    map[y2][x2] = 0;
  }

  // Place torches on walls next to floors
  const torches = [];
  for (let r = 0; r < rooms.length; r++) {
    const room = rooms[r];
    const tx = room.x - 1, ty = room.cy;
    if (tx >= 0 && map[ty][tx] === 1) torches.push({ x: tx, y: ty });
    const tx2 = room.x + room.w, ty2 = room.cy;
    if (tx2 < COLS && map[ty2][tx2] === 1) torches.push({ x: tx2, y: ty2 });
  }

  return { map, rooms, torches };
}

function placeBossArena(mapData) {
  const m = mapData.map.map(r => [...r]);
  // Boss room is the last room, make it bigger
  const last = mapData.rooms[mapData.rooms.length - 1];
  for (let ry = Math.max(1, last.y - 1); ry < Math.min(ROWS - 1, last.y + last.h + 1); ry++)
    for (let rx = Math.max(1, last.x - 1); rx < Math.min(COLS - 1, last.x + last.w + 1); rx++)
      m[ry][rx] = 0;
  return m;
}

// ─── ENTITY HELPERS ───────────────────────────────────────
function spawnEnemies(rooms, floor) {
  const enemies = [];
  /** Floor 1 demo: one fast-to-kill "Phantom" (darkMage) — no extra skeletons. */
  if (floor === 1) {
    const room = rooms.length > 2 ? rooms[1] : rooms[0];
    if (!room) return enemies;
    const fMult = 0.45;
    const hp = Math.max(10, Math.floor((18 + floor * 5) * fMult));
    const atk = Math.max(2, Math.floor((6 + floor * 3) * fMult));
    enemies.push({
      id: "e_phantom",
      type: "darkMage",
      x: (room.x + 1 + Math.random() * (room.w - 2)) * TILE,
      y: (room.y + 1 + Math.random() * (room.h - 2)) * TILE,
      hp,
      atk,
      speed: 1.0 + floor * 0.1,
      range: 150 + floor * 10,
      maxHp: hp,
      lastAtk: 0,
      hit: 0,
      dir: 0,
    });
    return enemies;
  }
  const types = floor <= 1 ? ["skeleton"] : floor <= 2 ? ["skeleton", "phisher"] : ["skeleton", "darkMage", "phisher"];
  for (let i = 1; i < rooms.length - 1; i++) {
    const room = rooms[i];
    const count = floor === 1 ? 1 : 2 + Math.floor(Math.random() * 2) + Math.floor(floor * 0.8);
    for (let j = 0; j < count; j++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const fMult = floor <= 1 ? 0.7 : 1 + (floor - 2) * 0.25;
      const stats = type === "skeleton" ? { hp: Math.floor((25 + floor * 8) * fMult), atk: Math.floor((4 + floor * 2) * fMult), speed: 1.2 + floor * 0.12, range: 40 }
        : type === "darkMage" ? { hp: Math.floor((18 + floor * 5) * fMult), atk: Math.floor((6 + floor * 3) * fMult), speed: 1.0 + floor * 0.1, range: 150 + floor * 10 }
        : { hp: Math.floor((22 + floor * 6) * fMult), atk: Math.floor((5 + floor * 2) * fMult), speed: 1.6 + floor * 0.18, range: 35 };
      enemies.push({
        id: `e${i}_${j}`,
        type,
        x: (room.x + 1 + Math.random() * (room.w - 2)) * TILE,
        y: (room.y + 1 + Math.random() * (room.h - 2)) * TILE,
        ...stats,
        maxHp: stats.hp,
        lastAtk: 0,
        hit: 0,
        dir: 0,
      });
    }
  }
  return enemies;
}

function spawnChests(rooms, floor) {
  const chests = [];
  const used = new Set();
  const pool = rooms.slice(0, -1);
  // One fixed curriculum list per level (matches Knowledge Gate quiz topics)
  const floorKnowledge = getLevelKnowledgeList(floor);
  const need = getChestsRequired(floor);
  let placed = 0;
  let safety = 0;
  while (placed < need && safety < 200) {
    safety++;
    const room = pool[Math.floor(Math.random() * pool.length)];
    const gx = room.x + 1 + Math.floor(Math.random() * (room.w - 2));
    const gy = room.y + 1 + Math.floor(Math.random() * (room.h - 2));
    const key = `${gx},${gy}`;
    if (!used.has(key)) {
      used.add(key);
      chests.push({
        id: placed,
        x: gx * TILE,
        y: gy * TILE,
        opened: false,
        knowledge: floorKnowledge[placed],
      });
      placed++;
    }
  }
  return chests;
}

// ─── BOSS DATA PER FLOOR ─────────────────────────────────
const BOSS_DATA = [
  { name: "The Rug Lord", color: "#cc2222" },
  { name: "Phish King", color: "#228833" },
  { name: "Exploit Wraith", color: "#882288" },
  { name: "Drain Phantom", color: "#cc6600" },
  { name: "Blind Signer", color: "#2244cc" },
  { name: "Seed Stealer", color: "#cc2266" },
  { name: "Chain Breaker", color: "#666622" },
  { name: "The Dark Approver", color: "#440044" },
];

function getBossForFloor(floor) {
  return BOSS_DATA[(floor - 1) % BOSS_DATA.length];
}

function spawnBoss(room, floor) {
  const bossInfo = getBossForFloor(floor);
  const isFirst = floor <= 1;
  return {
    id: "boss",
    type: "boss",
    name: bossInfo.name,
    bossColor: bossInfo.color,
    x: room.cx * TILE,
    y: room.cy * TILE,
    hp: isFirst ? 70 : 180 + floor * 130,
    maxHp: isFirst ? 70 : 180 + floor * 130,
    atk: isFirst ? 5 : 10 + floor * 5,
    speed: isFirst ? 1.2 : 1.6 + floor * 0.25,
    range: 60,
    lastAtk: 0,
    phase: 1,
    hit: 0,
    dir: 0,
    spawnTimer: 0,
  };
}

// ─── MAIN GAME COMPONENT ─────────────────────────────────
/** When embedded in Ledger Hub: flat XP per completed play is reported via onHubSessionComplete (game over or full clear). In-run XP stays for leaderboard/theme only. */
export default function DungeonOfKnowledge({
  hubFlatXpReward = 120,
  onHubSessionComplete,
} = {}) {
  const [screen, setScreen] = useState("title");
  const [playerClass, setPlayerClass] = useState(null);
  const [floor, setFloor] = useState(1);
  const [totalXp, setTotalXp] = useState(0);
  const [streak, setStreak] = useState(1);
  const [hearts, setHearts] = useState(3);
  const [maxHearts] = useState(3);
  const [badges, setBadges] = useState([]);
  const [collectedKnowledge, setCollectedKnowledge] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [showKnowledgeCard, setShowKnowledgeCard] = useState(null);
  const [knowledgeCardTimer, setKnowledgeCardTimer] = useState(null);
  const [gameMessage, setGameMessage] = useState(null);
  const [bossDefeated, setBossDefeated] = useState(false);
  const [runXp, setRunXp] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [screenShake, setScreenShake] = useState(0);
  const [deathCount, setDeathCount] = useState(0);
  const [floorsCleared, setFloorsCleared] = useState(0);
  const [bonusHp, setBonusHp] = useState(0);
  const [bonusShield, setBonusShield] = useState(0);
  const [bonusDamage, setBonusDamage] = useState(0);
  const [bonusStamina, setBonusStamina] = useState(0);
  /** Track instant rewards earned during the Knowledge Gate (per correct answer) */
  const [quizRunRewards, setQuizRunRewards] = useState({ stamina: 0, shield: 0, atk: 0 });
  const [quizRewardFlash, setQuizRewardFlash] = useState(null);

  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const keysRef = useRef({});
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const hubPrevScreenRef = useRef(null);

  useEffect(() => {
    const terminal = screen === "gameover" || screen === "victory";
    const wasTerminal =
      hubPrevScreenRef.current === "gameover" || hubPrevScreenRef.current === "victory";
    if (terminal && !wasTerminal && typeof onHubSessionComplete === "function") {
      onHubSessionComplete(hubFlatXpReward);
    }
    hubPrevScreenRef.current = screen;
  }, [screen, hubFlatXpReward, onHubSessionComplete]);

  // ─── TITLE SCREEN ─────────────────────────────────────
  if (screen === "title") {
    return (
      <div style={{ width: "100%", height: "100vh", background: `linear-gradient(180deg, ${COLORS.bg} 0%, #0d1a2a 50%, #0a0e17 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", overflow: "hidden", position: "relative" }}>
        <style>{`
          @keyframes flicker { 0%,100%{opacity:1} 50%{opacity:0.85} 75%{opacity:0.95} }
          @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
          @keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
          @keyframes glow { 0%,100%{text-shadow:0 0 20px #44ddff,0 0 40px #2288aa} 50%{text-shadow:0 0 30px #44ddff,0 0 60px #44ddff} }
          @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
          @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        `}</style>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(ellipse at 50% 40%, rgba(68,221,255,0.06) 0%, transparent 60%)" }} />
        <div style={{ fontSize: 64, marginBottom: 8, animation: "float 3s ease-in-out infinite", filter: "drop-shadow(0 0 20px rgba(68,221,255,0.4))" }}>⚔️</div>
        <h1 style={{ color: COLORS.uiAccent, fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, letterSpacing: 4, margin: "0 0 4px", textTransform: "uppercase", animation: "glow 3s ease-in-out infinite", textAlign: "center", lineHeight: 1.2, padding: "0 16px" }}>
          Dungeon of<br />Knowledge
        </h1>
        <p style={{ color: "#5a8a9a", fontSize: "clamp(11px, 2vw, 15px)", letterSpacing: 6, margin: "8px 0 40px", textTransform: "uppercase" }}>
          A Ledger Quest • {MAX_LEVEL} sequential levels
        </p>
        <button onClick={() => setScreen("classSelect")} style={{
          background: `linear-gradient(135deg, ${COLORS.uiAccent}, #2288aa)`, color: COLORS.bg, border: "none", padding: "16px 48px", fontSize: "clamp(14px, 2.5vw, 18px)", fontWeight: 900, fontFamily: "'Courier New', monospace", letterSpacing: 3, cursor: "pointer", textTransform: "uppercase",
          clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)",
          animation: "pulse 2s ease-in-out infinite, slideUp 0.8s ease-out",
          transition: "transform 0.2s",
        }} onMouseEnter={e => e.target.style.transform = "scale(1.08)"} onMouseLeave={e => e.target.style.transform = "scale(1)"}>
          Enter the Dungeon
        </button>
        <div style={{ marginTop: 40, display: "flex", gap: 24, animation: "slideUp 1s ease-out 0.3s both", flexWrap: "wrap", justifyContent: "center", padding: "0 16px" }}>
          {[{ i: "🔑", l: "Learn" }, { i: "⚔️", l: "Fight" }, { i: "🧠", l: "Prove" }].map((x, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, color: "#4a7a8a", fontSize: "clamp(11px, 2vw, 13px)", letterSpacing: 1 }}>
              <span style={{ fontSize: 18 }}>{x.i}</span> {x.l}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", bottom: 16, color: "#2a4a5a", fontSize: 11, letterSpacing: 2, textTransform: "uppercase" }}>
          Hackathon Build • Ledger Gamification Hub
        </div>
      </div>
    );
  }

  // ─── CLASS SELECT ─────────────────────────────────────
  if (screen === "classSelect") {
    return (
      <div style={{ width: "100%", height: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 16, boxSizing: "border-box" }}>
        <style>{`@keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }`}</style>
        <h2 style={{ color: COLORS.uiAccent, fontSize: "clamp(18px, 4vw, 28px)", letterSpacing: 3, margin: "0 0 8px", textTransform: "uppercase" }}>Choose Your Class</h2>
        <p style={{ color: "#4a7a8a", fontSize: "clamp(11px, 2vw, 13px)", marginBottom: 32 }}>Each class has unique combat abilities</p>
        <div style={{ display: "flex", gap: "clamp(12px, 2vw, 20px)", flexWrap: "wrap", justifyContent: "center", maxWidth: 900 }}>
          {Object.entries(CLASSES).map(([key, cls], idx) => (
            <button key={key} onClick={() => { setPlayerClass(key); setScreen("pregame"); }} style={{
              background: `linear-gradient(180deg, #111822 0%, ${COLORS.bg} 100%)`, border: `2px solid ${COLORS.uiPanelBorder}`,
              width: "clamp(140px, 28vw, 260px)", padding: "clamp(16px, 3vw, 28px) clamp(12px, 2vw, 20px)", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              clipPath: "polygon(0 12px, 12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px))",
              animation: `slideUp 0.5s ease-out ${idx * 0.15}s both`, transition: "border-color 0.3s, transform 0.2s",
            }} onMouseEnter={e => { e.currentTarget.style.borderColor = cls.color; e.currentTarget.style.transform = "translateY(-4px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.uiPanelBorder; e.currentTarget.style.transform = "translateY(0)"; }}>
              <span style={{ fontSize: "clamp(36px, 6vw, 52px)" }}>{cls.icon}</span>
              <span style={{ color: cls.colorLight, fontSize: "clamp(16px, 3vw, 22px)", fontWeight: 900, letterSpacing: 2 }}>{cls.name}</span>
              <span style={{ color: "#5a7a8a", fontSize: "clamp(10px, 1.5vw, 12px)", textAlign: "center", lineHeight: 1.5 }}>{cls.desc}</span>
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4, width: "100%" }}>
                {[["HP", cls.hp, 180], ["ATK", cls.atk, 18], ["DEF", cls.def, 12], ["SPD", cls.speed, 3.5]].map(([label, val, max]) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "clamp(9px, 1.3vw, 11px)", color: "#4a6a7a" }}>
                    <span style={{ width: 28, textAlign: "right" }}>{label}</span>
                    <div style={{ flex: 1, height: 6, background: "#0a1520", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${(val / max) * 100}%`, height: "100%", background: cls.color, borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── PRE-GAME — Story beat before combat ─────────────────
  if (screen === "pregame") {
    const cls = CLASSES[playerClass];
    const bossInfo = getBossForFloor(floor);
    const quizTotal = floor <= 1 ? 4 : Math.min(12, 4 + floor * 2);
    const quizNeed = floor <= 1 ? 2 : Math.min(quizTotal, 1 + floor);
    const meta = LEVEL_META[Math.min(floor, MAX_LEVEL) - 1] || LEVEL_META[0];
    return (
      <div style={{ width: "100%", height: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 16, boxSizing: "border-box" }}>
        <style>{`@keyframes fadeIn { from{opacity:0} to{opacity:1} } @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }`}</style>
        <div style={{ animation: "fadeIn 0.5s ease-out", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, maxWidth: 520, width: "100%" }}>
          <span style={{ fontSize: 56 }}>{cls.icon}</span>
          <div style={{ color: "#5a7a8a", fontSize: 11, letterSpacing: 4, textTransform: "uppercase", marginBottom: 2 }}>Chapter {meta.chapter} • Level {floor} / {MAX_LEVEL}</div>
          <h2 style={{ color: cls.colorLight, fontSize: "clamp(22px, 4vw, 32px)", margin: 0, letterSpacing: 3, textAlign: "center" }}>{meta.title}</h2>
          <p style={{ color: COLORS.uiAccent, fontSize: 12, margin: 0, letterSpacing: 2 }}>{meta.subtitle}</p>

          {/* Narrative */}
          <div style={{
            background: "rgba(68,221,255,0.04)", border: `1px solid ${COLORS.uiPanelBorder}`, padding: "14px 18px", marginTop: 6,
            clipPath: "polygon(0 6px, 6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px))",
            animation: "slideUp 0.5s ease-out 0.1s both",
          }}>
            <div style={{ color: "#6a8a9a", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Story</div>
            <p style={{ color: "#9abaca", fontSize: "clamp(12px, 2vw, 14px)", lineHeight: 1.65, margin: 0, textAlign: "center" }}>{meta.story}</p>
          </div>

          {/* Boss preview — combat phase */}
          <div style={{ background: "rgba(255,68,85,0.06)", border: `1px solid rgba(255,68,85,0.2)`, padding: "8px 24px",
            clipPath: "polygon(0 4px, 4px 0, calc(100% - 4px) 0, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0 calc(100% - 4px))",
          }}>
            <span style={{ color: COLORS.uiRed, fontSize: 12, fontWeight: 900, letterSpacing: 2 }}>FINAL BOSS — {bossInfo.name}</span>
          </div>

          <p style={{ color: "#4a7a8a", fontSize: "clamp(11px, 2vw, 13px)", textAlign: "center", lineHeight: 1.65, margin: "4px 0" }}>
            <span style={{ color: "#7a9aaa" }}>Combat path:</span> Open <span style={{ color: COLORS.uiGold }}>{getChestsRequired(floor)} Knowledge Chests</span> (one at a time) → defeat
            <span style={{ color: COLORS.uiRed }}> {bossInfo.name}</span> → open the <span style={{ color: COLORS.uiGold }}>Loot Chest</span> → <span style={{ color: COLORS.uiAccent }}>Knowledge Gate quiz</span> ({quizNeed}/{quizTotal} to pass)
          </p>

          {/* Difficulty bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <span style={{ color: "#4a6a7a", fontSize: 11 }}>Level intensity:</span>
            <div style={{ display: "flex", gap: 3 }}>
              {Array(Math.min(floor, MAX_LEVEL)).fill(0).map((_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: 2, background: i < 3 ? COLORS.uiGreen : i < 5 ? COLORS.uiGold : COLORS.uiRed }} title={`Stage ${i + 1}`} />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 4, marginBottom: 8, flexWrap: "wrap", justifyContent: "center" }}>
            <div style={{ color: "#5a8a9a", fontSize: 11 }}>🔥 Streak: <span style={{ color: COLORS.uiGold }}>{streak}</span></div>
            <div style={{ color: "#5a8a9a", fontSize: 11 }}>⭐ XP: <span style={{ color: COLORS.uiAccent }}>{totalXp}</span></div>
            <div style={{ color: "#5a8a9a", fontSize: 11 }}>❤️ Hearts: <span style={{ color: COLORS.uiRed }}>{hearts}/{maxHearts}</span></div>
          </div>

          {/* Accumulated quiz rewards */}
          {(bonusHp > 0 || bonusShield > 0 || bonusDamage > 0 || bonusStamina > 0) && (
            <div style={{ display: "flex", gap: 10, marginBottom: 8, flexWrap: "wrap", justifyContent: "center" }}>
              {bonusStamina > 0 && <span style={{ color: "#88ddff", fontSize: 10, background: "rgba(136,221,255,0.12)", padding: "3px 8px", borderRadius: 4 }}>+{bonusStamina} Stamina</span>}
              {bonusHp > 0 && <span style={{ color: COLORS.uiRed, fontSize: 10, background: "rgba(255,68,85,0.1)", padding: "3px 8px", borderRadius: 4 }}>+{bonusHp} Max HP</span>}
              {bonusShield > 0 && <span style={{ color: COLORS.uiGreen, fontSize: 10, background: "rgba(68,255,136,0.1)", padding: "3px 8px", borderRadius: 4 }}>+{(bonusShield/1000).toFixed(1)}s Shield</span>}
              {bonusDamage > 0 && <span style={{ color: COLORS.uiAccent, fontSize: 10, background: "rgba(68,221,255,0.1)", padding: "3px 8px", borderRadius: 4 }}>+{bonusDamage} ATK</span>}
            </div>
          )}

          <div style={{ color: "#3a5a6a", fontSize: "clamp(10px, 1.5vw, 11px)", marginBottom: 8, textAlign: "center" }}>
            <b style={{ color: "#5a8a9a" }}>Controls:</b> WASD/Arrows move • SPACE attack • Q shield • E interact
          </div>
          <div style={{ color: "#3a5a6a", fontSize: "clamp(10px, 1.5vw, 11px)", marginBottom: 16, textAlign: "center" }}>
            Mobile: use the on-screen D-pad and buttons
          </div>
          <button onClick={() => setScreen("game")} style={{
            background: `linear-gradient(135deg, ${cls.color}, ${cls.colorLight})`, color: "#fff", border: "none", padding: "14px 44px",
            fontSize: "clamp(14px, 2.5vw, 16px)", fontWeight: 900, fontFamily: "'Courier New', monospace", letterSpacing: 3, cursor: "pointer", textTransform: "uppercase",
            clipPath: "polygon(6px 0%, calc(100% - 6px) 0%, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0% calc(100% - 6px), 0% 6px)",
          }}>
            Begin Run
          </button>
        </div>
      </div>
    );
  }

  // ─── QUIZ — Knowledge Gate (separate from combat UI) ──
  if (screen === "quiz") {
    const question = quizQuestions[quizIndex];
    if (!question) {
      // Quiz complete
      const passThreshold = floor <= 1 ? 2 : Math.min(quizQuestions.length, 1 + floor);
      const passed = quizScore >= passThreshold;
      const perfect = quizScore === quizQuestions.length;
      const nextBoss = getBossForFloor(floor + 1);

      // Calculate rewards based on quiz performance
      const hpReward = passed ? (perfect ? 20 : quizScore >= passThreshold + 1 ? 15 : 10) : 0;
      const shieldReward = passed ? (perfect ? 300 : quizScore >= passThreshold + 1 ? 200 : 100) : 0;
      const dmgReward = passed ? (perfect ? 3 : quizScore >= passThreshold + 1 ? 2 : 1) : 0;
      const heartReward = perfect ? 1 : 0;

      // Encouraging messages — momentum before the next level
      const encourageMessages = [
        floor === 1 ? "Welcome to Web3 security. You proved you can learn under pressure — that is exactly how real custody works." :
        floor === 2 ? "You're stacking habits scammers hope you never build. Breathe once, then step into the next vault." :
        floor === 3 ? "Three chapters down. Let the basics feel boring — boring is how keys stay safe." :
        floor === 4 ? "The story and the combat were the rehearsal; your judgment on-device is the main show." :
        floor >= MAX_LEVEL ? "You stood where most users only skim guides. Carry that discipline back to every transaction." :
        `Chapter ${floor} is yours. Pause, celebrate briefly, then tighten focus for what is next.`,
      ];
      const failMessages = [
        floor === 1 ? "No worries — the ten chests on this floor taught every answer. Open them calmly, one by one, then try the Gate again." :
        floor === 2 ? "Almost. Revisit the cards from this chapter; the Gate only tests what this level already showed you." :
        `The Gate stays shut until the curriculum clicks. Review this level's cards, then return when you are ready.`,
      ];

      return (
        <div style={{ width: "100%", height: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 16, boxSizing: "border-box", overflow: "auto" }}>
          <style>{`@keyframes celebrate { 0%,100%{transform:scale(1) rotate(0deg)} 25%{transform:scale(1.1) rotate(-3deg)} 75%{transform:scale(1.1) rotate(3deg)} }
            @keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
            @keyframes glowPulse { 0%,100%{box-shadow:0 0 10px rgba(68,255,136,0.3)} 50%{box-shadow:0 0 25px rgba(68,255,136,0.6)} }
            @keyframes starBurst { 0%{transform:scale(0) rotate(0deg);opacity:0} 50%{transform:scale(1.3) rotate(180deg);opacity:1} 100%{transform:scale(1) rotate(360deg);opacity:1} }`}</style>

          <div style={{ width: "100%", maxWidth: 440, marginBottom: 12, padding: "8px 12px", borderBottom: `1px solid ${COLORS.uiPanelBorder}`, textAlign: "center" }}>
            <div style={{ color: "#4a6a7a", fontSize: 10, letterSpacing: 3, textTransform: "uppercase" }}>Knowledge Gate — Results</div>
            <div style={{ color: "#5a7a8a", fontSize: 11, marginTop: 4 }}>Level {floor} curriculum • Topics from this chapter only</div>
          </div>

          <div style={{ fontSize: 56, marginBottom: 12, animation: passed ? "celebrate 0.8s ease-in-out infinite" : "none" }}>
            {passed ? (perfect ? "🌟" : "✅") : "🔒"}
          </div>

          <h2 style={{ color: passed ? (perfect ? COLORS.uiGold : COLORS.uiGreen) : COLORS.uiRed, fontSize: "clamp(22px, 4vw, 32px)", margin: "0 0 6px", letterSpacing: 2, textAlign: "center" }}>
            {passed ? (perfect ? "PERFECT CLEAR!" : `Level ${floor} Cleared!`) : "Knowledge Gate Closed"}
          </h2>

          <p style={{ color: "#5a8a9a", fontSize: "clamp(12px, 2vw, 15px)", margin: "0 0 16px" }}>
            Score: <span style={{ color: passed ? COLORS.uiGreen : COLORS.uiRed, fontWeight: 900 }}>{quizScore}/{quizQuestions.length}</span>
            <span style={{ color: "#3a5a6a", fontSize: 11 }}> (required {passThreshold})</span>
          </p>

          {/* Rewards section — floor clearance + in-quiz bonus track */}
          {passed && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16, width: "100%", maxWidth: 380 }}>
              <div style={{ color: COLORS.uiGold, fontSize: 11, letterSpacing: 3, textTransform: "uppercase", textAlign: "center", marginBottom: 4 }}>
                ✦ Rewards Earned ✦
              </div>
              {(quizRunRewards.stamina > 0 || quizRunRewards.shield > 0 || quizRunRewards.atk > 0) && (
                <div style={{ color: "#88ccff", fontSize: 11, textAlign: "center", marginBottom: 4, lineHeight: 1.5 }}>
                  Knowledge Gate bonuses:{" "}
                  {quizRunRewards.stamina > 0 && <span>+{quizRunRewards.stamina} Stamina </span>}
                  {quizRunRewards.shield > 0 && <span>+{(quizRunRewards.shield / 1000).toFixed(1)}s Shield </span>}
                  {quizRunRewards.atk > 0 && <span>+{quizRunRewards.atk} ATK </span>}
                  <span style={{ color: "#4a6a7a" }}>(from correct answers)</span>
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { icon: "❤️", label: `+${hpReward} Max HP`, color: COLORS.uiRed, delay: "0.2s" },
                  { icon: "🛡️", label: `+${shieldReward / 100}s Shield`, color: COLORS.uiGreen, delay: "0.35s" },
                  { icon: "⚔️", label: `+${dmgReward} Attack`, color: COLORS.uiAccent, delay: "0.5s" },
                  { icon: "⭐", label: `+${quizScore * 50} XP`, color: COLORS.uiGold, delay: "0.65s" },
                ].map((r, i) => (
                  <div key={i} style={{
                    background: "rgba(255,255,255,0.03)", border: `1px solid ${r.color}33`, padding: "8px 12px",
                    display: "flex", alignItems: "center", gap: 8, animation: `slideUp 0.4s ease-out ${r.delay} both`,
                    clipPath: "polygon(0 3px, 3px 0, calc(100% - 3px) 0, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 0 calc(100% - 3px))",
                  }}>
                    <span style={{ fontSize: 16 }}>{r.icon}</span>
                    <span style={{ color: r.color, fontSize: 12, fontWeight: 700 }}>{r.label}</span>
                  </div>
                ))}
              </div>
              {heartReward > 0 && (
                <div style={{ textAlign: "center", color: COLORS.uiGold, fontSize: 13, fontWeight: 900, animation: "slideUp 0.4s ease-out 0.8s both", marginTop: 4 }}>
                  PERFECT BONUS: +1 Heart restored!
                </div>
              )}
            </div>
          )}

          {/* Encouragement — after results, before next action */}
          <div style={{
            background: "rgba(68,255,136,0.04)", border: `1px solid rgba(68,255,136,0.2)`, padding: "14px 20px", marginBottom: 18, maxWidth: 460,
            clipPath: "polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px))",
            animation: "slideUp 0.5s ease-out 0.2s both",
          }}>
            <div style={{ color: "#5a8a7a", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Before you continue</div>
            <p style={{ color: "#9abbaa", fontSize: "clamp(12px, 2vw, 14px)", lineHeight: 1.65, margin: 0, fontStyle: "italic", textAlign: "center" }}>
              {passed ? encourageMessages[0] : failMessages[0]}
            </p>
          </div>

          {/* Next boss preview */}
          {passed && floor < MAX_LEVEL && (
            <div style={{ background: "rgba(255,68,85,0.05)", border: `1px solid rgba(255,68,85,0.15)`, padding: "10px 24px", marginBottom: 16, textAlign: "center",
              animation: "slideUp 0.5s ease-out 0.9s both",
              clipPath: "polygon(0 4px, 4px 0, calc(100% - 4px) 0, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0 calc(100% - 4px))",
            }}>
              <div style={{ color: "#5a7a8a", fontSize: 10, letterSpacing: 2, marginBottom: 4, textTransform: "uppercase" }}>Next combat — Final Boss</div>
              <div style={{ color: COLORS.uiRed, fontSize: 15, fontWeight: 900, letterSpacing: 2 }}>{nextBoss.name}</div>
              <div style={{ color: "#4a6a7a", fontSize: 10, marginTop: 4 }}>Higher intensity • Deeper curriculum</div>
            </div>
          )}

          <button onClick={() => {
            if (passed) {
              setTotalXp(prev => prev + runXp + quizScore * 50);
              setFloorsCleared(prev => prev + 1);
              setStreak(prev => prev + 1);
              setBonusHp(prev => prev + hpReward);
              setBonusShield(prev => prev + shieldReward + quizRunRewards.shield);
              setBonusDamage(prev => prev + dmgReward + quizRunRewards.atk);
              setBonusStamina(prev => prev + quizRunRewards.stamina);
              if (heartReward > 0) setHearts(prev => Math.min(maxHearts, prev + heartReward));
              if (perfect && !badges.includes("Perfect Scholar")) setBadges(prev => [...prev, "Perfect Scholar"]);
              setQuizRunRewards({ stamina: 0, shield: 0, atk: 0 });
              setCollectedKnowledge([]);
              setBossDefeated(false);
              setRunXp(0);
              if (floor >= MAX_LEVEL) {
                setScreen("victory");
              } else {
                setFloor(prev => prev + 1);
                setScreen("pregame");
              }
            } else {
              setQuizRunRewards({ stamina: 0, shield: 0, atk: 0 });
              setCollectedKnowledge([]);
              setBossDefeated(false);
              setRunXp(0);
              setScreen("pregame");
            }
          }} style={{
            background: passed ? `linear-gradient(135deg, ${COLORS.uiGreen}, #228855)` : `linear-gradient(135deg, ${COLORS.uiAccent}, #2288aa)`,
            color: passed ? COLORS.bg : "#fff", border: "none", padding: "14px 40px", fontSize: "clamp(13px, 2vw, 15px)", fontWeight: 900,
            fontFamily: "'Courier New', monospace", letterSpacing: 2, cursor: "pointer",
            clipPath: "polygon(6px 0%, calc(100% - 6px) 0%, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0% calc(100% - 6px), 0% 6px)",
            animation: passed ? "glowPulse 2s ease-in-out infinite" : "none",
          }}>
            {passed ? (floor >= MAX_LEVEL ? "View finale →" : `Continue to Level ${floor + 1} →`) : "Retry Level"}
          </button>
        </div>
      );
    }
    return (
      <div style={{ width: "100%", height: "100vh", background: "#070a10", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 16, boxSizing: "border-box", position: "relative" }}>
        <style>{`@keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
          @keyframes rewardPop { 0%{opacity:0;transform:translate(-50%,10px) scale(0.9)} 15%{opacity:1;transform:translate(-50%,0) scale(1)} 100%{opacity:0;transform:translate(-50%,-8px) scale(1)} }`}</style>
        {/* Phase chrome — quiz is visually separate from dungeon combat */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "12px 16px", background: "linear-gradient(180deg, rgba(68,221,255,0.12) 0%, transparent)", borderBottom: `1px solid ${COLORS.uiPanelBorder}`, textAlign: "center" }}>
          <div style={{ color: COLORS.uiAccent, fontSize: 11, letterSpacing: 4, textTransform: "uppercase" }}>Knowledge Gate</div>
          <div style={{ color: "#4a6a7a", fontSize: 10, marginTop: 4 }}>Level {floor} — questions drawn from this chapter&apos;s curriculum</div>
        </div>
        {quizRewardFlash && (
          <div style={{
            position: "absolute", top: 88, left: "50%", transform: "translateX(-50%)", zIndex: 5,
            background: "rgba(68,255,136,0.12)", border: "1px solid rgba(68,255,136,0.35)", padding: "10px 20px", maxWidth: 420, textAlign: "center",
            animation: "rewardPop 2.1s ease-out forwards", pointerEvents: "none",
            clipPath: "polygon(0 6px, 6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px))",
          }}>
            <div style={{ color: COLORS.uiGreen, fontSize: 12, fontWeight: 900, letterSpacing: 1 }}>REWARD GRANTED: {quizRewardFlash.headline}</div>
            <div style={{ color: "#8abbaa", fontSize: 11, marginTop: 4, lineHeight: 1.45 }}>{quizRewardFlash.detail}</div>
          </div>
        )}
        <div style={{ color: "#4a7a8a", fontSize: 12, letterSpacing: 3, marginBottom: 4, textTransform: "uppercase", marginTop: 40 }}>
          Assessment — Question {quizIndex + 1}/{quizQuestions.length}
        </div>
        <div style={{ color: COLORS.uiAccent, fontSize: 11, marginBottom: 8, letterSpacing: 1 }}>
          Pass at {floor <= 1 ? 2 : Math.min(quizQuestions.length, 1 + floor)} correct • {quizScore} correct so far
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
          {Array(maxHearts).fill(0).map((_, i) => (
            <span key={i} style={{ fontSize: 20, opacity: i < hearts ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
        <div style={{
          background: "#111822", border: `1px solid ${COLORS.uiPanelBorder}`, padding: "clamp(16px, 3vw, 28px)", maxWidth: 560, width: "100%",
          clipPath: "polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px))",
        }}>
          <p style={{ color: COLORS.white, fontSize: "clamp(13px, 2.2vw, 17px)", margin: "0 0 24px", lineHeight: 1.6, textAlign: "center" }}>{question.q}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {question.opts.map((opt, i) => {
              const isCorrect = i === question.correct;
              const isSelected = quizAnswer === i;
              const revealed = quizAnswer !== null;
              let bg = "#0a1520";
              let border = COLORS.uiPanelBorder;
              if (revealed && isCorrect) { bg = "rgba(68,255,136,0.1)"; border = COLORS.uiGreen; }
              else if (revealed && isSelected && !isCorrect) { bg = "rgba(255,68,85,0.1)"; border = COLORS.uiRed; }
              return (
                <button key={i} disabled={revealed} onClick={() => {
                  setQuizAnswer(i);
                  if (isCorrect) {
                    setQuizScore(prev => prev + 1);
                    const cycle = PER_ANSWER_REWARD_CYCLE[quizIndex % PER_ANSWER_REWARD_CYCLE.length];
                    setQuizRewardFlash({ headline: cycle.headline, detail: cycle.detail });
                    setQuizRunRewards(prev => {
                      if (cycle.stat === "stamina") return { ...prev, stamina: prev.stamina + cycle.delta };
                      if (cycle.stat === "shield") return { ...prev, shield: prev.shield + cycle.delta };
                      return { ...prev, atk: prev.atk + cycle.delta };
                    });
                    setTimeout(() => setQuizRewardFlash(null), 2200);
                  }
                  setTimeout(() => {
                    setQuizAnswer(null);
                    setQuizIndex(prev => prev + 1);
                  }, 1800);
                }} style={{
                  background: bg, border: `1px solid ${border}`, color: revealed && isCorrect ? COLORS.uiGreen : revealed && isSelected ? COLORS.uiRed : "#8aaabb",
                  padding: "clamp(10px, 2vw, 14px) clamp(12px, 2vw, 18px)", fontSize: "clamp(11px, 1.8vw, 14px)", fontFamily: "'Courier New', monospace", cursor: revealed ? "default" : "pointer",
                  textAlign: "left", transition: "all 0.2s", animation: `slideIn 0.3s ease-out ${i * 0.08}s both`,
                }}>
                  <span style={{ color: "#4a6a7a", marginRight: 10 }}>{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>
          {/* Answer feedback */}
          {quizAnswer !== null && (
            <div style={{ marginTop: 16, textAlign: "center", animation: "slideIn 0.3s ease-out" }}>
              {quizAnswer === question.correct ? (
                <div style={{ color: COLORS.uiGreen, fontSize: 14, fontWeight: 700 }}>
                  {["Correct! You're learning fast! 🎉", "Nailed it! Knowledge is power! ⚡", "That's right! Scammers can't fool you! 🛡️", "Perfect answer! Your keys are safe! 🔑"][Math.floor(Math.random() * 4)]}
                </div>
              ) : (
                <div style={{ color: "#7a8a9a", fontSize: 13 }}>
                  Not quite — the correct answer is highlighted in green. You'll remember next time!
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── CAMPAIGN COMPLETE ────────────────────────────────
  if (screen === "victory") {
    return (
      <div style={{ width: "100%", height: "100vh", background: `linear-gradient(180deg, ${COLORS.bg} 0%, #0d1528 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
        <h1 style={{ color: COLORS.uiGold, fontSize: "clamp(24px, 5vw, 40px)", margin: "0 0 12px", letterSpacing: 3 }}>Academy Trial Complete</h1>
        <p style={{ color: "#8aabb8", maxWidth: 480, lineHeight: 1.7, fontSize: 15, marginBottom: 24 }}>
          You cleared all {MAX_LEVEL} sequential levels — from key custody to clear signing — and earned every Knowledge Gate. Take this discipline to every real transaction.
        </p>
        <p style={{ color: "#5a7a8a", fontSize: 13, marginBottom: 32 }}>Total XP: <span style={{ color: COLORS.uiAccent }}>{totalXp}</span> • Floors cleared: <span style={{ color: COLORS.uiGreen }}>{floorsCleared}</span></p>
        {typeof onHubSessionComplete === "function" && (
          <p style={{ color: "#4a6a7a", fontSize: 11, marginTop: -24, marginBottom: 28 }}>
            Ledger Hub: +{hubFlatXpReward} XP for this play (ranks inside the game are separate).
          </p>
        )}
        <button onClick={() => {
          setScreen("title");
          setFloor(1);
          setTotalXp(0);
          setRunXp(0);
          setCollectedKnowledge([]);
          setBossDefeated(false);
          setStreak(1);
          setBonusHp(0);
          setBonusShield(0);
          setBonusDamage(0);
          setBonusStamina(0);
          setHearts(3);
          setQuizRunRewards({ stamina: 0, shield: 0, atk: 0 });
        }} style={{
          background: `linear-gradient(135deg, ${COLORS.uiGold}, #aa8800)`, color: COLORS.bg, border: "none", padding: "14px 40px",
          fontSize: 15, fontWeight: 900, fontFamily: "'Courier New', monospace", letterSpacing: 2, cursor: "pointer",
          clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)",
        }}>
          Return to title
        </button>
      </div>
    );
  }

  // ─── GAME OVER ────────────────────────────────────────
  if (screen === "gameover") {
    return (
      <div style={{ width: "100%", height: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", padding: 16 }}>
        <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.8 }}>💀</div>
        <h2 style={{ color: COLORS.uiRed, fontSize: "clamp(24px, 4vw, 36px)", margin: "0 0 8px", letterSpacing: 3 }}>You Fell</h2>
        <p style={{ color: "#5a8a9a", fontSize: "clamp(12px, 2vw, 15px)", marginBottom: 8 }}>The scammers got the best of you this time.</p>
        <p style={{ color: "#4a7a8a", fontSize: 13, marginBottom: 32 }}>XP earned: <span style={{ color: COLORS.uiAccent }}>{runXp}</span> • Chests: <span style={{ color: COLORS.uiGold }}>{collectedKnowledge.length}/{getChestsRequired(floor)}</span></p>
        {typeof onHubSessionComplete === "function" && (
          <p style={{ color: "#4a6a7a", fontSize: 11, marginTop: -24, marginBottom: 20 }}>
            Ledger Hub: +{hubFlatXpReward} XP for this play (in-run XP above is for the dungeon only).
          </p>
        )}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button onClick={() => {
            setTotalXp(prev => prev + Math.floor(runXp * 0.5));
            setCollectedKnowledge([]);
            setBossDefeated(false);
            setRunXp(0);
            setScreen("pregame");
          }} style={{
            background: `linear-gradient(135deg, ${COLORS.uiAccent}, #2288aa)`, color: "#fff", border: "none", padding: "12px 32px",
            fontSize: 14, fontWeight: 900, fontFamily: "'Courier New', monospace", letterSpacing: 2, cursor: "pointer",
            clipPath: "polygon(6px 0%, calc(100% - 6px) 0%, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0% calc(100% - 6px), 0% 6px)",
          }}>
            Retry
          </button>
          <button onClick={() => { setScreen("title"); setFloor(1); setTotalXp(0); setRunXp(0); setCollectedKnowledge([]); setBossDefeated(false); setStreak(1); setBonusHp(0); setBonusShield(0); setBonusDamage(0); setBonusStamina(0); setHearts(3); }} style={{
            background: "transparent", color: "#4a6a7a", border: `1px solid #2a3a4a`, padding: "12px 32px",
            fontSize: 14, fontFamily: "'Courier New', monospace", letterSpacing: 2, cursor: "pointer",
          }}>
            Main Menu
          </button>
        </div>
      </div>
    );
  }

  // ─── MAIN GAME ────────────────────────────────────────
  if (screen === "game") {
    return <GameScreen
      playerClass={playerClass}
      floor={floor}
      hearts={hearts}
      maxHearts={maxHearts}
      totalXp={totalXp}
      streak={streak}
      runXp={runXp}
      bonusHp={bonusHp}
      bonusShield={bonusShield}
      bonusDamage={bonusDamage}
      bonusStamina={bonusStamina}
      collectedKnowledge={collectedKnowledge}
      showKnowledgeCard={showKnowledgeCard}
      bossDefeated={bossDefeated}
      gameMessage={gameMessage}
      onCollectKnowledge={(k) => {
        setCollectedKnowledge(prev => [...prev, k]);
        setShowKnowledgeCard(k);
        setRunXp(prev => prev + 25);
      }}
      onDismissKnowledge={() => setShowKnowledgeCard(null)}
      onBossDefeated={() => {
        setBossDefeated(true);
        setRunXp(prev => prev + 200);
        if (!badges.includes("Boss Slayer")) setBadges(prev => [...prev, "Boss Slayer"]);
      }}
      onPlayerDied={() => {
        setDeathCount(prev => prev + 1);
        setScreen("gameover");
      }}
      onDoorReached={() => {
        setQuizRunRewards({ stamina: 0, shield: 0, atk: 0 });
        setQuizRewardFlash(null);
        setQuizQuestions(buildQuizForFloor(floor));
        setQuizIndex(0);
        setQuizScore(0);
        setQuizAnswer(null);
        setScreen("quiz");
      }}
      onXp={(x) => setRunXp(prev => prev + x)}
      onMessage={(m) => { setGameMessage(m); setTimeout(() => setGameMessage(null), 2000); }}
    />;
  }

  return null;
}

// ─── GAME SCREEN COMPONENT ─────────────────────────────
function GameScreen({ playerClass, floor, hearts, maxHearts, totalXp, streak, runXp, bonusHp, bonusShield, bonusDamage, bonusStamina, collectedKnowledge, showKnowledgeCard, bossDefeated, gameMessage, onCollectKnowledge, onDismissKnowledge, onBossDefeated, onPlayerDied, onDoorReached, onXp, onMessage }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const keysRef = useRef({});
  const touchRef = useRef({ dx: 0, dy: 0, attack: false, interact: false, shield: false });
  const animFrameRef = useRef(null);

  // Reactive state for HUD elements that need re-render
  const [bossHpState, setBossHpState] = useState(null); // { hp, maxHp, phase }
  const [shieldState, setShieldState] = useState({ active: false, cooldownPct: 1 });
  const [comboState, setComboState] = useState(0);
  const [damageFlash, setDamageFlash] = useState(false);
  const lastBossHpRef = useRef(-1);

  const initGame = useCallback(() => {
    const cls = CLASSES[playerClass];
    const { map, rooms, torches } = generateMap(floor);
    const spawnRoom = rooms[0];
    const bossRoom = rooms[rooms.length - 1];

    gameRef.current = {
      map,
      rooms,
      torches,
      player: {
        x: spawnRoom.cx * TILE,
        y: spawnRoom.cy * TILE,
        hp: cls.hp + (bonusHp || 0),
        maxHp: cls.hp + (bonusHp || 0),
        atk: cls.atk + (bonusDamage || 0),
        def: cls.def,
        speed: cls.speed,
        range: cls.range,
        atkSpeed: cls.atkSpeed,
        lastAtk: 0,
        invincible: 0,
        dir: 2,
        attacking: false,
        atkAnim: 0,
        w: 28,
        h: 28,
      },
      enemies: spawnEnemies(rooms, floor),
      chests: spawnChests(rooms, floor),
      boss: null,
      bossRoom,
      projectiles: [],
      particles: [],
      camera: { x: 0, y: 0 },
      chestsOpened: 0,
      chestsRequired: getChestsRequired(floor),
      bossSpawned: false,
      bossDefeated: false,
      doorOpen: false,
      door: { x: bossRoom.cx * TILE, y: (bossRoom.y) * TILE },
      time: 0,
      screenShake: 0,
      damageNumbers: [],
      interactCooldown: 0,
      shield: { active: false, timer: 0, cooldown: 0, duration: 1200 + (bonusShield || 0) + Math.min(900, (bonusStamina || 0) * 8), maxCooldown: 4000 },
      combo: 0,
      comboTimer: 0,
      lootChest: null, // spawns after boss dies: { x, y, opened }
      knowledgeLocked: false, // true while a knowledge card is being read
    };
  }, [playerClass, floor, bonusHp, bonusShield, bonusDamage, bonusStamina]);

  useEffect(() => {
    initGame();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const handleKey = (e, down) => {
      keysRef.current[e.key.toLowerCase()] = down;
      if (down && (e.key === " " || e.key === "e")) e.preventDefault();
    };
    const kd = (e) => handleKey(e, true);
    const ku = (e) => handleKey(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    let lastTime = 0;
    const loop = (time) => {
      const dt = Math.min(time - lastTime, 50);
      lastTime = time;
      if (gameRef.current) {
        update(dt);
        draw(ctx, canvas);
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    const update = (dt) => {
      const g = gameRef.current;
      if (!g) return;
      g.time += dt;
      const keys = keysRef.current;
      const touch = touchRef.current;
      const p = g.player;
      if (g.screenShake > 0) g.screenShake -= dt * 0.005;

      // Player movement
      let dx = 0, dy = 0;
      if (keys["w"] || keys["arrowup"]) dy = -1;
      if (keys["s"] || keys["arrowdown"]) dy = 1;
      if (keys["a"] || keys["arrowleft"]) dx = -1;
      if (keys["d"] || keys["arrowright"]) dx = 1;
      if (touch.dx || touch.dy) { dx = touch.dx; dy = touch.dy; }
      if (dx && dy) { dx *= 0.707; dy *= 0.707; }

      const speed = p.speed * (dt * 0.06);
      const nx = p.x + dx * speed;
      const ny = p.y + dy * speed;

      if (!isWall(g.map, nx, p.y, p.w, p.h)) p.x = nx;
      if (!isWall(g.map, p.x, ny, p.w, p.h)) p.y = ny;

      if (dx > 0) p.dir = 1;
      else if (dx < 0) p.dir = 3;
      else if (dy > 0) p.dir = 2;
      else if (dy < 0) p.dir = 0;

      // Camera
      const cvw = canvas.width, cvh = canvas.height;
      g.camera.x = p.x - cvw / 2;
      g.camera.y = p.y - cvh / 2;
      g.camera.x = Math.max(0, Math.min(COLS * TILE - cvw, g.camera.x));
      g.camera.y = Math.max(0, Math.min(ROWS * TILE - cvh, g.camera.y));

      // Shield logic (Q key or touch)
      const sh = g.shield;
      if (sh.cooldown > 0) sh.cooldown -= dt;
      if (sh.active) {
        sh.timer -= dt;
        if (sh.timer <= 0) { sh.active = false; sh.cooldown = sh.maxCooldown; }
      }
      if ((keys["q"] || touch.shield) && !sh.active && sh.cooldown <= 0) {
        sh.active = true;
        sh.timer = sh.duration;
        touch.shield = false;
      }
      setShieldState({ active: sh.active, cooldownPct: sh.cooldown > 0 ? 1 - sh.cooldown / sh.maxCooldown : 1 });

      // Combo timer
      if (g.comboTimer > 0) {
        g.comboTimer -= dt;
        if (g.comboTimer <= 0) { g.combo = 0; setComboState(0); }
      }

      // Player attack
      if (p.atkAnim > 0) p.atkAnim -= dt;
      if ((keys[" "] || touch.attack) && g.time - p.lastAtk > p.atkSpeed) {
        p.lastAtk = g.time;
        p.attacking = true;
        p.atkAnim = 200;
        if (playerClass === "mage") {
          const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
          const d = dirs[p.dir];
          g.projectiles.push({
            x: p.x + 14, y: p.y + 14, dx: d[0] * 5, dy: d[1] * 5,
            atk: p.atk, owner: "player", life: 600, size: 8,
          });
        } else {
          // Melee attack - check enemies in range
          const allTargets = [...g.enemies, ...(g.boss ? [g.boss] : [])];
          allTargets.forEach(e => {
            if (e.hp <= 0) return;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            if (dist < p.range + 20) {
              g.combo++;
              g.comboTimer = 2000;
              setComboState(g.combo);
              const comboMult = 1 + Math.min(g.combo * 0.1, 0.5);
              const dmg = Math.max(1, Math.floor((p.atk - (e.type === "boss" ? 4 : 0) + Math.floor(Math.random() * 4)) * comboMult));
              e.hp -= dmg;
              e.hit = 200;
              const dmgColor = g.combo >= 5 ? "#ff44ff" : g.combo >= 3 ? COLORS.uiAccent : COLORS.uiGold;
              g.damageNumbers.push({ x: e.x + (Math.random()-0.5)*10, y: e.y - 10, val: dmg, life: 800, color: dmgColor });
              g.screenShake = Math.max(g.screenShake, g.combo >= 5 ? 0.6 : 0.3);
              spawnHitParticles(g, e.x + 16, e.y + 16);
              // Update boss HP reactively
              if (e.type === "boss" && lastBossHpRef.current !== e.hp) {
                lastBossHpRef.current = e.hp;
                setBossHpState({ hp: e.hp, maxHp: e.maxHp, phase: e.phase, name: e.name });
              }
            }
          });
        }
      }

      // Interact with chests — only the nearest chest in range (never two in one press)
      g.interactCooldown = Math.max(0, g.interactCooldown - dt);
      if ((keys["e"] || touch.interact) && g.interactCooldown <= 0 && !showKnowledgeCard) {
        let openedOne = false;
        const nearKnowledge = g.chests
          .filter(c => !c.opened && Math.hypot(c.x - p.x, c.y - p.y) < TILE * 1.5)
          .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
        if (nearKnowledge.length > 0) {
          const c = nearKnowledge[0];
          c.opened = true;
          g.chestsOpened++;
          g.interactCooldown = 600;
          openedOne = true;
          onCollectKnowledge(c.knowledge);
          spawnChestParticles(g, c.x + 20, c.y + 20);
          if (g.chestsOpened >= g.chestsRequired && !g.bossSpawned) {
            g.bossSpawned = true;
            g.boss = spawnBoss(g.bossRoom, floor);
            setBossHpState({ hp: g.boss.hp, maxHp: g.boss.maxHp, phase: 1, name: g.boss.name });
            lastBossHpRef.current = g.boss.hp;
            onMessage(`${g.boss.name} has appeared! Head to the final room!`);
          }
        }

        // Loot Chest (appears after boss defeat)
        if (!openedOne && g.lootChest && !g.lootChest.opened) {
          if (Math.hypot(g.lootChest.x - p.x, g.lootChest.y - p.y) < TILE * 2.4) {
            g.lootChest.opened = true;
            g.interactCooldown = 600;
            spawnChestParticles(g, g.lootChest.x + 20, g.lootChest.y + 20);
            for (let i = 0; i < 20; i++) spawnChestParticles(g, g.lootChest.x + 20, g.lootChest.y + 20);
            onMessage("Loot Chest opened! Time to prove your knowledge!");
            setTimeout(() => onDoorReached(), 1500);
          }
        }
      }

      // Door interaction (legacy fallback — kept in case loot chest is missed)
      if (g.bossDefeated && !g.doorOpen && !g.lootChest) {
        if (Math.hypot(g.door.x - p.x, g.door.y - p.y) < TILE * 1.5) {
          if (keys["e"] || touch.interact) {
            g.doorOpen = true;
            onDoorReached();
          }
        }
      }

      // Enemy AI
      g.enemies.forEach(e => {
        if (e.hp <= 0) return;
        e.hit = Math.max(0, e.hit - dt);
        const dist = Math.hypot(p.x - e.x, p.y - e.y);
        if (dist < 250) {
          const angle = Math.atan2(p.y - e.y, p.x - e.x);
          if (dist > e.range) {
            const enx = e.x + Math.cos(angle) * e.speed * dt * 0.04;
            const eny = e.y + Math.sin(angle) * e.speed * dt * 0.04;
            if (!isWall(g.map, enx, eny, 24, 24)) { e.x = enx; e.y = eny; }
          }
          // Enemy attack
          if (dist < e.range + 20 && g.time - e.lastAtk > 1200) {
            e.lastAtk = g.time;
            if (e.type === "darkMage") {
              g.projectiles.push({
                x: e.x + 12, y: e.y + 12,
                dx: Math.cos(angle) * 3, dy: Math.sin(angle) * 3,
                atk: e.atk, owner: "enemy", life: 800, size: 6,
              });
            } else {
              if (p.invincible <= 0) {
                if (g.shield.active) {
                  g.damageNumbers.push({ x: p.x, y: p.y - 16, val: "BLOCKED", life: 800, color: COLORS.uiGreen });
                  spawnHitParticles(g, p.x + 14, p.y + 14);
                  p.invincible = 200;
                  onXp(3);
                } else {
                  const dmg = Math.max(1, e.atk - p.def);
                  p.hp -= dmg;
                  p.invincible = 400;
                  g.damageNumbers.push({ x: p.x, y: p.y - 10, val: dmg, life: 800, color: COLORS.uiRed });
                  g.screenShake = Math.max(g.screenShake, 0.5);
                  spawnHitParticles(g, p.x + 14, p.y + 14);
                  setDamageFlash(true);
                  setTimeout(() => setDamageFlash(false), 150);
                  g.combo = 0; g.comboTimer = 0; setComboState(0);
                }
              }
            }
          }
          e.dir = Math.cos(angle) > 0 ? 1 : 3;
        }
      });

      // Remove dead enemies
      g.enemies = g.enemies.filter(e => {
        if (e.hp <= 0) {
          onXp(15);
          spawnDeathParticles(g, e.x + 14, e.y + 14);
          return false;
        }
        return true;
      });

      // Boss AI
      if (g.boss && g.boss.hp > 0) {
        const b = g.boss;
        b.hit = Math.max(0, b.hit - dt);
        const dist = Math.hypot(p.x - b.x, p.y - b.y);
        const angle = Math.atan2(p.y - b.y, p.x - b.x);
        const oldPhase = b.phase;
        b.phase = b.hp < b.maxHp * 0.33 ? 3 : b.hp < b.maxHp * 0.66 ? 2 : 1;
        // Update reactive boss HP on phase change
        if (oldPhase !== b.phase) {
          setBossHpState({ hp: b.hp, maxHp: b.maxHp, phase: b.phase, name: b.name });
        }

        if (dist > b.range) {
          const sp = b.speed * (b.phase === 3 ? 1.5 : 1) * dt * 0.04;
          const bnx = b.x + Math.cos(angle) * sp;
          const bny = b.y + Math.sin(angle) * sp;
          if (!isWall(g.map, bnx, bny, 36, 36)) { b.x = bnx; b.y = bny; }
        }

        const fireRate = b.phase === 3 ? Math.max(300, 600 - floor * 30) : Math.max(500, 900 - floor * 40);
        if (g.time - b.lastAtk > fireRate) {
          b.lastAtk = g.time;
          const projSpeed = 3 + floor * 0.3;
          if (b.phase >= 2) {
            const count = b.phase === 3 ? Math.min(12, 8 + floor) : Math.min(8, 4 + Math.floor(floor * 0.5));
            for (let i = 0; i < count; i++) {
              const a = angle + (Math.PI * 2 / count) * i;
              g.projectiles.push({
                x: b.x + 18, y: b.y + 18, dx: Math.cos(a) * projSpeed, dy: Math.sin(a) * projSpeed,
                atk: b.atk, owner: "enemy", life: 1000, size: 8,
              });
            }
          } else if (dist < b.range + 30 && p.invincible <= 0) {
            if (g.shield.active) {
              g.damageNumbers.push({ x: p.x, y: p.y - 16, val: "BLOCKED", life: 800, color: COLORS.uiGreen });
              p.invincible = 200;
              onXp(5);
            } else {
              const dmg = Math.max(1, b.atk - p.def);
              p.hp -= dmg;
              p.invincible = 400;
              g.damageNumbers.push({ x: p.x, y: p.y - 10, val: dmg, life: 800, color: COLORS.uiRed });
              g.screenShake = Math.max(g.screenShake, 0.8);
              setDamageFlash(true);
              setTimeout(() => setDamageFlash(false), 150);
              g.combo = 0; g.comboTimer = 0; setComboState(0);
            }
          }

          // Spawn minions in phase 2+
          b.spawnTimer += dt;
          const spawnCD = Math.max(2000, 5000 - floor * 400);
          const maxMinions = Math.min(10, 4 + floor);
          if (b.spawnTimer > spawnCD && g.enemies.length < maxMinions) {
            b.spawnTimer = 0;
            const minionHp = 15 + floor * 8;
            const types = ["skeleton", "darkMage", "phisher"];
            const mType = types[Math.floor(Math.random() * types.length)];
            g.enemies.push({
              id: `bs_${g.time}`, type: mType,
              x: b.x + (Math.random() - 0.5) * 80, y: b.y + (Math.random() - 0.5) * 80,
              hp: minionHp, maxHp: minionHp, atk: 4 + floor * 2, speed: 2 + floor * 0.15, range: mType === "darkMage" ? 140 : 35, lastAtk: 0, hit: 0, dir: 0,
            });
          }
        }
      }

      // Projectiles
      g.projectiles = g.projectiles.filter(proj => {
        proj.x += proj.dx * dt * 0.1;
        proj.y += proj.dy * dt * 0.1;
        proj.life -= dt;
        if (proj.life <= 0) return false;
        const gx = Math.floor(proj.x / TILE), gy = Math.floor(proj.y / TILE);
        if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS || g.map[gy][gx] === 1) return false;

        if (proj.owner === "player") {
          const targets = [...g.enemies, ...(g.boss ? [g.boss] : [])];
          for (const e of targets) {
            if (e.hp <= 0) continue;
            if (Math.hypot(proj.x - e.x - 14, proj.y - e.y - 14) < 24) {
              g.combo++;
              g.comboTimer = 2000;
              setComboState(g.combo);
              const comboMult = 1 + Math.min(g.combo * 0.1, 0.5);
              const dmg = Math.max(1, Math.floor((proj.atk + Math.floor(Math.random() * 4)) * comboMult));
              e.hp -= dmg;
              e.hit = 200;
              const dmgColor = g.combo >= 5 ? "#ff44ff" : g.combo >= 3 ? COLORS.uiAccent : COLORS.uiGold;
              g.damageNumbers.push({ x: e.x + (Math.random()-0.5)*12, y: e.y - 10, val: dmg, life: 800, color: dmgColor });
              g.screenShake = Math.max(g.screenShake, 0.2);
              spawnHitParticles(g, proj.x, proj.y);
              // Update boss HP reactively
              if (e.type === "boss" && lastBossHpRef.current !== e.hp) {
                lastBossHpRef.current = e.hp;
                setBossHpState({ hp: e.hp, maxHp: e.maxHp, phase: e.phase, name: e.name });
              }
              return false;
            }
          }
        } else if (proj.owner === "enemy") {
          if (Math.hypot(proj.x - p.x - 14, proj.y - p.y - 14) < 20 && p.invincible <= 0) {
            if (g.shield.active) {
              // Shield blocks the hit!
              g.damageNumbers.push({ x: p.x, y: p.y - 16, val: "BLOCKED", life: 800, color: COLORS.uiGreen });
              spawnHitParticles(g, proj.x, proj.y);
              onXp(3);
              return false;
            }
            const dmg = Math.max(1, proj.atk - p.def);
            p.hp -= dmg;
            p.invincible = 400;
            g.damageNumbers.push({ x: p.x, y: p.y - 10, val: dmg, life: 800, color: COLORS.uiRed });
            g.screenShake = Math.max(g.screenShake, 0.4);
            setDamageFlash(true);
            setTimeout(() => setDamageFlash(false), 150);
            g.combo = 0; g.comboTimer = 0; setComboState(0);
            return false;
          }
        }
        return true;
      });

      /* Boss defeat must run after ALL damage sources. Previously it lived only inside
         `if (g.boss && g.boss.hp > 0)` — when melee or a projectile brought HP to 0,
         that block was skipped forever, so no loot chest and no quiz. */
      if (g.boss && g.boss.hp <= 0) {
        const b = g.boss;
        g.bossDefeated = true;
        const bossName = b.name || "The Boss";
        const lootX = b.x;
        const lootY = b.y;
        g.boss = null;
        setBossHpState({ hp: 0, maxHp: b.maxHp, phase: 3, name: bossName });
        onBossDefeated();
        for (let i = 0; i < 30; i++) spawnDeathParticles(g, lootX + 18, lootY + 18);
        setTimeout(() => {
          if (gameRef.current) {
            gameRef.current.lootChest = { x: lootX, y: lootY, opened: false };
            onMessage(`${bossName} defeated! A Loot Chest appeared — open it with [E]!`);
          }
        }, 1200);
      }

      // Particles
      g.particles = g.particles.filter(pt => {
        pt.x += pt.dx * dt * 0.05;
        pt.y += pt.dy * dt * 0.05;
        pt.life -= dt;
        return pt.life > 0;
      });

      // Damage numbers
      g.damageNumbers = g.damageNumbers.filter(d => {
        d.y -= dt * 0.03;
        d.life -= dt;
        return d.life > 0;
      });

      // Player invincibility
      if (p.invincible > 0) p.invincible -= dt;

      // Player death
      if (p.hp <= 0) onPlayerDied();

      // Reset touch single-press
      touch.interact = false;
    };

    const draw = (ctx, canvas) => {
      const g = gameRef.current;
      if (!g) return;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      ctx.save();
      // Screen shake
      if (g.screenShake > 0) {
        ctx.translate(
          (Math.random() - 0.5) * g.screenShake * 8,
          (Math.random() - 0.5) * g.screenShake * 8
        );
      }
      ctx.translate(-g.camera.x, -g.camera.y);

      // Draw map
      const startCol = Math.max(0, Math.floor(g.camera.x / TILE));
      const endCol = Math.min(COLS, Math.ceil((g.camera.x + W) / TILE) + 1);
      const startRow = Math.max(0, Math.floor(g.camera.y / TILE));
      const endRow = Math.min(ROWS, Math.ceil((g.camera.y + H) / TILE) + 1);

      for (let r = startRow; r < endRow; r++) {
        for (let c = startCol; c < endCol; c++) {
          const x = c * TILE, y = r * TILE;
          if (g.map[r][c] === 1) {
            ctx.fillStyle = (r + c) % 2 === 0 ? COLORS.wall : COLORS.wallDark;
            ctx.fillRect(x, y, TILE, TILE);
            // Brick pattern
            ctx.strokeStyle = COLORS.wallLight;
            ctx.lineWidth = 0.5;
            ctx.strokeRect(x + 2, y + 2, TILE / 2 - 2, TILE / 2 - 2);
            ctx.strokeRect(x + TILE / 2 + 1, y + TILE / 2 + 1, TILE / 2 - 3, TILE / 2 - 3);
          } else {
            ctx.fillStyle = (r + c) % 2 === 0 ? COLORS.floor : COLORS.floorAlt;
            ctx.fillRect(x, y, TILE, TILE);
          }
        }
      }

      // Torches
      g.torches.forEach(t => {
        const tx = t.x * TILE + TILE / 2, ty = t.y * TILE + TILE / 2;
        const flicker = 0.8 + Math.sin(g.time * 0.008 + t.x * 3) * 0.2;
        const grad = ctx.createRadialGradient(tx, ty, 0, tx, ty, TILE * 3 * flicker);
        grad.addColorStop(0, `rgba(255,136,50,${0.15 * flicker})`);
        grad.addColorStop(1, "rgba(255,136,50,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(tx - TILE * 3, ty - TILE * 3, TILE * 6, TILE * 6);
        // Torch flame
        ctx.fillStyle = COLORS.torch;
        ctx.beginPath();
        ctx.arc(tx, ty - 4, 4 * flicker, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffcc44";
        ctx.beginPath();
        ctx.arc(tx, ty - 6, 2 * flicker, 0, Math.PI * 2);
        ctx.fill();
      });

      // Chests
      g.chests.forEach(c => {
        const cx = c.x, cy = c.y;
        if (c.opened) {
          ctx.fillStyle = "#665522";
          ctx.fillRect(cx + 4, cy + 8, 32, 20);
          ctx.fillStyle = "#554411";
          ctx.fillRect(cx + 4, cy + 4, 32, 10);
        } else {
          // Glow
          const glow = 0.5 + Math.sin(g.time * 0.004 + c.id) * 0.3;
          const grad = ctx.createRadialGradient(cx + 20, cy + 16, 0, cx + 20, cy + 16, 40);
          grad.addColorStop(0, `rgba(255,204,50,${0.15 * glow})`);
          grad.addColorStop(1, "rgba(255,204,50,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(cx - 20, cy - 20, 80, 72);
          // Chest body
          ctx.fillStyle = COLORS.chest;
          ctx.fillRect(cx + 4, cy + 8, 32, 22);
          ctx.fillStyle = "#aa7722";
          ctx.fillRect(cx + 4, cy + 4, 32, 10);
          // Gem
          ctx.fillStyle = COLORS.chestGem;
          ctx.beginPath();
          ctx.arc(cx + 20, cy + 18, 5, 0, Math.PI * 2);
          ctx.fill();
          // Band
          ctx.fillStyle = "#ddaa33";
          ctx.fillRect(cx + 18, cy + 4, 4, 26);
        }
      });

      // Loot Chest (special — appears after boss defeat)
      if (g.lootChest && !g.lootChest.opened) {
        const lx = g.lootChest.x, ly = g.lootChest.y;
        const pulse = 0.6 + Math.sin(g.time * 0.005) * 0.4;
        // Large golden aura
        const lootGrad = ctx.createRadialGradient(lx + 20, ly + 16, 0, lx + 20, ly + 16, 60);
        lootGrad.addColorStop(0, `rgba(255,204,50,${0.25 * pulse})`);
        lootGrad.addColorStop(0.5, `rgba(255,170,0,${0.1 * pulse})`);
        lootGrad.addColorStop(1, "rgba(255,204,50,0)");
        ctx.fillStyle = lootGrad;
        ctx.fillRect(lx - 40, ly - 40, 120, 112);
        // Chest body (larger, golden)
        ctx.fillStyle = "#ddaa22";
        ctx.fillRect(lx, ly + 4, 40, 28);
        ctx.fillStyle = "#cc9900";
        ctx.fillRect(lx, ly - 2, 40, 12);
        // Gold bands
        ctx.fillStyle = "#ffdd44";
        ctx.fillRect(lx + 18, ly - 2, 4, 34);
        ctx.fillRect(lx, ly + 10, 40, 3);
        // Gem (diamond)
        ctx.fillStyle = "#44ffdd";
        ctx.beginPath();
        ctx.arc(lx + 20, ly + 18, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#88ffee";
        ctx.beginPath();
        ctx.arc(lx + 20, ly + 18, 4, 0, Math.PI * 2);
        ctx.fill();
        // "LOOT" label
        ctx.fillStyle = COLORS.uiGold;
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText("★ LOOT ★", lx + 20, ly - 10);
        // [E] prompt
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px monospace";
        ctx.fillText("[E]", lx + 20, ly - 20);
        // Floating particles around loot chest
        for (let sp = 0; sp < 4; sp++) {
          const sa = g.time * 0.003 + (Math.PI * 2 / 4) * sp;
          const sr = 24 + Math.sin(g.time * 0.005 + sp) * 6;
          ctx.fillStyle = `rgba(255,204,50,${0.5 + Math.sin(g.time * 0.008 + sp) * 0.3})`;
          ctx.beginPath();
          ctx.arc(lx + 20 + Math.cos(sa) * sr, ly + 14 + Math.sin(sa) * sr, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Door — fallback exit only if no Loot Chest is active (Loot Chest is the primary flow)
      if (g.bossDefeated && !g.lootChest) {
        const dx = g.door.x, dy = g.door.y;
        // Arch
        ctx.fillStyle = COLORS.doorFrame;
        ctx.fillRect(dx, dy, 36, 44);
        ctx.fillStyle = g.doorOpen ? COLORS.floor : COLORS.door;
        ctx.fillRect(dx + 4, dy + 4, 28, 36);
        if (!g.doorOpen) {
          // Lock glow
          ctx.fillStyle = COLORS.uiAccent;
          ctx.beginPath();
          ctx.arc(dx + 18, dy + 22, 4, 0, Math.PI * 2);
          ctx.fill();
          // "E" prompt
          ctx.fillStyle = COLORS.uiAccent;
          ctx.font = "bold 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText("[E]", dx + 18, dy - 4);
        }
      }

      // Enemies
      g.enemies.forEach(e => {
        if (e.hp <= 0) return;
        const flash = e.hit > 0;
        drawEnemy(ctx, e, g.time, flash);
        // HP bar
        if (e.hp < e.maxHp) {
          ctx.fillStyle = "#000";
          ctx.fillRect(e.x, e.y - 6, 28, 4);
          ctx.fillStyle = COLORS.hpBar;
          ctx.fillRect(e.x, e.y - 6, 28 * (e.hp / e.maxHp), 4);
        }
      });

      // Boss
      if (g.boss && g.boss.hp > 0) {
        const b = g.boss;
        const flash = b.hit > 0;
        // Boss body (larger)
        ctx.fillStyle = flash ? "#fff" : COLORS.boss;
        ctx.fillRect(b.x - 4, b.y - 4, 44, 44);
        ctx.fillStyle = flash ? "#ddd" : COLORS.bossArmor;
        ctx.fillRect(b.x, b.y, 36, 36);
        // Boss face
        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(b.x + 6, b.y + 8, 6, 6);
        ctx.fillRect(b.x + 24, b.y + 8, 6, 6);
        ctx.fillStyle = COLORS.boss;
        ctx.fillRect(b.x + 10, b.y + 22, 16, 4);
        // Crown
        ctx.fillStyle = "#ffaa00";
        ctx.fillRect(b.x + 4, b.y - 10, 28, 8);
        ctx.fillRect(b.x + 2, b.y - 14, 6, 6);
        ctx.fillRect(b.x + 15, b.y - 16, 6, 8);
        ctx.fillRect(b.x + 28, b.y - 14, 6, 6);
        // HP bar
        ctx.fillStyle = "#000";
        ctx.fillRect(b.x - 8, b.y - 20, 52, 6);
        ctx.fillStyle = b.phase === 3 ? "#ff2222" : b.phase === 2 ? "#ff6622" : COLORS.hpBar;
        ctx.fillRect(b.x - 8, b.y - 20, 52 * (b.hp / b.maxHp), 6);
      }

      // Player
      const p = g.player;
      const cls = CLASSES[playerClass];
      const blink = p.invincible > 0 && Math.floor(g.time / 100) % 2;
      if (!blink) {
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(p.x + 14, p.y + 30, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = cls.color;
        ctx.fillRect(p.x + 2, p.y + 6, 24, 22);
        // Head
        ctx.fillStyle = cls.colorLight;
        ctx.fillRect(p.x + 6, p.y - 2, 16, 14);
        // Eyes
        ctx.fillStyle = "#fff";
        ctx.fillRect(p.x + 9, p.y + 2, 4, 4);
        ctx.fillRect(p.x + 17, p.y + 2, 4, 4);
        ctx.fillStyle = "#111";
        ctx.fillRect(p.x + 10, p.y + 3, 2, 2);
        ctx.fillRect(p.x + 18, p.y + 3, 2, 2);

        if (playerClass === "mage") {
          // Hat
          ctx.fillStyle = cls.color;
          ctx.beginPath();
          ctx.moveTo(p.x + 14, p.y - 14);
          ctx.lineTo(p.x + 4, p.y + 2);
          ctx.lineTo(p.x + 24, p.y + 2);
          ctx.fill();
        } else if (playerClass === "warrior") {
          // Sword (always visible, animates on attack)
          const sOff = p.atkAnim > 0 ? 8 : 0;
          ctx.fillStyle = "#aabbcc";
          ctx.fillRect(p.x + 26, p.y + 4 - sOff, 4, 18);
          ctx.fillStyle = "#887744";
          ctx.fillRect(p.x + 24, p.y + 18 - sOff, 8, 4);
        } else {
          // Shield
          ctx.fillStyle = "#558855";
          ctx.fillRect(p.x - 4, p.y + 6, 8, 16);
          ctx.fillStyle = "#77aa77";
          ctx.fillRect(p.x - 2, p.y + 8, 4, 12);
        }
      }

      // Attack animation for mage
      if (playerClass === "mage" && p.atkAnim > 0) {
        ctx.fillStyle = `rgba(68,221,255,${p.atkAnim / 200 * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.x + 14, p.y + 14, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shield visual effect
      if (g.shield.active) {
        const shimmer = 0.4 + Math.sin(g.time * 0.012) * 0.15;
        ctx.strokeStyle = `rgba(68,255,136,${shimmer + 0.2})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x + 14, p.y + 14, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(68,255,136,${shimmer * 0.25})`;
        ctx.beginPath();
        ctx.arc(p.x + 14, p.y + 14, 20, 0, Math.PI * 2);
        ctx.fill();
        // Shield ring sparkles
        for (let si = 0; si < 4; si++) {
          const sa = (g.time * 0.003) + (Math.PI * 2 / 4) * si;
          const sx = p.x + 14 + Math.cos(sa) * 22;
          const sy = p.y + 14 + Math.sin(sa) * 22;
          ctx.fillStyle = "rgba(68,255,136,0.8)";
          ctx.fillRect(sx - 1, sy - 1, 3, 3);
        }
      }

      // Projectiles (enhanced with trails)
      g.projectiles.forEach(proj => {
        // Trail
        ctx.fillStyle = proj.owner === "player" ? "rgba(68,221,255,0.15)" : "rgba(255,68,170,0.15)";
        ctx.beginPath();
        ctx.arc(proj.x - proj.dx * 2, proj.y - proj.dy * 2, proj.size + 2, 0, Math.PI * 2);
        ctx.fill();
        // Outer glow
        ctx.fillStyle = proj.owner === "player" ? "rgba(68,221,255,0.25)" : "rgba(255,68,170,0.25)";
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.size + 5, 0, Math.PI * 2);
        ctx.fill();
        // Core
        ctx.fillStyle = proj.owner === "player" ? COLORS.projectile : COLORS.projectileEnemy;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.size, 0, Math.PI * 2);
        ctx.fill();
        // Bright center
        ctx.fillStyle = proj.owner === "player" ? "rgba(200,240,255,0.7)" : "rgba(255,200,220,0.7)";
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Particles
      g.particles.forEach(pt => {
        ctx.fillStyle = pt.color || COLORS.particle;
        ctx.globalAlpha = pt.life / pt.maxLife;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        ctx.globalAlpha = 1;
      });

      // Damage numbers (enhanced)
      g.damageNumbers.forEach(d => {
        ctx.globalAlpha = d.life / 800;
        const isBlocked = d.val === "BLOCKED";
        const fontSize = isBlocked ? 12 : 14 + Math.min(4, String(d.val).length);
        ctx.font = `bold ${fontSize}px monospace`;
        ctx.textAlign = "center";
        // Outline
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 3;
        ctx.strokeText(isBlocked ? "BLOCKED" : d.val, d.x + 14, d.y);
        // Fill
        ctx.fillStyle = d.color;
        ctx.fillText(isBlocked ? "BLOCKED" : d.val, d.x + 14, d.y);
        ctx.globalAlpha = 1;
      });

      ctx.restore();

      // ─── MINIMAP ────────────────────────────
      const mmScale = 3;
      const mmX = W - COLS * mmScale - 10;
      const mmY = 10;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(mmX - 2, mmY - 2, COLS * mmScale + 4, ROWS * mmScale + 4);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          ctx.fillStyle = g.map[r][c] === 1 ? "#1a2832" : "#2a4050";
          ctx.fillRect(mmX + c * mmScale, mmY + r * mmScale, mmScale, mmScale);
        }
      }
      // Player on minimap
      ctx.fillStyle = cls.colorLight;
      ctx.fillRect(mmX + (p.x / TILE) * mmScale - 1, mmY + (p.y / TILE) * mmScale - 1, 3, 3);
      // Chests on minimap
      g.chests.forEach(c => {
        if (!c.opened) {
          ctx.fillStyle = COLORS.uiGold;
          ctx.fillRect(mmX + (c.x / TILE) * mmScale, mmY + (c.y / TILE) * mmScale, 2, 2);
        }
      });
      // Boss on minimap
      if (g.boss && g.boss.hp > 0) {
        ctx.fillStyle = COLORS.uiRed;
        ctx.fillRect(mmX + (g.boss.x / TILE) * mmScale - 1, mmY + (g.boss.y / TILE) * mmScale - 1, 4, 4);
      }
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [playerClass, floor, initGame]);

  // Canvas resize
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight - 80;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const cls = CLASSES[playerClass];
  const g = gameRef.current;
  const playerHp = g ? g.player.hp : cls.hp;
  const playerMaxHp = g ? g.player.maxHp : cls.hp;
  const chestsCount = g ? g.chestsOpened : 0;
  const chestsNeeded = g ? g.chestsRequired : getChestsRequired(floor);

  return (
    <div style={{ width: "100%", height: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column", fontFamily: "'Courier New', monospace", position: "relative", overflow: "hidden" }}>
      <style>{`@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}} @keyframes fadeOut{from{opacity:1}to{opacity:0}} @keyframes msgIn{from{opacity:0;transform:translate(-50%,-20px)}to{opacity:1;transform:translate(-50%,0)}}`}</style>
      {/* HUD */}
      <div style={{ height: 44, background: "rgba(10,14,23,0.95)", borderBottom: `1px solid ${COLORS.uiPanelBorder}`, display: "flex", alignItems: "center", padding: "0 12px", gap: 12, flexShrink: 0, zIndex: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 14 }}>{cls.icon}</span>
          <span style={{ color: cls.colorLight, fontSize: 12, fontWeight: 700 }}>F{floor}</span>
        </div>
        {/* HP Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 100 }}>
          <span style={{ color: COLORS.uiRed, fontSize: 11 }}>HP</span>
          <div style={{ width: 80, height: 8, background: "#0a1520", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ width: `${Math.max(0, (playerHp / playerMaxHp) * 100)}%`, height: "100%", background: playerHp < playerMaxHp * 0.3 ? "#ff2222" : COLORS.hpBar, borderRadius: 4, transition: "width 0.3s" }} />
          </div>
          <span style={{ color: "#5a8a9a", fontSize: 10 }}>{Math.max(0, Math.floor(playerHp))}</span>
        </div>
        {/* Chests */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 12 }}>📦</span>
          <span style={{ color: chestsCount >= chestsNeeded ? COLORS.uiGreen : COLORS.uiGold, fontSize: 12, fontWeight: 700 }}>{chestsCount}/{chestsNeeded}</span>
        </div>
        {/* XP + Stamina (demo bonus from Knowledge Gate) */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ color: COLORS.uiAccent, fontSize: 11 }}>⭐{runXp}xp</span>
          {bonusStamina > 0 && <span style={{ color: "#88ddff", fontSize: 10, fontWeight: 700 }}>⚡+{bonusStamina} STA</span>}
        </div>
        {/* Streak */}
        <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 12 }}>🔥</span>
          <span style={{ color: COLORS.uiGold, fontSize: 11 }}>{streak}</span>
        </div>
        {/* Hearts */}
        <div style={{ display: "flex", gap: 1, marginLeft: "auto" }}>
          {Array(maxHearts).fill(0).map((_, i) => (
            <span key={i} style={{ fontSize: 12, opacity: i < hearts ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: "relative" }}>
        <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />

        {/* Mobile controls */}
        <div style={{ position: "absolute", bottom: 16, left: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, opacity: 0.7, zIndex: 20 }}>
          <button onTouchStart={() => touchRef.current.dy = -1} onTouchEnd={() => touchRef.current.dy = 0} onMouseDown={() => touchRef.current.dy = -1} onMouseUp={() => touchRef.current.dy = 0}
            style={dpadBtn}>▲</button>
          <div style={{ display: "flex", gap: 4 }}>
            <button onTouchStart={() => touchRef.current.dx = -1} onTouchEnd={() => touchRef.current.dx = 0} onMouseDown={() => touchRef.current.dx = -1} onMouseUp={() => touchRef.current.dx = 0}
              style={dpadBtn}>◄</button>
            <div style={{ width: 44, height: 44 }} />
            <button onTouchStart={() => touchRef.current.dx = 1} onTouchEnd={() => touchRef.current.dx = 0} onMouseDown={() => touchRef.current.dx = 1} onMouseUp={() => touchRef.current.dx = 0}
              style={dpadBtn}>►</button>
          </div>
          <button onTouchStart={() => touchRef.current.dy = 1} onTouchEnd={() => touchRef.current.dy = 0} onMouseDown={() => touchRef.current.dy = 1} onMouseUp={() => touchRef.current.dy = 0}
            style={dpadBtn}>▼</button>
        </div>

        {/* Action buttons */}
        <div style={{ position: "absolute", bottom: 16, right: 16, display: "flex", gap: 8, zIndex: 20 }}>
          <button onTouchStart={() => { touchRef.current.shield = true; }} onTouchEnd={() => {}}
            onMouseDown={() => { touchRef.current.shield = true; }} onMouseUp={() => {}}
            style={{ ...dpadBtn, width: 56, height: 56, background: shieldState.active ? "rgba(68,255,136,0.4)" : "rgba(68,255,136,0.15)", borderColor: shieldState.active ? COLORS.uiGreen : "#3a5a4a", fontSize: 14, color: COLORS.uiGreen }}>🛡️</button>
          <button onTouchStart={() => { keysRef.current[" "] = true; touchRef.current.attack = true; }} onTouchEnd={() => { keysRef.current[" "] = false; touchRef.current.attack = false; }}
            onMouseDown={() => { keysRef.current[" "] = true; touchRef.current.attack = true; }} onMouseUp={() => { keysRef.current[" "] = false; touchRef.current.attack = false; }}
            style={{ ...dpadBtn, width: 56, height: 56, background: "rgba(255,68,85,0.3)", borderColor: COLORS.uiRed, fontSize: 18 }}>⚔️</button>
          <button onTouchStart={() => { keysRef.current["e"] = true; touchRef.current.interact = true; }} onTouchEnd={() => { keysRef.current["e"] = false; }}
            onMouseDown={() => { keysRef.current["e"] = true; touchRef.current.interact = true; }} onMouseUp={() => { keysRef.current["e"] = false; }}
            style={{ ...dpadBtn, width: 56, height: 56, background: "rgba(255,204,50,0.3)", borderColor: COLORS.uiGold, fontSize: 14, color: COLORS.uiGold }}>E</button>
        </div>

        {/* Knowledge card toast */}
        {showKnowledgeCard && (
          <div style={{
            position: "absolute", bottom: 80, right: 16, width: "clamp(220px, 45vw, 340px)", background: "rgba(13,21,32,0.97)",
            border: `2px solid ${COLORS.uiGold}`, padding: "14px 18px", animation: "slideIn 0.4s ease-out",
            clipPath: "polygon(0 6px, 6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px))",
            zIndex: 30, boxShadow: "0 0 20px rgba(255,204,50,0.15)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 22 }}>{showKnowledgeCard.icon}</span>
                <span style={{ color: COLORS.uiGold, fontSize: 14, fontWeight: 700, letterSpacing: 1 }}>{showKnowledgeCard.title}</span>
              </div>
              <span style={{ color: "#4a6a7a", fontSize: 10 }}>📦 {collectedKnowledge.length}/{chestsNeeded}</span>
            </div>
            <p style={{ color: "#a0bbcc", fontSize: 12, lineHeight: 1.7, margin: "0 0 10px" }}>{showKnowledgeCard.text}</p>
            <div style={{ color: "#4a6a7a", fontSize: 10, letterSpacing: 1, textAlign: "center", marginBottom: 8 }}>📖 REMEMBER THIS FOR THE QUIZ</div>
            <button onClick={onDismissKnowledge} style={{
              width: "100%", background: `linear-gradient(135deg, ${COLORS.uiGold}33, ${COLORS.uiGold}11)`, border: `1px solid ${COLORS.uiGold}55`,
              color: COLORS.uiGold, padding: "8px", fontSize: 12, fontWeight: 700, fontFamily: "'Courier New', monospace",
              cursor: "pointer", letterSpacing: 1,
              clipPath: "polygon(0 3px, 3px 0, calc(100% - 3px) 0, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 0 calc(100% - 3px))",
            }}>
              GOT IT ✓
            </button>
          </div>
        )}

        {/* Game message */}
        {gameMessage && (
          <div style={{
            position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)",
            background: "rgba(13,21,32,0.9)", border: `1px solid ${COLORS.uiAccent}`, padding: "10px 24px",
            color: COLORS.uiAccent, fontSize: 13, fontWeight: 700, letterSpacing: 1, whiteSpace: "nowrap",
            animation: "msgIn 0.3s ease-out", zIndex: 30,
          }}>
            {gameMessage}
          </div>
        )}

        {/* Damage flash overlay */}
        {damageFlash && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(255,50,50,0.25)", pointerEvents: "none", zIndex: 15 }} />
        )}

        {/* Boss HP overlay — now reactive */}
        {bossHpState && bossHpState.hp > 0 && (
          <div style={{ position: "absolute", top: 50, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, zIndex: 20 }}>
            <span style={{ color: COLORS.uiRed, fontSize: 13, fontWeight: 900, letterSpacing: 3, textTransform: "uppercase" }}>
              {bossHpState.phase === 3 ? `⚡ ${bossHpState.name || "Boss"} ⚡` : bossHpState.phase === 2 ? `🔥 ${bossHpState.name || "Boss"} 🔥` : (bossHpState.name || "Boss")}
            </span>
            <div style={{ width: "clamp(160px, 40vw, 280px)", height: 10, background: "rgba(0,0,0,0.6)", borderRadius: 5, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div style={{
                width: `${Math.max(0, (bossHpState.hp / bossHpState.maxHp) * 100)}%`, height: "100%",
                background: bossHpState.phase === 3 ? "linear-gradient(90deg,#ff2222,#ff4444)" : bossHpState.phase === 2 ? "linear-gradient(90deg,#ff6622,#ff8844)" : `linear-gradient(90deg,${COLORS.hpBar},#ff6666)`,
                borderRadius: 5, transition: "width 0.25s ease-out",
                boxShadow: `0 0 8px ${bossHpState.phase === 3 ? "#ff222266" : bossHpState.phase === 2 ? "#ff662266" : "#ff334466"}`,
              }} />
            </div>
            <span style={{ color: "#8a9aaa", fontSize: 10 }}>{bossHpState.hp} / {bossHpState.maxHp}</span>
          </div>
        )}

        {/* Combo display */}
        {comboState >= 3 && (
          <div style={{
            position: "absolute", top: bossHpState && bossHpState.hp > 0 ? 100 : 56, left: "50%", transform: "translateX(-50%)",
            color: comboState >= 8 ? "#ff44ff" : comboState >= 5 ? COLORS.uiAccent : COLORS.uiGold,
            fontSize: comboState >= 8 ? 20 : comboState >= 5 ? 17 : 14, fontWeight: 900, letterSpacing: 2,
            textShadow: `0 0 10px ${comboState >= 8 ? "rgba(255,68,255,0.5)" : comboState >= 5 ? "rgba(68,221,255,0.5)" : "rgba(255,204,50,0.5)"}`,
            fontFamily: "'Courier New', monospace", zIndex: 20,
          }}>
            COMBO x{comboState}!
          </div>
        )}

        {/* Shield indicator */}
        <div style={{
          position: "absolute", top: 50, left: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 20,
        }}>
          <span style={{ color: shieldState.active ? COLORS.uiGreen : shieldState.cooldownPct >= 1 ? "#5a8a5a" : "#3a4a4a", fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>
            [Q] SHIELD
          </span>
          <div style={{ width: 50, height: 5, background: "#0a1520", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              width: `${shieldState.active ? 100 : shieldState.cooldownPct * 100}%`, height: "100%",
              background: shieldState.active ? COLORS.uiGreen : shieldState.cooldownPct >= 1 ? "#5a8a5a" : "#3a4a4a",
              borderRadius: 3, transition: "width 0.1s",
            }} />
          </div>
          {shieldState.active && <span style={{ color: COLORS.uiGreen, fontSize: 9, fontWeight: 700 }}>ACTIVE</span>}
        </div>
      </div>

      {/* Bottom chest tracker */}
      <div style={{ height: 36, background: "rgba(10,14,23,0.95)", borderTop: `1px solid ${COLORS.uiPanelBorder}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 12px", flexShrink: 0 }}>
        {Array(chestsNeeded).fill(0).map((_, i) => (
          <div key={i} style={{
            width: 24, height: 24, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center",
            background: i < collectedKnowledge.length ? "rgba(255,204,50,0.2)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${i < collectedKnowledge.length ? COLORS.uiGold : "#1a2a3a"}`, fontSize: 12,
            transition: "all 0.3s",
          }}>
            {i < collectedKnowledge.length ? collectedKnowledge[i].icon : ""}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SHARED STYLES ──────────────────────────────────────
const dpadBtn = {
  width: 44, height: 44, borderRadius: 8, border: `1px solid ${COLORS.uiAccent}`,
  background: "rgba(68,221,255,0.15)", color: COLORS.uiAccent, fontSize: 16,
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  fontFamily: "'Courier New', monospace", userSelect: "none", WebkitUserSelect: "none",
  touchAction: "manipulation",
};

// ─── HELPER FUNCTIONS ───────────────────────────────────
function isWall(map, x, y, w, h) {
  const margin = 4;
  const corners = [
    [x + margin, y + margin],
    [x + w - margin, y + margin],
    [x + margin, y + h - margin],
    [x + w - margin, y + h - margin],
  ];
  for (const [cx, cy] of corners) {
    const gx = Math.floor(cx / TILE);
    const gy = Math.floor(cy / TILE);
    if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return true;
    if (map[gy][gx] === 1) return true;
  }
  return false;
}

function drawEnemy(ctx, e, time, flash) {
  const colors = {
    skeleton: { body: COLORS.skeleton, head: "#d0dde4", accent: COLORS.skeletonDark },
    darkMage: { body: COLORS.darkMage, head: "#aa44aa", accent: "#661166" },
    phisher: { body: COLORS.phisher, head: "#44aa44", accent: "#226622" },
  };
  const c = colors[e.type] || colors.skeleton;
  const bob = Math.sin(time * 0.006 + e.x) * 2;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(e.x + 14, e.y + 28, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = flash ? "#fff" : c.body;
  ctx.fillRect(e.x + 4, e.y + 8 + bob, 20, 18);

  // Head
  ctx.fillStyle = flash ? "#eee" : c.head;
  ctx.beginPath();
  ctx.arc(e.x + 14, e.y + 6 + bob, 10, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = e.type === "darkMage" ? "#ff44ff" : e.type === "phisher" ? "#44ff44" : "#222";
  ctx.fillRect(e.x + 9, e.y + 4 + bob, 3, 3);
  ctx.fillRect(e.x + 16, e.y + 4 + bob, 3, 3);

  if (e.type === "darkMage") {
    // Hat
    ctx.fillStyle = flash ? "#ddd" : "#551155";
    ctx.beginPath();
    ctx.moveTo(e.x + 14, e.y - 10 + bob);
    ctx.lineTo(e.x + 2, e.y + 2 + bob);
    ctx.lineTo(e.x + 26, e.y + 2 + bob);
    ctx.fill();
    // Staff glow
    ctx.fillStyle = `rgba(255,68,255,${0.3 + Math.sin(time * 0.01) * 0.2})`;
    ctx.beginPath();
    ctx.arc(e.x + 26, e.y + 2 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "phisher") {
    // Clipboard
    ctx.fillStyle = "#aaaa88";
    ctx.fillRect(e.x + 22, e.y + 10 + bob, 8, 12);
    ctx.fillStyle = "#333";
    ctx.fillRect(e.x + 24, e.y + 13 + bob, 4, 2);
    ctx.fillRect(e.x + 24, e.y + 17 + bob, 4, 2);
  } else {
    // Skeleton sword
    ctx.fillStyle = "#8899aa";
    ctx.fillRect(e.x + 24, e.y + 6 + bob, 3, 14);
    ctx.fillStyle = "#665544";
    ctx.fillRect(e.x + 22, e.y + 18 + bob, 7, 3);
  }
}

function spawnHitParticles(g, x, y) {
  for (let i = 0; i < 8; i++) {
    g.particles.push({
      x, y, dx: (Math.random() - 0.5) * 7, dy: (Math.random() - 0.5) * 7 - 2,
      size: 2 + Math.random() * 4, life: 350 + Math.random() * 250, maxLife: 600,
      color: ["#ffcc44", "#ff8844", "#44ddff", "#ffffff"][Math.floor(Math.random() * 4)],
    });
  }
}

function spawnDeathParticles(g, x, y) {
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 / 16) * i + Math.random() * 0.3;
    const speed = 4 + Math.random() * 6;
    g.particles.push({
      x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed - 3,
      size: 3 + Math.random() * 5, life: 600 + Math.random() * 400, maxLife: 1000,
      color: ["#ff4444", "#ff8844", "#ffcc44", "#ff6644", "#ffdd66"][Math.floor(Math.random() * 5)],
    });
  }
}

function spawnChestParticles(g, x, y) {
  for (let i = 0; i < 15; i++) {
    const angle = (Math.PI * 2 / 15) * i;
    g.particles.push({
      x, y, dx: Math.cos(angle) * 4, dy: Math.sin(angle) * 4 - 2,
      size: 2 + Math.random() * 3, life: 600 + Math.random() * 200, maxLife: 800,
      color: ["#ffcc33", "#ffdd66", "#44ddff", "#33ccaa"][Math.floor(Math.random() * 4)],
    });
  }
}
