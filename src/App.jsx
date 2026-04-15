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
  },
  tab: (active) => ({
    flex: 1,
    padding: "12px 0 10px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    fontSize: 11,
    fontWeight: active ? 600 : 400,
    color: active ? T.primary : T.textMuted,
    background: "none",
    border: "none",
    borderBottom: active ? `2px solid ${T.primary}` : "2px solid transparent",
    cursor: "pointer",
    transition: "color 0.2s, border-color 0.2s",
  }),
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

/* ─── Tab Config ─── */
const TAB_ITEMS = [
  { key: "home", label: "Home", icon: "🏠" },
  { key: "loot", label: "Loot", icon: "🎁" },
  { key: "achieve", label: "Achieve", icon: "🏆" },
  { key: "streak", label: "Streak", icon: "🔥" },
];

/* ─── Main App ─── */
export default function App() {
  const [hubOpen, setHubOpen] = useState(false);
  const [tab, setTab] = useState("home");
  const [lootOpen, setLootOpen] = useState(false);
  const [user, setUser] = useState(INITIAL_USER);
  /** Full-screen mini-game overlay: `dungeon` | `invaders` | null */
  const [hubGame, setHubGame] = useState(null);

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
      }}>

        {/* Status Bar */}
        <div style={{
          padding: "10px 24px 0",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontSize: 14, fontWeight: 600, color: T.text,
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
          paddingBottom: 80,
        }}>

          {/* Top Navigation Bar */}
          <div style={{
            padding: "14px 20px 8px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* Profile avatar — tap to re-trigger notification */}
              <div onClick={triggerToast} style={{
                width: 36, height: 36, borderRadius: 18,
                background: "#000",
                border: "2px solid rgba(255,255,255,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden", cursor: "pointer",
              }}>
                <svg width="18" height="18" viewBox="0 0 40 40" fill="none">
                  <path d="M8 4H4V8" stroke="white" strokeWidth="3.2" strokeLinecap="square"/>
                  <path d="M32 4H36V8" stroke="white" strokeWidth="3.2" strokeLinecap="square"/>
                  <path d="M8 36H4V32" stroke="white" strokeWidth="3.2" strokeLinecap="square"/>
                  <path d="M32 36H36V32" stroke="white" strokeWidth="3.2" strokeLinecap="square"/>
                  <path d="M16 12V28H28" stroke="white" strokeWidth="3.2" strokeLinecap="square"/>
                </svg>
              </div>
              {/* Wallet icon */}
              <div style={{
                width: 36, height: 36, borderRadius: 18,
                background: "rgba(255,255,255,0.06)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M17 14h.01"/></svg>
              </div>
              {/* Search icon */}
              <div style={{
                width: 36, height: 36, borderRadius: 18,
                background: "rgba(255,255,255,0.06)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
            </div>
            <div onClick={() => setHubOpen(true)} style={{
              width: 36, height: 36, borderRadius: 18,
              background: "rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
          </div>

          {/* Portfolio Value */}
          <div style={{ textAlign: "center", padding: "24px 20px 18px" }}>
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 38, fontWeight: 700, color: T.text,
              letterSpacing: "-1px",
            }}>
              $2,258<span style={{ fontSize: 24, fontWeight: 500, color: T.textDim }}>.93</span>
            </div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              marginTop: 8, padding: "4px 12px",
              borderRadius: 20,
              background: "rgba(52,211,153,0.12)",
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.success }}>+12.31%</span>
              <span style={{ fontSize: 13, color: T.textDim }}>· Today</span>
              <span style={{ fontSize: 11, color: T.textDim }}>›</span>
            </div>
          </div>

          {/* Action Buttons: Transfer, Swap, Buy */}
          <div style={{
            display: "flex", gap: 10, padding: "0 20px", marginBottom: 28,
          }}>
            {[
              { label: "Transfer", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="5 12 12 5 19 12"/></svg> },
              { label: "Swap", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
              { label: "Buy", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> },
            ].map(a => (
              <div key={a.label} style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", gap: 8,
                background: "rgba(255,255,255,0.05)",
                borderRadius: 14, padding: "16px 0 12px",
                border: "1px solid rgba(255,255,255,0.06)",
                cursor: "pointer",
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 21,
                  background: "rgba(255,255,255,0.06)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {a.icon}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{a.label}</span>
              </div>
            ))}
          </div>

          {/* Market Section */}
          <div style={{ padding: "0 20px" }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 12,
            }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: T.text }}>Market</span>
              <span style={{ fontSize: 14, color: T.textDim }}>›</span>
            </div>
            <div style={{
              display: "flex", gap: 10, overflowX: "auto",
              paddingBottom: 4, marginBottom: 24,
            }}>
              {[
                { name: "Mood", sub: "Greedy", val: "70", color: "#34D399", bg: "linear-gradient(135deg, #1a2e25, #162820)", avatar: "🟢" },
                { name: "Shiba inu", sub: "-1.43%", val: null, color: "#F87171", bg: "linear-gradient(135deg, #2e1a1a, #281616)", avatar: "🐕" },
                { name: "ETH", sub: "+7.87%", val: null, color: "#34D399", bg: "linear-gradient(135deg, #1a1e2e, #161828)", avatar: "⟠" },
                { name: "BTC", sub: "+3.21%", val: null, color: "#34D399", bg: "linear-gradient(135deg, #2e2a1a, #282016)", avatar: "₿" },
              ].map(c => (
                <div key={c.name} style={{
                  minWidth: 100, borderRadius: 14,
                  background: c.bg,
                  padding: "14px 12px",
                  border: "1px solid rgba(255,255,255,0.05)",
                  flexShrink: 0,
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 17,
                    background: "rgba(255,255,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, marginBottom: 10,
                  }}>
                    {c.avatar}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 2 }}>{c.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: c.color }}>{c.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Perpetuals */}
          <div style={{ padding: "0 20px", marginBottom: 24 }}>
            <div style={{ fontSize: 18, fontWeight: 600, color: T.text, marginBottom: 12 }}>Perpetuals</div>
            <div style={{
              display: "flex", alignItems: "center", gap: 14,
              background: "rgba(255,255,255,0.03)",
              borderRadius: 14, padding: "14px 16px",
              border: "1px solid rgba(255,255,255,0.05)",
            }}>
              <div style={{
                width: 38, height: 38, borderRadius: 19,
                background: "rgba(255,255,255,0.06)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, color: T.textDim,
              }}>
                ∞
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>Trade with leverage</div>
              </div>
              <span style={{ fontSize: 14, color: T.textDim }}>›</span>
            </div>
          </div>

          {/* Cryptos Section */}
          <div style={{ padding: "0 20px" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              marginBottom: 12,
            }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: T.text }}>Cryptos</span>
              <span style={{ fontSize: 14, color: T.textDim }}>(32)</span>
              <span style={{ fontSize: 14, color: T.textDim, marginLeft: "auto" }}>›</span>
            </div>
            {/* Crypto list items */}
            {[
              { name: "Bitcoin", symbol: "BTC", val: "$1,247.82", change: "+3.21%", up: true, icon: "₿", color: "#F7931A" },
              { name: "Ethereum", symbol: "ETH", val: "$683.40", change: "+7.87%", up: true, icon: "⟠", color: "#627EEA" },
              { name: "Solana", symbol: "SOL", val: "$204.12", change: "+2.45%", up: true, icon: "◎", color: "#9945FF" },
              { name: "Cardano", symbol: "ADA", val: "$78.59", change: "-0.82%", up: false, icon: "₳", color: "#0033AD" },
              { name: "Polkadot", symbol: "DOT", val: "$45.00", change: "+1.12%", up: true, icon: "●", color: "#E6007A" },
            ].map(c => (
              <div key={c.symbol} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "12px 0",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 19,
                  background: `${c.color}20`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, color: c.color, fontWeight: 700,
                }}>
                  {c.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: T.textDim }}>{c.symbol}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{c.val}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: c.up ? T.success : T.danger }}>{c.change}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Tab Bar */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          display: "flex",
          background: "rgba(13,13,20,0.94)",
          backdropFilter: "blur(16px)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "8px 0 18px",
        }}>
          {[
            { label: "Home", active: true, icon: <svg width="21" height="21" viewBox="0 0 24 24" fill={T.warning} stroke={T.warning} strokeWidth="1.5"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/></svg> },
            { label: "Swap", active: false, icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg> },
            { label: "Earn", active: false, icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg> },
            { label: "Card", active: false, icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg> },
          ].map(t => (
            <div key={t.label} style={{
              flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", gap: 4, cursor: "pointer",
            }}>
              {t.icon}
              <span style={{
                fontSize: 10, fontWeight: t.active ? 600 : 400,
                color: t.active ? T.warning : "rgba(255,255,255,0.35)",
              }}>{t.label}</span>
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
        <div style={s.tabs}>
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
      `}</style>
    </div>
  );
}
