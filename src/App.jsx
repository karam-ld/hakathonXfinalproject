import { useState, useEffect, useRef, useCallback } from "react";
import DungeonOfKnowledge from "./games/DungeonOfKnowledge.jsx";

/* ─── Design Tokens ─── */
const T = {
  bg: "#0D0D14",
  card: "#16161F",
  cardHover: "#1E1E2A",
  primary: "#A855F7",
  primaryDim: "rgba(168,85,247,0.15)",
  success: "#34D399",
  warning: "#FB923C",
  gold: "#FBBF24",
  danger: "#F87171",
  text: "#F1F1F4",
  textDim: "#8B8BA3",
  textMuted: "#55556A",
  border: "#2A2A3C",
  sheet: "#12121A",
  radius: 16,
  radiusSm: 10,
};

/** Ledger Wallet home mock only — keeps hub `T` purple theme separate */
const WALLET = {
  shellBg: "#000000",
  cardBg: "rgba(255,255,255,0.055)",
  cardBorder: "rgba(255,255,255,0.08)",
  iconBg: "rgba(255,255,255,0.08)",
  navBarBg: "rgba(28,28,32,0.95)",
  navActive: "#FF6B35",
  inactiveIcon: "rgba(255,255,255,0.42)",
  successPillBg: "rgba(52,211,153,0.14)",
  dailyPillBg: "rgba(255,255,255,0.08)",
  rowDivider: "rgba(255,255,255,0.06)",
  accentPurple: "rgba(168,85,247,0.22)",
  accentPink: "rgba(236,72,153,0.12)",
};

/* ─── Fonts ─── */
const fontLink = document.createElement("link");
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;600;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

/* ─── Utility ─── */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ─── Loot Box Config ─── */
const LOOT_RARITIES = [
  { name: "Common", xp: 50, color: "#60A5FA", weight: 55, glow: "#60A5FA" },
  { name: "Rare", xp: 250, color: "#A855F7", weight: 30, glow: "#A855F7" },
  { name: "Epic", xp: 500, color: "#FB923C", weight: 12, glow: "#FB923C" },
  { name: "Legendary", xp: 1000, color: "#FBBF24", weight: 3, glow: "#FBBF24" },
];

const LOOT_ICONS = {
  Common: "✦",
  Rare: "◆",
  Epic: "★",
  Legendary: "♛",
};

function rollRarity() {
  const total = LOOT_RARITIES.reduce((s, r) => s + r.weight, 0);
  let roll = Math.random() * total;
  for (const r of LOOT_RARITIES) {
    roll -= r.weight;
    if (roll <= 0) return r;
  }
  return LOOT_RARITIES[0];
}

/* ─── Data ─── */
const TIERS = [
  { name: "Newcomer", minXP: 0, color: "#8B8BA3", icon: "🌱" },
  { name: "Explorer", minXP: 500, color: "#60A5FA", icon: "🧭" },
  { name: "Holder", minXP: 1500, color: "#34D399", icon: "💎" },
  { name: "Trader", minXP: 3500, color: "#FB923C", icon: "⚡" },
  { name: "Staker", minXP: 7000, color: "#A855F7", icon: "🔮" },
  { name: "Whale", minXP: 12000, color: "#818CF8", icon: "🐋" },
  { name: "OG", minXP: 20000, color: "#FBBF24", icon: "👑" },
  { name: "Legend", minXP: 35000, color: "#F472B6", icon: "🏆" },
];

const INITIAL_USER = {
  xp: 4200,
  streak: 23,
  longestStreak: 45,
  totalLogins: 187,
  joinDate: "2025-11-14",
  referralCode: "LEDGER-X7K9M",
  referralLink: "https://shop.ledger.com/referral?code=LEDGER-X7K9M",
  referralCount: 3,
};

const ACHIEVEMENTS = [
  { id: 0, name: "First Steps", desc: "Connect your first wallet", xp: 50, icon: "👣", done: true },
  { id: 1, name: "HODLer", desc: "Hold assets for 30 days", xp: 200, icon: "💪", done: true },
  { id: 2, name: "Swap Master", desc: "Complete 10 swaps", xp: 300, icon: "🔄", done: true },
  { id: 3, name: "Staking Pro", desc: "Stake on 3 different networks", xp: 500, icon: "🥩", done: false, progress: 2, total: 3 },
  { id: 4, name: "NFT Collector", desc: "Own 5 NFTs", xp: 250, icon: "🖼️", done: false, progress: 3, total: 5 },
  { id: 5, name: "Gas Saver", desc: "Batch 20 transactions", xp: 400, icon: "⛽", done: false, progress: 8, total: 20 },
  { id: 6, name: "Multi-Chain", desc: "Use 5 different chains", xp: 600, icon: "🌐", done: false, progress: 3, total: 5 },
  { id: 7, name: "Governance", desc: "Vote on 3 proposals", xp: 350, icon: "🗳️", done: false, progress: 1, total: 3 },
  { id: 8, name: "DeFi Degen", desc: "Interact with 10 DeFi protocols", xp: 800, icon: "🧪", done: false, progress: 4, total: 10 },
  { id: 9, name: "Security First", desc: "Enable all security features", xp: 150, icon: "🛡️", done: true },
];

const STREAK_MILESTONES = [
  { days: 7, reward: "50 Bonus XP", icon: "⚡", xp: 50 },
  { days: 14, reward: "150 Bonus XP", icon: "⚡", xp: 150 },
  { days: 30, reward: "500 Bonus XP", icon: "⚡", xp: 500 },
  { days: 60, reward: "1,000 Bonus XP", icon: "🔥", xp: 1000 },
  { days: 90, reward: "2,500 Bonus XP", icon: "🔥", xp: 2500 },
  { days: 120, reward: "5,000 Bonus XP", icon: "💎", xp: 5000 },
  { days: 180, reward: "10,000 Bonus XP", icon: "💎", xp: 10000 },
  { days: 365, reward: "25,000 Bonus XP + Legend Title", icon: "🏆", xp: 25000 },
];

const LOOT_COOLDOWN_KEY = "ledger_loot_last_opened";

/** Flat Hub XP per finished play (in-game tiers / leaderboard are separate). Dungeon > Invaders. */
const HUB_XP_DUNGEON_PLAY = 120;
const HUB_XP_INVADERS_PLAY = 50;

/** Curated highlights from the [Ledger Blog](https://www.ledger.com/blog); links open official pages (categories or release notes where a stable article URL is not bundled in-app). */
const LEDGER_NEWS_ITEMS = [
  {
    title: "Trade Different through Ledger Wallet™ 4.0",
    category: "Product",
    date: "2026-04-08",
    blurb: "New capabilities in Ledger Wallet — utility, clarity, and control across the ecosystem.",
    href: "https://www.ledger.com/blog-release-notes-trade-different",
  },
  {
    title: "Securing Your Agents With A Hardware Root of Trust",
    category: "Thought leadership",
    date: "2026-04-14",
    blurb: "Why agent workflows benefit from hardware-backed trust and clear signing.",
    href: "https://www.ledger.com/blog/category/thought-leadership",
  },
  {
    title: "Ledger Wallet 4.0: Redesigning the Home Tab Around What Matters",
    category: "Product",
    date: "2026-04-13",
    blurb: "Home tab refocused on balances, actions, and what you need day to day.",
    href: "https://www.ledger.com/blog/category/product-news",
  },
  {
    title: "Ledger Nano™ Gen5 Colors: As Unique As You Are",
    category: "Product",
    date: "2026-04-08",
    blurb: "Hardware signers with colorways that match how you use crypto.",
    href: "https://www.ledger.com/blog/category/product-news",
  },
  {
    title: "Release Notes Q1, 2026: Trade Different via Ledger Wallet 4.0",
    category: "Release Notes",
    date: "2026-04-08",
    blurb: "Quarterly roundup of Ledger Wallet updates and improvements.",
    href: "https://www.ledger.com/blog-release-notes-trade-different",
  },
  {
    title: "Security Isn’t Static: Why The Ledger Donjon Never Stops",
    category: "Donjon",
    date: "2026-04-02",
    blurb: "Continuous security research and how it feeds into product protections.",
    href: "https://www.ledger.com/blog/category/donjon",
  },
  {
    title: "Ledger Enterprise & Tangany: Securing Institutional Settlement",
    category: "Enterprise",
    date: "2026-04-02",
    blurb: "Institutional custody and settlement with enterprise-grade controls.",
    href: "https://www.ledger.com/blog/category/enterprise",
  },
  {
    title: "How AI Is Rewriting the Economics of Security",
    category: "Thought leadership",
    date: "2026-03-25",
    blurb: "Threat models, automation, and where hardware-backed keys still matter.",
    href: "https://www.ledger.com/blog/category/thought-leadership",
  },
];

/** Curated guides from [Ledger Academy](https://www.ledger.com/academy); `topic` mirrors Academy topic filters. */
const LEDGER_ACADEMY_ITEMS = [
  {
    topic: "Ledger solutions",
    title: "Ledger Nano Gen5 Colors: A signer That Reflects Your Personality & Intent",
    level: "Beginner",
    blurb: "Choosing a signer that fits your style without compromising security.",
    href: "https://www.ledger.com/academy/topics/ledgersolutions/ledger-nano-gen5-colors-a-signer-that-reflects-your-personality-intent",
  },
  {
    topic: "Ledger solutions",
    title: "What You Sign Matters: Clear Signing in Ledger Wallet 4.0",
    level: "Beginner",
    blurb: "Understand transactions before you approve them in Ledger Wallet.",
    href: "https://www.ledger.com/academy/topics/ledgersolutions/what-you-sign-matters-clear-signing-in-ledger-wallet-4-0",
  },
  {
    topic: "Ledger solutions",
    title: "Ledger Wallet 4.0: Your Gateway to More Choice in Multichain DeFi",
    level: "Beginner",
    blurb: "Explore DeFi across chains with a clearer, safer signing flow.",
    href: "https://www.ledger.com/academy/topics/ledgersolutions/ledger-wallet-4-0-your-gateway-to-more-choice-in-multichain-defi",
  },
  {
    topic: "Blockchain",
    title: "Solana vs Cardano: Which Blockchain is Better in 2026?",
    level: "Beginner",
    blurb: "Compare ecosystems, trade-offs, and how to evaluate chains for your goals.",
    href: "https://www.ledger.com/academy/topics/blockchain/cardano-vs-solana",
  },
  {
    topic: "Blockchain",
    title: "Solana Blockchain Explained: Understanding the High-Throughput, Low-Cost Network",
    level: "Beginner",
    blurb: "Throughput, fees, and what “fast” means for users and builders.",
    href: "https://www.ledger.com/academy/topics/blockchain/solana-blockchain-explained-understanding-the-high-throughput-low-cost-network",
  },
  {
    topic: "Crypto",
    title: "Bitcoin Fees Explained: How to Calculate and Minimize Your Costs",
    level: "Beginner",
    blurb: "Fee markets, batching, and habits that keep on-chain spends predictable.",
    href: "https://www.ledger.com/academy/topics/crypto/bitcoin-fees-explained-how-to-calculate-and-minimize-your-costs",
  },
  {
    topic: "DeFi",
    title: "What Is Bitcoin Yield?",
    level: "Beginner",
    blurb: "Yield sources, risks, and what to verify before moving BTC.",
    href: "https://www.ledger.com/academy/topics/defi/what-is-bitcoin-yield",
  },
  {
    topic: "DeFi",
    title: "DeFAI Explained: How AI Agents Are Transforming Decentralized Finance",
    level: "Beginner",
    blurb: "Agents, automation, and the security questions self-custody users should ask.",
    href: "https://www.ledger.com/academy/topics/defi/defai-explained-how-ai-agents-are-transforming-decentralized-finance",
  },
  {
    topic: "Security",
    title: "Crypto Wallet Security Checklist 2026: Protect Crypto with Ledger",
    level: "Beginner",
    blurb: "A practical checklist for devices, seeds, and day-to-day hygiene.",
    href: "https://www.ledger.com/academy/topics/security/crypto-wallet-security-checklist-protect-crypto-with-ledger",
  },
  {
    topic: "Security",
    title: "What Are Custodial and Non-Custodial Wallets?",
    level: "Beginner",
    blurb: "Who holds the keys, and what that means for risk and recovery.",
    href: "https://www.ledger.com/academy/topics/security/custodial-vs-non-custodial-wallets",
  },
];

/** Static Q&A for Community Chat tab (hub demo). */
const COMMUNITY_QA_ITEMS = [
  { q: "Where do I download Ledger Wallet?", a: "Use only the official site or your device’s app store. Never install from links in random emails or DMs." },
  { q: "Will Ledger ever ask for my 24-word recovery phrase?", a: "No. Anyone asking for your full phrase online is impersonating Ledger — never enter it outside your device." },
  { q: "What should I do if I see a suspicious transaction on my screen?", a: "Reject it on the device, disconnect from the DApp if needed, and verify the app and contract from official sources." },
  { q: "How is a hardware wallet different from an exchange account?", a: "With self-custody, you control the keys. On an exchange, the platform can freeze or lose funds — not your keys, not your coins." },
  { q: "Where can I report a phishing site pretending to be Ledger?", a: "Use Ledger’s official support channels and report the URL; do not engage with the scam site." },
];

/* ─── Time Helpers ─── */
function getTimeUntilNextBox() {
  const lastOpened = localStorage.getItem(LOOT_COOLDOWN_KEY);
  if (!lastOpened) return null;
  const elapsed = Date.now() - parseInt(lastOpened, 10);
  const remaining = 24 * 60 * 60 * 1000 - elapsed;
  if (remaining <= 0) return null;
  return remaining;
}

function formatCountdown(ms) {
  if (ms <= 0) return "00:00:00";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/* ─── Styles ─── */
const s = {
  /* Notification Toast — thin elegant bar */
  toast: (visible) => ({
    position: "fixed",
    top: visible ? 52 : -60,
    left: "50%",
    transform: "translateX(-50%)",
    maxWidth: 380,
    width: "calc(100% - 40px)",
    background: "rgba(30,30,42,0.88)",
    borderRadius: 40,
    padding: "8px 6px 8px 14px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    cursor: "pointer",
    zIndex: 999,
    transition: "top 0.5s cubic-bezier(.22,1,.36,1)",
    boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06) inset",
    backdropFilter: "blur(20px)",
    overflow: "hidden",
  }),
  toastProgress: (pct) => ({
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 2,
    width: `${pct}%`,
    background: "linear-gradient(90deg, #FB923C, #FBBF24)",
    borderRadius: "0 0 40px 40px",
    transition: "width 0.1s linear",
  }),
  /* Panel Overlay & Slide */
  panelOverlay: (open) => ({
    position: "fixed",
    inset: 0,
    background: open ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0)",
    zIndex: open ? 200 : -1,
    transition: "background 0.35s",
    pointerEvents: open ? "auto" : "none",
    backdropFilter: open ? "blur(4px)" : "none",
  }),
  panel: (open) => ({
    position: "fixed",
    top: 0,
    right: 0,
    width: "100%",
    maxWidth: 420,
    height: "100%",
    background: T.bg,
    transform: `translateX(${open ? 0 : "100%"})`,
    transition: "transform 0.4s cubic-bezier(.22,1,.36,1)",
    zIndex: 210,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  }),
  panelHeader: {
    padding: "16px 20px 12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: `1px solid ${T.border}`,
    flexShrink: 0,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    background: "rgba(255,255,255,0.06)",
    border: `1px solid ${T.border}`,
    color: T.textDim,
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  logo: {
    fontFamily: "'Space Mono', monospace",
    fontSize: 17,
    fontWeight: 700,
    color: T.text,
    letterSpacing: "-0.5px",
  },
  logoPurple: { color: T.primary },
  xpBadge: {
    background: T.primaryDim,
    color: T.primary,
    fontSize: 13,
    fontWeight: 600,
    padding: "5px 12px",
    borderRadius: 20,
  },
  body: {
    flex: 1,
    padding: "0 16px 24px",
    overflowY: "auto",
    overflowX: "hidden",
  },
  tabs: {
    display: "flex",
    background: "rgba(255,255,255,0.03)",
    borderBottom: `1px solid ${T.border}`,
    flexShrink: 0,
    overflowX: "auto",
    overflowY: "hidden",
    WebkitOverflowScrolling: "touch",
  },
  tab: (active) => ({
    flex: "0 0 auto",
    minWidth: 76,
    maxWidth: 112,
    padding: "12px 8px 11px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    fontSize: 11,
    fontWeight: active ? 600 : 400,
    color: active ? T.primary : T.textMuted,
    background: "none",
    border: "none",
    borderBottom: active
      ? "1px solid rgba(168, 85, 247, 0.42)"
      : "1px solid transparent",
    cursor: "pointer",
    transition: "color 0.2s, border-color 0.2s",
  }),
  extLink: {
    color: T.primary,
    fontWeight: 600,
    fontSize: 12,
    textDecoration: "none",
  },
  tabIcon: { fontSize: 18 },
  card: (extra = {}) => ({
    background: T.card,
    borderRadius: T.radius,
    padding: 18,
    marginBottom: 12,
    border: `1px solid ${T.border}`,
    ...extra,
  }),
  heading: {
    fontFamily: "'Space Mono', monospace",
    fontSize: 15,
    fontWeight: 700,
    marginBottom: 12,
    letterSpacing: "-0.3px",
  },
  subtext: {
    fontSize: 13,
    color: T.textDim,
    lineHeight: 1.5,
  },
  progressBar: () => ({
    width: "100%",
    height: 6,
    borderRadius: 3,
    background: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    position: "relative",
  }),
  progressFill: (pct, color = T.primary) => ({
    height: "100%",
    width: `${clamp(pct, 0, 100)}%`,
    borderRadius: 3,
    background: `linear-gradient(90deg, ${color}, ${color}88)`,
    transition: "width 0.6s cubic-bezier(.22,1,.36,1)",
  }),
  pillBtn: (color = T.primary, filled = true) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 20px",
    borderRadius: 24,
    fontSize: 14,
    fontWeight: 600,
    border: filled ? "none" : `1px solid ${color}`,
    background: filled ? color : "transparent",
    color: filled ? "#fff" : color,
    cursor: "pointer",
    transition: "opacity 0.15s, transform 0.15s",
  }),
  badge: (color) => ({
    display: "inline-block",
    fontSize: 11,
    fontWeight: 600,
    padding: "3px 9px",
    borderRadius: 6,
    background: `${color}22`,
    color,
  }),
  overlay: (open) => ({
    position: "fixed",
    inset: 0,
    background: open ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0)",
    zIndex: open ? 290 : -1,
    transition: "background 0.3s",
    pointerEvents: open ? "auto" : "none",
  }),
  sheet: (open) => ({
    position: "fixed",
    bottom: 0,
    left: "50%",
    transform: `translateX(-50%) translateY(${open ? 0 : "100%"})`,
    width: "100%",
    maxWidth: 420,
    maxHeight: "80vh",
    overflowY: "auto",
    background: T.sheet,
    borderRadius: "20px 20px 0 0",
    padding: "12px 20px 30px",
    zIndex: 300,
    transition: "transform 0.35s cubic-bezier(.22,1,.36,1)",
  }),
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    background: T.textMuted,
    margin: "0 auto 16px",
  },
};

/* ─── Components ─── */
function ProgressBar({ pct, color = T.primary }) {
  return (
    <div style={s.progressBar()}>
      <div style={s.progressFill(pct, color)} />
    </div>
  );
}

function BottomSheet({ open, onClose, title, children }) {
  return (
    <>
      <div style={s.overlay(open)} onClick={onClose} />
      <div style={s.sheet(open)}>
        <div style={s.sheetHandle} />
        {title && (
          <div style={{ ...s.heading, fontSize: 17, marginBottom: 16 }}>{title}</div>
        )}
        {children}
      </div>
    </>
  );
}

/* ─── Streak Notification Toast ─── */
function StreakToast({ streak, onTap, visible, elapsed }) {
  const pct = Math.max(0, 100 - (elapsed / 5000) * 100);

  return (
    <div style={s.toast(visible)} onClick={onTap}>
      <div style={{
        fontSize: 16, lineHeight: 1, flexShrink: 0,
      }}>
        🔥
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13, fontWeight: 600, color: "#F1F1F4",
        }}>
          {streak}-day streak!
        </span>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>·</span>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>
          View rewards
        </span>
      </div>
      <div style={{
        width: 28, height: 28, borderRadius: 14,
        background: "rgba(168,85,247,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        <span style={{ fontSize: 13, color: "#A855F7" }}>›</span>
      </div>
      <div style={s.toastProgress(pct)} />
    </div>
  );
}

/* ─── Loot Box Opening ─── */
function LootOpening({ onClose, onCollect }) {
  const [phase, setPhase] = useState("sealed");
  const [rarity, setRarity] = useState(null);
  const [particles, setParticles] = useState([]);

  const handleOpen = () => {
    const rolled = rollRarity();
    setRarity(rolled);
    setPhase("opening");
  };

  useEffect(() => {
    if (phase === "opening") {
      const t = setTimeout(() => {
        setPhase("revealed");
        setParticles(
          Array.from({ length: 12 }).map((_, i) => ({
            id: i,
            x: (Math.random() - 0.5) * 200,
            y: (Math.random() - 0.5) * 200,
            delay: Math.random() * 0.3,
            size: 4 + Math.random() * 6,
          }))
        );
      }, 1600);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const handleCollect = () => {
    if (rarity) {
      localStorage.setItem(LOOT_COOLDOWN_KEY, Date.now().toString());
      onCollect(rarity.xp);
    }
    onClose();
  };

  return (
    <BottomSheet open={true} onClose={onClose} title="Daily Loot Box">
      <div style={{ textAlign: "center", padding: "10px 0 10px", position: "relative", overflow: "hidden" }}>
        {phase === "sealed" && (
          <>
            <div style={{
              fontSize: 72, marginBottom: 16,
              animation: "float 2s ease-in-out infinite",
            }}>
              🎁
            </div>
            <div style={{ ...s.subtext, marginBottom: 8 }}>Your daily loot box is ready!</div>
            <div style={{
              display: "flex", justifyContent: "center", gap: 12, marginBottom: 20, flexWrap: "wrap",
            }}>
              {LOOT_RARITIES.map(r => (
                <div key={r.name} style={{
                  fontSize: 11, color: r.color, fontWeight: 600,
                  background: `${r.color}15`, padding: "3px 8px", borderRadius: 6,
                }}>
                  {r.name}: {r.xp} XP
                </div>
              ))}
            </div>
            <button style={s.pillBtn(T.primary)} onClick={handleOpen}>
              Open Loot Box
            </button>
          </>
        )}

        {phase === "opening" && (
          <div>
            <div style={{
              fontSize: 72, marginBottom: 16,
              animation: "spinGlow 0.5s ease-in-out infinite",
            }}>
              ✨
            </div>
            <div style={{ ...s.subtext }}>Revealing...</div>
          </div>
        )}

        {phase === "revealed" && rarity && (
          <>
            {/* Particles */}
            {particles.map(p => (
              <div key={p.id} style={{
                position: "absolute",
                left: "50%", top: "40%",
                width: p.size, height: p.size,
                borderRadius: "50%",
                background: rarity.color,
                opacity: 0,
                animation: `particleBurst 0.8s ${p.delay}s ease-out forwards`,
                transform: `translate(${p.x}px, ${p.y}px)`,
                pointerEvents: "none",
              }} />
            ))}

            <div style={{
              width: 100, height: 100, borderRadius: 24,
              background: `${rarity.color}18`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 50, margin: "0 auto 16px",
              border: `2px solid ${rarity.color}55`,
              boxShadow: `0 0 60px ${rarity.color}33, 0 0 120px ${rarity.color}11`,
              animation: "revealPop 0.5s cubic-bezier(.22,1,.36,1)",
            }}>
              {LOOT_ICONS[rarity.name]}
            </div>

            <div style={s.badge(rarity.color)}>{rarity.name}</div>

            <div style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 32, fontWeight: 700,
              margin: "12px 0 4px", color: rarity.color,
              textShadow: `0 0 20px ${rarity.color}44`,
            }}>
              +{rarity.xp} XP
            </div>

            <div style={{ ...s.subtext, marginBottom: 20 }}>
              {rarity.name === "Legendary" ? "Incredible luck! 🎉" :
               rarity.name === "Epic" ? "Great find! 🌟" :
               rarity.name === "Rare" ? "Nice pull! ✨" :
               "XP earned!"}
            </div>

            <button style={s.pillBtn(rarity.color)} onClick={handleCollect}>
              Collect XP
            </button>
          </>
        )}
      </div>
    </BottomSheet>
  );
}

/* ─── Cooldown Timer Display ─── */
function CooldownTimer() {
  const [remaining, setRemaining] = useState(getTimeUntilNextBox());

  useEffect(() => {
    const iv = setInterval(() => {
      setRemaining(getTimeUntilNextBox());
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  if (remaining === null) return null;

  const pct = ((24 * 60 * 60 * 1000 - remaining) / (24 * 60 * 60 * 1000)) * 100;

  return (
    <div style={s.card({
      textAlign: "center",
      background: `linear-gradient(135deg, ${T.card}, rgba(96,165,250,0.06))`,
      border: `1px solid rgba(96,165,250,0.2)`,
    })}>
      <div style={{ fontSize: 28, marginBottom: 6, opacity: 0.7 }}>🎁</div>
      <div style={{ fontSize: 12, color: T.textDim, marginBottom: 6 }}>Next loot box in</div>
      <div style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 28, fontWeight: 700,
        color: "#60A5FA", letterSpacing: 2,
      }}>
        {formatCountdown(remaining)}
      </div>
      <div style={{ marginTop: 10 }}>
        <ProgressBar pct={pct} color="#60A5FA" />
      </div>
    </div>
  );
}

/* ─── Home Tab ─── */
function HomeTab({ user, onOpenLoot }) {
  const tier = [...TIERS].reverse().find((t) => user.xp >= t.minXP) || TIERS[0];
  const tierIdx = TIERS.indexOf(tier);
  const nextTier = TIERS[tierIdx + 1];
  const xpInTier = user.xp - tier.minXP;
  const xpNeeded = nextTier ? nextTier.minXP - tier.minXP : 1;
  const pct = nextTier ? (xpInTier / xpNeeded) * 100 : 100;
  const recentAchievements = ACHIEVEMENTS.filter((a) => a.done).slice(-3).reverse();
  const canOpenLoot = getTimeUntilNextBox() === null;

  return (
    <div>
      {/* Level Card */}
      <div style={s.card({
        background: `linear-gradient(135deg, ${T.card} 0%, ${tier.color}15 100%)`,
        border: `1px solid ${tier.color}33`,
      })}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: `${tier.color}20`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, border: `2px solid ${tier.color}44`,
          }}>
            {tier.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: T.textDim, marginBottom: 2 }}>Level {tierIdx + 1}</div>
            <div style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 20, fontWeight: 700, color: tier.color,
            }}>
              {tier.name}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700 }}>
              {user.xp.toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: T.textDim }}>Total XP</div>
          </div>
        </div>
        {nextTier && (
          <>
            <ProgressBar pct={pct} color={tier.color} />
            <div style={{
              display: "flex", justifyContent: "space-between",
              marginTop: 6, fontSize: 11, color: T.textDim,
            }}>
              <span>{xpInTier.toLocaleString()} XP</span>
              <span>{nextTier.icon} {nextTier.name} — {(xpNeeded - xpInTier).toLocaleString()} XP to go</span>
            </div>
          </>
        )}
      </div>

      {/* Streak Quick View */}
      <div style={s.card()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 12, color: T.textDim, marginBottom: 2 }}>Current Streak</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 32, fontWeight: 700, color: T.warning,
              }}>
                {user.streak}
              </span>
              <span style={{ fontSize: 14, color: T.textDim }}>days</span>
            </div>
          </div>
          <div style={{ fontSize: 42, opacity: 0.9 }}>🔥</div>
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 4 }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const active = i < Math.min(user.streak % 7 || 7, 7);
            return (
              <div key={i} style={{
                flex: 1, height: 4, borderRadius: 2,
                background: active
                  ? `linear-gradient(90deg, ${T.warning}, ${T.gold})`
                  : "rgba(255,255,255,0.06)",
              }} />
            );
          })}
        </div>
      </div>

      {/* Loot Box or Timer */}
      {canOpenLoot ? (
        <div
          style={s.card({
            background: `linear-gradient(135deg, ${T.card}, ${T.primary}18)`,
            border: `1px solid ${T.primary}44`,
            textAlign: "center",
            cursor: "pointer",
          })}
          onClick={onOpenLoot}
        >
          <div style={{ fontSize: 38, marginBottom: 6 }}>🎁</div>
          <div style={{ ...s.heading, marginBottom: 4 }}>Daily Loot Box</div>
          <div style={{ ...s.subtext, marginBottom: 12 }}>Tap to reveal your XP reward!</div>
          <div style={s.pillBtn(T.primary)}>Open Now</div>
        </div>
      ) : (
        <CooldownTimer />
      )}

      {/* Recent Achievements */}
      <div style={{ ...s.heading, marginTop: 8 }}>Recent Unlocks</div>
      {recentAchievements.map((a) => (
        <div key={a.id} style={s.card({ display: "flex", alignItems: "center", gap: 12 })}>
          <div style={{ fontSize: 24 }}>{a.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</div>
            <div style={{ fontSize: 12, color: T.textDim }}>{a.desc}</div>
          </div>
          <div style={s.badge(T.success)}>+{a.xp} XP</div>
        </div>
      ))}
    </div>
  );
}

/* ─── Loot Tab (replaces Rewards) ─── */
function LootTab({ user, onOpenLoot }) {
  const canOpen = getTimeUntilNextBox() === null;

  return (
    <div>
      <div style={s.heading}>Loot Boxes</div>

      {/* Rarity Table */}
      <div style={s.card()}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: T.textDim }}>RARITY TABLE</div>
        {LOOT_RARITIES.map(r => (
          <div key={r.name} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 0",
            borderBottom: `1px solid ${T.border}`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: `${r.color}18`, border: `1px solid ${r.color}33`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, color: r.color,
              }}>
                {LOOT_ICONS[r.name]}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: r.color }}>{r.name}</div>
                <div style={{ fontSize: 11, color: T.textDim }}>{r.weight}% chance</div>
              </div>
            </div>
            <div style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 15, fontWeight: 700, color: r.color,
            }}>
              +{r.xp} XP
            </div>
          </div>
        ))}
      </div>

      {/* Open or Timer */}
      {canOpen ? (
        <div
          style={s.card({
            textAlign: "center", cursor: "pointer",
            background: `linear-gradient(135deg, ${T.card}, ${T.primary}18)`,
            border: `1px solid ${T.primary}44`,
          })}
          onClick={onOpenLoot}
        >
          <div style={{ fontSize: 42, marginBottom: 8 }}>🎁</div>
          <div style={{ ...s.heading, marginBottom: 4 }}>Open Daily Loot Box</div>
          <div style={{ ...s.subtext, marginBottom: 14 }}>Roll for XP — one box every 24 hours</div>
          <div style={s.pillBtn(T.primary)}>Open Now</div>
        </div>
      ) : (
        <CooldownTimer />
      )}

      {/* XP History preview */}
      <div style={{ ...s.heading, marginTop: 8 }}>How It Works</div>
      <div style={s.card()}>
        <div style={{ ...s.subtext, lineHeight: 1.7 }}>
          Open one loot box every 24 hours to earn XP. Each box randomly
          awards XP based on rarity. Accumulate XP to level up your tier
          and unlock streak milestones for bonus XP.
        </div>
      </div>
    </div>
  );
}

/* ─── Achieve tab: collapsible Rewards vs Mini-games ─── */
function CollapseSection({ title, summary, open, onToggle, children }) {
  return (
    <div style={s.card({ padding: 0, marginBottom: 12, overflow: "hidden" })}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 16px",
          background: "rgba(255,255,255,0.03)",
          border: "none",
          borderBottom: open ? `1px solid ${T.border}` : "none",
          color: T.text,
          cursor: "pointer",
          textAlign: "left",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <span style={{ fontSize: 12, color: T.textMuted, width: 18 }}>{open ? "▼" : "▶"}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{title}</div>
          {summary && (
            <div style={{ fontSize: 11, color: T.textDim, marginTop: 2, fontWeight: 400 }}>{summary}</div>
          )}
        </div>
      </button>
      {open && <div style={{ padding: "12px 14px 16px" }}>{children}</div>}
    </div>
  );
}

function AchieveTab({ onOpenGame }) {
  const [rewardsOpen, setRewardsOpen] = useState(true);
  const [gamesOpen, setGamesOpen] = useState(true);
  const done = ACHIEVEMENTS.filter((a) => a.done).length;
  const totalXP = ACHIEVEMENTS.filter((a) => a.done).reduce((acc, a) => acc + a.xp, 0);

  const gameCard = (opts) => (
    <div
      key={opts.key}
      style={s.card({
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginBottom: 10,
        cursor: "pointer",
        border: opts.highlight ? `1px solid ${T.primary}55` : `1px solid ${T.border}`,
        background: opts.highlight
          ? `linear-gradient(135deg, ${T.card}, ${T.primaryDim})`
          : T.card,
      })}
      onClick={() => onOpenGame(opts.id)}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{
          fontSize: 28,
          lineHeight: 1,
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "rgba(255,255,255,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          {opts.emoji}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{opts.name}</span>
            <span style={s.badge(T.primary)}>+{opts.hubXp} XP / play</span>
          </div>
          <div style={{ fontSize: 12, color: T.textDim, marginTop: 4, lineHeight: 1.45 }}>{opts.blurb}</div>
        </div>
      </div>
      <div style={{ ...s.pillBtn(T.primary), alignSelf: "flex-start", fontSize: 13 }}>Launch</div>
    </div>
  );

  return (
    <div>
      <div style={s.card({ display: "flex", justifyContent: "space-around", textAlign: "center" })}>
        <div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 24, fontWeight: 700 }}>
            {done}/{ACHIEVEMENTS.length}
          </div>
          <div style={{ fontSize: 12, color: T.textDim }}>Completed</div>
        </div>
        <div style={{ width: 1, background: T.border }} />
        <div>
          <div style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 24, fontWeight: 700, color: T.success,
          }}>
            {totalXP.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: T.textDim }}>XP Earned</div>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <CollapseSection
        title="Rewards & achievements"
        summary="Badges like First Steps, HODLer, and progress toward open goals"
        open={rewardsOpen}
        onToggle={() => setRewardsOpen((v) => !v)}
      >
        {ACHIEVEMENTS.map((a) => {
          const pct = a.done ? 100 : ((a.progress || 0) / (a.total || 1)) * 100;
          return (
            <div key={a.id} style={s.card({
              display: "flex", alignItems: "center", gap: 12,
              opacity: a.done ? 1 : 0.85,
              marginBottom: 10,
            })}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: a.done ? `${T.success}18` : "rgba(255,255,255,0.04)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22,
                border: `1px solid ${a.done ? `${T.success}33` : T.border}`,
                flexShrink: 0,
              }}>
                {a.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</div>
                  <div style={s.badge(a.done ? T.success : T.textDim)}>
                    {a.done ? "✓ Done" : `+${a.xp} XP`}
                  </div>
                </div>
                <div style={{ fontSize: 12, color: T.textDim, margin: "3px 0 6px" }}>{a.desc}</div>
                {!a.done && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1 }}><ProgressBar pct={pct} color={T.primary} /></div>
                    <span style={{ fontSize: 11, color: T.textDim, flexShrink: 0 }}>
                      {a.progress}/{a.total}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </CollapseSection>

      <CollapseSection
        title="Mini-games"
        summary="Earn flat Hub XP per run; scores affect in-game leaderboards only"
        open={gamesOpen}
        onToggle={() => setGamesOpen((v) => !v)}
      >
        <p style={{ fontSize: 12, color: T.textDim, marginBottom: 12, lineHeight: 1.5 }}>
          Open a game full screen, then use <strong style={{ color: T.text }}>Back to Hub</strong> when you are done. Hub XP is granted once per finished run (victory, fall in the dungeon, or game over in Invaders).
        </p>
        {gameCard({
          key: "dungeon",
          id: "dungeon",
          emoji: "🧠",
          name: "Dungeon of Knowledge",
          hubXp: HUB_XP_DUNGEON_PLAY,
          blurb: "Ledger Academy quiz-maze. Higher Hub reward — performance is for the in-game board only.",
          highlight: true,
        })}
        {gameCard({
          key: "invaders",
          id: "invaders",
          emoji: "👾",
          name: "Ledger Invaders",
          hubXp: HUB_XP_INVADERS_PLAY,
          blurb: "Protect the chain. Lower Hub XP than the dungeon; leaderboard ranks by score.",
          highlight: false,
        })}
      </CollapseSection>
    </div>
  );
}

/* ─── Streak Tab ─── */
function StreakTab({ user }) {
  const [referralCopied, setReferralCopied] = useState(false);
  const [showReferral, setShowReferral] = useState(false);
  const daysOfWeek = ["M", "T", "W", "T", "F", "S", "S"];

  const today = new Date();
  const calWeeks = [];
  for (let w = 3; w >= 0; w--) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (w * 7 + (6 - d)));
      const daysAgo = Math.floor((today - date) / 86400000);
      week.push({ day: date.getDate(), active: daysAgo < user.streak, today: daysAgo === 0 });
    }
    calWeeks.push(week);
  }

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText(user.referralLink).catch(() => {});
    setReferralCopied(true);
    setTimeout(() => setReferralCopied(false), 2000);
  };

  return (
    <div>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Current", value: user.streak, icon: "🔥", color: T.warning },
          { label: "Longest", value: user.longestStreak, icon: "⭐", color: T.gold },
          { label: "Total Logins", value: user.totalLogins, icon: "📅", color: T.primary },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: T.card, borderRadius: T.radiusSm,
            padding: 14, textAlign: "center",
            border: `1px solid ${T.border}`,
          }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{stat.icon}</div>
            <div style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 20, fontWeight: 700, color: stat.color,
            }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 11, color: T.textDim }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div style={s.card()}>
        <div style={s.heading}>Activity</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 4 }}>
          {daysOfWeek.map((d, i) => (
            <div key={i} style={{ fontSize: 11, color: T.textMuted, textAlign: "center", fontWeight: 600 }}>{d}</div>
          ))}
        </div>
        {calWeeks.map((week, wi) => (
          <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 6 }}>
            {week.map((d, di) => (
              <div key={di} style={{
                aspectRatio: "1", borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: d.today ? 700 : 500,
                background: d.active
                  ? `linear-gradient(135deg, ${T.warning}33, ${T.gold}22)`
                  : "rgba(255,255,255,0.03)",
                color: d.active ? T.warning : T.textMuted,
                border: d.today ? `2px solid ${T.warning}`
                  : d.active ? `1px solid ${T.warning}33`
                  : `1px solid transparent`,
              }}>
                {d.day}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Milestones */}
      <div style={s.heading}>Milestones</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {STREAK_MILESTONES.map((m) => {
          const reached = user.longestStreak >= m.days;
          const pct = reached ? 100 : clamp((user.streak / m.days) * 100, 0, 99);
          return (
            <div key={m.days} style={s.card({
              display: "flex", alignItems: "center", gap: 12,
              opacity: reached ? 1 : 0.7, marginBottom: 0,
            })}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: reached ? `${T.gold}20` : "rgba(255,255,255,0.04)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18,
                border: `1px solid ${reached ? `${T.gold}44` : T.border}`,
                flexShrink: 0,
              }}>
                {reached ? m.icon : "🔒"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{m.days} Day Streak</span>
                  {reached && <span style={s.badge(T.gold)}>+{m.xp} XP</span>}
                </div>
                <div style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{m.reward}</div>
                {!reached && (
                  <div style={{ marginTop: 6 }}>
                    <ProgressBar pct={pct} color={T.warning} />
                    <div style={{ fontSize: 11, color: T.textDim, marginTop: 3 }}>
                      {user.streak}/{m.days} days
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Referral Link Card */}
      <div style={{ ...s.heading, marginTop: 16 }}>Referral Program</div>
      <div
        onClick={() => setShowReferral(true)}
        style={s.card({
          textAlign: "center", cursor: "pointer",
          background: `linear-gradient(135deg, ${T.card}, ${T.primary}12)`,
          border: `1px solid ${T.primary}44`,
        })}
      >
        <div style={{ fontSize: 28, marginBottom: 6 }}>🔗</div>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Your Referral Link</div>
        <div style={{ fontSize: 12, color: T.textDim }}>
          {user.referralCount} referrals — Tap to view & share
        </div>
      </div>

      {/* Referral Bottom Sheet */}
      <BottomSheet open={showReferral} onClose={() => setShowReferral(false)} title="Ledger Referral Program">
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 80, height: 80, borderRadius: 20,
            background: `${T.primary}20`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 40, margin: "0 auto 16px",
            border: `2px solid ${T.primary}44`,
            boxShadow: `0 0 40px ${T.primary}22`,
          }}>
            🔗
          </div>
          <div style={{ ...s.subtext, marginBottom: 16, lineHeight: 1.6 }}>
            Share your personal referral link with friends. When they purchase a Ledger device, you both earn <span style={{ color: T.success, fontWeight: 700 }}>Bitcoin back</span> as a reward!
          </div>
          <div style={{
            display: "flex", justifyContent: "center", gap: 24, marginBottom: 20,
            padding: "14px 0",
            borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}`,
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700, color: T.primary }}>
                {user.referralCount}
              </div>
              <div style={{ fontSize: 11, color: T.textDim }}>Referrals</div>
            </div>
            <div style={{ width: 1, background: T.border }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700, color: T.success }}>
                Active
              </div>
              <div style={{ fontSize: 11, color: T.textDim }}>Status</div>
            </div>
          </div>
          <div style={{
            background: "rgba(255,255,255,0.04)", borderRadius: 12,
            padding: "12px 14px", marginBottom: 16,
            border: `1px solid ${T.border}`, wordBreak: "break-all",
          }}>
            <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 4, fontWeight: 600 }}>YOUR REFERRAL LINK</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: T.text, lineHeight: 1.5 }}>
              {user.referralLink}
            </div>
          </div>
          <div style={{
            background: `${T.primary}10`, borderRadius: 10,
            padding: "10px 14px", marginBottom: 20,
            border: `1px solid ${T.primary}22`,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: 11, color: T.textMuted, fontWeight: 600 }}>REFERRAL CODE</div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 16, fontWeight: 700, color: T.primary }}>
                {user.referralCode}
              </div>
            </div>
          </div>
          <button style={s.pillBtn(referralCopied ? T.success : T.primary)} onClick={handleCopyReferral}>
            {referralCopied ? "✓ Copied!" : "📋 Copy Referral Link"}
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}

/* ─── News Tab ─── */
function NewsTab() {
  return (
    <div>
      <div style={s.heading}>News</div>
      <p style={{ ...s.subtext, marginBottom: 14, lineHeight: 1.55 }}>
        Short picks from the official Ledger blog — tap Read for the full story on ledger.com.
      </p>
      {LEDGER_NEWS_ITEMS.map((item) => (
        <div key={item.title} style={s.card({ padding: 14 })}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={s.badge(T.primary)}>{item.category}</span>
            <span style={{ fontSize: 11, color: T.textMuted }}>{item.date}</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 6, lineHeight: 1.35 }}>
            {item.title}
          </div>
          <p style={{ fontSize: 12, color: T.textDim, lineHeight: 1.5, margin: "0 0 12px" }}>{item.blurb}</p>
          <a href={item.href} target="_blank" rel="noopener noreferrer" style={s.extLink}>
            Read →
          </a>
        </div>
      ))}
      <div style={{ ...s.card({ padding: 14 }), textAlign: "center" }}>
        <a
          href="https://www.ledger.com/blog"
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...s.extLink, fontSize: 13 }}
        >
          Browse all articles on Ledger Blog →
        </a>
      </div>
    </div>
  );
}

/* ─── Community Tab ─── */
function CommunityTab() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [, setCooldownTick] = useState(0);
  const listRef = useRef(null);

  const cooldownLeftMs = cooldownUntil > Date.now() ? cooldownUntil - Date.now() : 0;
  const canSend = cooldownLeftMs <= 0 && draft.trim().length > 0;

  useEffect(() => {
    if (cooldownUntil <= 0 || Date.now() >= cooldownUntil) return;
    const id = setInterval(() => {
      setCooldownTick((t) => t + 1);
      if (Date.now() >= cooldownUntil) setCooldownUntil(0);
    }, 200);
    return () => clearInterval(id);
  }, [cooldownUntil]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !canSend) return;
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, text, ts: Date.now() },
    ]);
    setDraft("");
    setCooldownUntil(Date.now() + 3000);
  };

  const waitSec = cooldownLeftMs > 0 ? Math.ceil(cooldownLeftMs / 1000) : 0;

  return (
    <div>
      <div style={s.heading}>Community Chat</div>
      <p style={{ ...s.subtext, marginBottom: 12, lineHeight: 1.55 }}>
        Post to this hub-only thread (demo). You can send one message every 3 seconds.
      </p>

      <div
        ref={listRef}
        style={{
          ...s.card({ padding: 12, marginBottom: 12 }),
          maxHeight: 220,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {messages.length === 0 ? (
          <div style={{ fontSize: 12, color: T.textMuted, textAlign: "center", padding: "8px 0" }}>
            No messages yet — say hello below.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: "flex-end",
                maxWidth: "92%",
                background: `${T.primary}18`,
                border: `1px solid ${T.primary}35`,
                borderRadius: 12,
                padding: "8px 12px",
              }}
            >
              <div style={{ fontSize: 13, color: T.text, lineHeight: 1.45, wordBreak: "break-word" }}>{m.text}</div>
              <div style={{ fontSize: 10, color: T.textMuted, marginTop: 4 }}>
                {new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "flex-start" }}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message…"
          style={{
            flex: 1,
            minWidth: 0,
            padding: "10px 12px",
            borderRadius: 10,
            border: `1px solid ${T.border}`,
            background: T.sheet,
            color: T.text,
            fontSize: 13,
            fontFamily: "'DM Sans', sans-serif",
          }}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          style={{
            ...s.pillBtn(T.primary, canSend),
            opacity: canSend ? 1 : 0.45,
            cursor: canSend ? "pointer" : "not-allowed",
            flexShrink: 0,
          }}
        >
          Send
        </button>
      </div>
      {waitSec > 0 && (
        <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 16 }}>
          Wait {waitSec}s before sending again.
        </div>
      )}

      <div style={s.heading}>Q&A</div>
      <p style={{ ...s.subtext, marginBottom: 12, lineHeight: 1.55 }}>
        Quick answers — always verify on official Ledger channels for your situation.
      </p>
      {COMMUNITY_QA_ITEMS.map((item, i) => (
        <div key={i} style={s.card({ padding: 14, marginBottom: 10, background: T.sheet, border: `1px solid ${T.border}` })}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.primary, marginBottom: 6 }}>{item.q}</div>
          <div style={{ fontSize: 12, color: T.textDim, lineHeight: 1.55 }}>{item.a}</div>
        </div>
      ))}
    </div>
  );
}

/* ─── Education Tab ─── */
function EducationTab() {
  const byTopic = LEDGER_ACADEMY_ITEMS.reduce((acc, item) => {
    if (!acc[item.topic]) acc[item.topic] = [];
    acc[item.topic].push(item);
    return acc;
  }, {});
  const topicOrder = ["Ledger solutions", "Blockchain", "Crypto", "DeFi", "Security"];

  return (
    <div>
      <div style={s.heading}>Education</div>
      <p style={{ ...s.subtext, marginBottom: 14, lineHeight: 1.55 }}>
        Beginner-friendly guides from Ledger Academy — organized by topic.
      </p>
      {topicOrder.filter((t) => byTopic[t]?.length).map((topic) => (
        <div key={topic}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.textMuted, marginBottom: 10, letterSpacing: "0.04em" }}>
            {topic.toUpperCase()}
          </div>
          {byTopic[topic].map((item) => (
            <div key={item.href} style={s.card({ padding: 14 })}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={s.badge(T.success)}>{item.level}</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 6, lineHeight: 1.35 }}>
                {item.title}
              </div>
              <p style={{ fontSize: 12, color: T.textDim, lineHeight: 1.5, margin: "0 0 12px" }}>{item.blurb}</p>
              <a href={item.href} target="_blank" rel="noopener noreferrer" style={s.extLink}>
                Read →
              </a>
            </div>
          ))}
        </div>
      ))}
      <div style={{ ...s.card({ padding: 14 }), textAlign: "center" }}>
        <a
          href="https://www.ledger.com/academy"
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...s.extLink, fontSize: 13 }}
        >
          Explore Ledger Academy →
        </a>
      </div>
    </div>
  );
}

/* ─── Tab Config ─── */
const TAB_ITEMS = [
  { key: "home", label: "Home", icon: "🏠" },
  { key: "loot", label: "Loot", icon: "🎁" },
  { key: "achieve", label: "Achieve", icon: "🏆" },
  { key: "streak", label: "Streak", icon: "🔥" },
  { key: "news", label: "News", icon: "📰" },
  { key: "community", label: "Chat", icon: "💬" },
  { key: "education", label: "Education", icon: "📚" },
];

/* ─── Main App ─── */
export default function App() {
  const [hubOpen, setHubOpen] = useState(false);
  const [tab, setTab] = useState("home");
  const [lootOpen, setLootOpen] = useState(false);
  const [user, setUser] = useState(INITIAL_USER);
  /** Full-screen mini-game overlay: `dungeon` | `invaders` | null */
  const [hubGame, setHubGame] = useState(null);
  /** Wallet home: Assets vs Accounts (demo toggle) */
  const [walletSegment, setWalletSegment] = useState("assets");

  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastElapsed, setToastElapsed] = useState(0);
  const toastTimer = useRef(null);
  const toastElapsedRef = useRef(null);

  // Reset loot box cooldown on reload for demo
  useEffect(() => {
    localStorage.removeItem(LOOT_COOLDOWN_KEY);
  }, []);

  // Ledger Invaders (iframe) reports flat Hub XP on game over
  useEffect(() => {
    function onMessage(e) {
      const d = e.data;
      if (!d || d.type !== "ledger-invaders-hub") return;
      const amt = typeof d.flatXp === "number" ? d.flatXp : HUB_XP_INVADERS_PLAY;
      setUser((prev) => ({ ...prev, xp: prev.xp + amt }));
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Show notification on mount after a short delay
  useEffect(() => {
    const show = setTimeout(() => {
      setToastVisible(true);
      setToastElapsed(0);

      // Tick elapsed
      toastElapsedRef.current = setInterval(() => {
        setToastElapsed(prev => prev + 50);
      }, 50);

      // Auto-hide after 5s
      toastTimer.current = setTimeout(() => {
        setToastVisible(false);
        clearInterval(toastElapsedRef.current);
      }, 5000);
    }, 800);

    return () => {
      clearTimeout(show);
      clearTimeout(toastTimer.current);
      clearInterval(toastElapsedRef.current);
    };
  }, []);

  const handleToastTap = () => {
    setToastVisible(false);
    clearTimeout(toastTimer.current);
    clearInterval(toastElapsedRef.current);
    setHubOpen(true);
  };

  const triggerToast = () => {
    if (toastVisible) return;
    setToastElapsed(0);
    setToastVisible(true);
    toastElapsedRef.current = setInterval(() => {
      setToastElapsed(prev => prev + 50);
    }, 50);
    toastTimer.current = setTimeout(() => {
      setToastVisible(false);
      clearInterval(toastElapsedRef.current);
    }, 5000);
  };

  const handleCollectXP = (amount) => {
    setUser(prev => ({ ...prev, xp: prev.xp + amount }));
    setLootOpen(false);
  };

  return (
    <div style={{
      background: T.bg, minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif", color: T.text,
    }}>
      {/* ═══ Ledger Live Wallet Interface ═══ */}
      <div style={{
        maxWidth: 420, margin: "0 auto", position: "relative",
        height: "100vh", display: "flex", flexDirection: "column",
        overflow: "hidden",
        background: WALLET.shellBg,
        color: T.text,
      }}>
        <div
          aria-hidden
          style={{
            position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0,
            background: `radial-gradient(ellipse 90% 55% at 100% 0%, ${WALLET.accentPurple} 0%, transparent 50%), radial-gradient(ellipse 70% 45% at 92% 4%, ${WALLET.accentPink} 0%, transparent 48%)`,
          }}
        />

        {/* Status Bar */}
        <div style={{
          padding: "10px 16px 0",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontSize: 14, fontWeight: 600, color: T.text,
          position: "relative", zIndex: 1,
        }}>
          <span>9:41</span>
          <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
            <svg width="16" height="11" viewBox="0 0 16 11" fill="white"><rect x="0" y="3" width="3" height="8" rx="1" opacity=".4"/><rect x="4.5" y="2" width="3" height="9" rx="1" opacity=".6"/><rect x="9" y="0" width="3" height="11" rx="1" opacity=".8"/><rect x="13" y="0" width="3" height="11" rx="1"/></svg>
            <svg width="14" height="11" viewBox="0 0 14 11" fill="white"><path d="M7 3.5C9 3.5 10.7 4.3 12 5.5L13.5 4C11.7 2.3 9.5 1.2 7 1.2S2.3 2.3.5 4L2 5.5C3.3 4.3 5 3.5 7 3.5z" opacity=".4"/><path d="M7 6.5c1.2 0 2.3.5 3.2 1.2L11.5 6C10.1 4.8 8.6 4 7 4s-3.1.8-4.5 2L3.8 7.7C4.7 7 5.8 6.5 7 6.5z" opacity=".7"/><circle cx="7" cy="10" r="1.5"/></svg>
            <div style={{
              width: 24, height: 11, borderRadius: 3, border: "1px solid rgba(255,255,255,0.35)",
              display: "flex", alignItems: "center", padding: 1, position: "relative",
            }}>
              <div style={{ width: "70%", height: "100%", borderRadius: 2, background: "#34D399" }} />
              <div style={{ position: "absolute", right: -3, top: 3, width: 2, height: 5, borderRadius: "0 1px 1px 0", background: "rgba(255,255,255,0.35)" }} />
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{
          flex: 1, overflowY: "auto", overflowX: "hidden",
          paddingBottom: 100,
          position: "relative", zIndex: 1,
        }}>

          {/* Top bar — device (toast demo) | compass · bell · gear (hub) */}
          <div style={{
            padding: "12px 16px 8px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div
              onClick={triggerToast}
              style={{
                width: 40, height: 40, borderRadius: 14,
                background: WALLET.iconBg,
                border: `1px solid ${WALLET.cardBorder}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
              }}
              title="Device"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="7" y="3" width="10" height="18" rx="2" />
                <line x1="11" y1="18" x2="13" y2="18" />
              </svg>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 19,
                background: WALLET.iconBg,
                border: `1px solid ${WALLET.cardBorder}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }} title="Explore">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="12 6 16 10 12 14 8 10 12 6" fill={WALLET.inactiveIcon} stroke="none" opacity="0.9" />
                </svg>
              </div>
              <div style={{
                width: 38, height: 38, borderRadius: 19,
                background: WALLET.iconBg,
                border: `1px solid ${WALLET.cardBorder}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }} title="Notifications">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div
                onClick={() => setHubOpen(true)}
                style={{
                  width: 38, height: 38, borderRadius: 19,
                  background: WALLET.iconBg,
                  border: `1px solid ${WALLET.cardBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                }}
                title="Ledger Hub"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 1v2M12 21v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M1 12h2M21 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              </div>
            </div>
          </div>

          {/* Portfolio Value */}
          <div style={{ textAlign: "center", padding: "18px 16px 14px" }}>
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 38, fontWeight: 700, color: T.text,
              letterSpacing: "-1.2px", lineHeight: 1.1,
            }}>
              € 55,829<span style={{ fontSize: 22, fontWeight: 600, color: "rgba(255,255,255,0.45)" }}>.02</span>
            </div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              marginTop: 10, padding: "6px 14px",
              borderRadius: 20,
              background: WALLET.dailyPillBg,
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.success }}>+0.21%</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.45)" }}>· Today</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>›</span>
            </div>
          </div>

          {/* Action Buttons: Transfer, Swap, Buy */}
          <div style={{
            display: "flex", gap: 8, padding: "0 16px", marginBottom: 22,
          }}>
            {[
              { label: "Transfer", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 12 21 15 18" /><line x1="12" y1="17" x2="12" y2="7" /><polyline points="9 6 12 3 15 6" /></svg> },
              { label: "Swap", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="1.8" strokeLinecap="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
              { label: "Buy", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg> },
            ].map(a => (
              <div key={a.label} style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", gap: 8,
                minHeight: 0,
                background: WALLET.cardBg,
                borderRadius: 16, padding: "18px 8px 14px",
                border: `1px solid ${WALLET.cardBorder}`,
                cursor: "pointer",
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 16,
                  background: "rgba(255,255,255,0.04)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {a.icon}
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{a.label}</span>
              </div>
            ))}
          </div>

          {/* Explore the market */}
          <div style={{ padding: "0 16px" }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 12,
            }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: T.text, letterSpacing: "-0.3px" }}>Explore the market</span>
              <span style={{ fontSize: 16, color: "rgba(255,255,255,0.28)" }}>›</span>
            </div>
            <div style={{
              display: "flex", gap: 10, overflowX: "auto",
              paddingBottom: 4, marginBottom: 20,
            }}>
              <div style={{
                minWidth: 110, minHeight: 124, borderRadius: 16,
                background: "linear-gradient(160deg, #142820 0%, #0f1a14 100%)",
                padding: "14px 12px",
                border: `1px solid ${WALLET.cardBorder}`,
                flexShrink: 0,
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  margin: "0 auto 10px",
                  border: "4px solid rgba(52,211,153,0.35)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <span style={{ fontSize: 18, fontWeight: 700, color: T.text }}>53</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 4, textAlign: "center" }}>Mood</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: T.success, textAlign: "center" }}>Neutral</div>
              </div>
              {[
                { name: "RAVE", sub: "+16.02%", color: T.success, bg: "linear-gradient(160deg, #1a1e28 0%, #12141a 100%)", avatar: "👁" },
                { name: "DOT", sub: "+8.59%", color: T.success, bg: "linear-gradient(160deg, #1a1420 0%, #121018 100%)", avatar: "●" },
                { name: "PUMP", sub: "+5.49%", color: T.success, bg: "linear-gradient(160deg, #142818 0%, #0f1a12 100%)", avatar: "💊" },
              ].map(c => (
                <div key={c.name} style={{
                  minWidth: 110, minHeight: 124, borderRadius: 16,
                  background: c.bg,
                  padding: "14px 12px",
                  border: `1px solid ${WALLET.cardBorder}`,
                  flexShrink: 0,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 18,
                    background: "rgba(255,255,255,0.07)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, marginBottom: 10,
                  }}>
                    {c.avatar}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 4 }}>{c.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: c.color }}>{c.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Assets / Accounts */}
          <div style={{ padding: "0 16px", marginBottom: 14 }}>
            <div style={{
              display: "flex", padding: 4,
              borderRadius: 14,
              background: "rgba(255,255,255,0.06)",
              border: `1px solid ${WALLET.cardBorder}`,
            }}>
              <button
                type="button"
                onClick={() => setWalletSegment("assets")}
                style={{
                  flex: 1, border: "none", borderRadius: 11, padding: "10px 12px",
                  fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
                  background: walletSegment === "assets" ? "rgba(255,255,255,0.1)" : "transparent",
                  color: walletSegment === "assets" ? T.text : WALLET.inactiveIcon,
                }}
              >
                Assets
              </button>
              <button
                type="button"
                onClick={() => setWalletSegment("accounts")}
                style={{
                  flex: 1, border: "none", borderRadius: 11, padding: "10px 12px",
                  fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
                  background: walletSegment === "accounts" ? "rgba(255,255,255,0.1)" : "transparent",
                  color: walletSegment === "accounts" ? T.text : WALLET.inactiveIcon,
                }}
              >
                Accounts
              </button>
            </div>
          </div>

          {/* Asset list (demo) */}
          <div style={{ padding: "0 16px 24px" }}>
            {walletSegment === "accounts" ? (
              <p style={{ fontSize: 13, color: T.textDim, lineHeight: 1.5, padding: "8px 0" }}>
                Demo: Accounts view — switch to Assets to see holdings.
              </p>
            ) : (
              <>
                {[
                  {
                    name: "Tether USD",
                    sub: "55,044.1 USDT",
                    right: "€46,709.54",
                    change: "-2.73%",
                    changeUp: false,
                    icon: "₮",
                    color: "#26A17B",
                  },
                  {
                    name: "Bitcoin",
                    sub: "BTC",
                    right: "€6,322.46",
                    change: null,
                    changeUp: null,
                    icon: "₿",
                    color: "#F7931A",
                  },
                  {
                    name: "LIDO Staked ETH",
                    sub: "1.00613 stETH",
                    right: "€1,851.39",
                    change: "+1.68%",
                    changeUp: true,
                    icon: "⟠",
                    color: "#627EEA",
                  },
                ].map((c) => (
                  <div key={c.name} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "14px 0",
                    borderBottom: `1px solid ${WALLET.rowDivider}`,
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 20,
                      background: `${c.color}22`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, color: c.color, fontWeight: 700,
                    }}>
                      {c.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{c.sub}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{c.right}</div>
                      {c.change != null && (
                        <div style={{ fontSize: 12, fontWeight: 600, color: c.changeUp ? T.success : T.danger }}>{c.change}</div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Bottom Tab Bar — floating pill */}
        <div style={{
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 12,
          borderRadius: 30,
          display: "flex",
          background: WALLET.navBarBg,
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)",
          padding: "10px 6px 14px",
        }}>
          {[
            {
              label: "Home",
              active: true,
              icon: (
                <svg width="21" height="21" viewBox="0 0 24 24" fill={WALLET.navActive} stroke={WALLET.navActive} strokeWidth="1.5">
                  <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
                </svg>
              ),
            },
            {
              label: "Swap",
              active: false,
              icon: (
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="1.5" strokeLinecap="round">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                  <polyline points="7 23 3 19 7 15" />
                  <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
              ),
            },
            {
              label: "Earn",
              active: false,
              icon: (
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 18 7 12 12 15 21 6" />
                </svg>
              ),
            },
            {
              label: "Card",
              active: false,
              icon: (
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={WALLET.inactiveIcon} strokeWidth="1.5" strokeLinecap="round">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              ),
            },
          ].map((t) => (
            <div
              key={t.label}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 44,
                  height: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {t.active && (
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      inset: 2,
                      borderRadius: "50%",
                      background: "radial-gradient(circle at 50% 50%, rgba(251,146,60,0.42) 0%, rgba(251,146,60,0.08) 55%, transparent 72%)",
                      boxShadow: "0 0 22px rgba(251,146,60,0.35)",
                      pointerEvents: "none",
                    }}
                  />
                )}
                <div style={{ position: "relative", zIndex: 1 }}>{t.icon}</div>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: t.active ? 600 : 400,
                  color: t.active ? WALLET.navActive : WALLET.inactiveIcon,
                }}
              >
                {t.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Streak Toast Notification */}
      <StreakToast
        streak={user.streak}
        visible={toastVisible}
        elapsed={toastElapsed}
        onTap={handleToastTap}
      />

      {/* Panel Overlay */}
      <div style={s.panelOverlay(hubOpen)} onClick={() => setHubOpen(false)} />

      {/* Side Panel */}
      <div style={s.panel(hubOpen)}>
        {/* Header */}
        <div style={s.panelHeader}>
          <div style={s.logo}>
            Ledger <span style={s.logoPurple}>Hub</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={s.xpBadge}>⚡ {user.xp.toLocaleString()} XP</div>
            <div style={s.closeBtn} onClick={() => setHubOpen(false)}>✕</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="hub-tabs-strip" style={s.tabs}>
          {TAB_ITEMS.map((t) => (
            <button key={t.key} style={s.tab(tab === t.key)} onClick={() => setTab(t.key)}>
              <span style={s.tabIcon}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={s.body}>
          <div style={{ height: 16 }} />
          {tab === "home" && (
            <HomeTab user={user} onOpenLoot={() => setLootOpen(true)} />
          )}
          {tab === "loot" && <LootTab user={user} onOpenLoot={() => setLootOpen(true)} />}
          {tab === "achieve" && <AchieveTab onOpenGame={setHubGame} />}
          {tab === "streak" && <StreakTab user={user} />}
          {tab === "news" && <NewsTab />}
          {tab === "community" && <CommunityTab />}
          {tab === "education" && <EducationTab />}
        </div>
      </div>

      {/* Loot Box Opening */}
      {lootOpen && (
        <LootOpening
          onClose={() => setLootOpen(false)}
          onCollect={handleCollectXP}
        />
      )}

      {/* Full-screen mini-games (Achieve tab) — above side panel & loot */}
      {hubGame && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 330,
            background: T.bg,
            display: "flex",
            flexDirection: "column",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              borderBottom: `1px solid ${T.border}`,
              background: T.sheet,
            }}
          >
            <button
              type="button"
              onClick={() => setHubGame(null)}
              style={{
                ...s.pillBtn(T.primaryDim, false),
                color: T.text,
                border: `1px solid ${T.border}`,
                fontSize: 13,
              }}
            >
              ← Back to Hub
            </button>
            <span style={{ fontSize: 13, color: T.textDim }}>
              {hubGame === "dungeon" ? "Dungeon of Knowledge" : "Ledger Invaders"}
            </span>
            <div style={{ width: 100 }} aria-hidden />
          </div>
          <div style={{ flex: 1, minHeight: 0, position: "relative", background: "#0a0a0f" }}>
            {hubGame === "dungeon" && (
              <DungeonOfKnowledge
                hubFlatXpReward={HUB_XP_DUNGEON_PLAY}
                onHubSessionComplete={(amt) => {
                  setUser((prev) => ({ ...prev, xp: prev.xp + amt }));
                }}
              />
            )}
            {hubGame === "invaders" && (
              <iframe
                title="Ledger Invaders"
                src={`${import.meta.env.BASE_URL}games/ledger-invaders.html`}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  border: "none",
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 0; }
        body { background: ${T.bg}; }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes spinGlow {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.15); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes revealPop {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes particleBurst {
          0% { opacity: 1; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(var(--tx, 50px), var(--ty, -50px)) scale(0); }
        }
        @keyframes bounceRight {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(4px); }
        }
        .hub-tabs-strip {
          scrollbar-width: thin;
          scrollbar-color: rgba(168, 85, 247, 0.5) rgba(22, 22, 31, 0.95);
          -ms-overflow-style: auto;
        }
        .hub-tabs-strip::-webkit-scrollbar {
          height: 4px;
        }
        .hub-tabs-strip::-webkit-scrollbar-track {
          background: rgba(22, 22, 31, 0.95);
          border-radius: 4px;
        }
        .hub-tabs-strip::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.45);
          border-radius: 4px;
        }
        .hub-tabs-strip::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.65);
        }
      `}</style>
    </div>
  );
}
