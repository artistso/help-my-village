export const WOW_CSS = `
@property --aurora-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
@keyframes auroraSpin {
  to { --aurora-angle: 360deg; }
}
@keyframes goldShimmerSweep {
  0% { transform: translateX(-140%) skewX(-22deg); opacity: 0; }
  20% { opacity: 0.72; }
  75% { opacity: 0.55; }
  100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
}
@keyframes auroraStarMorph {
  0%, 100% { transform: scale(0.88) rotate(0deg); opacity: 0.78; filter: drop-shadow(0 0 4px #4796E3); }
  50% { transform: scale(1.16) rotate(12deg); opacity: 1; filter: drop-shadow(0 0 9px #FFE07D); }
}
@keyframes vitalsEventPulse {
  0% { box-shadow: 0 0 0 0 rgba(255,224,125,0.65), 0 0 22px rgba(71,150,227,0.45); }
  100% { box-shadow: 0 0 0 10px rgba(255,224,125,0), 0 0 0 rgba(71,150,227,0); }
}
@keyframes clockGearSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes auroraMeshShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes leftRailPop {
  0% { opacity: 0; transform: translateX(-8px) scale(0.96); }
  100% { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes cardSpringIn {
  0% { opacity: 0; transform: translateY(10px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes emberFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes frostGlint {
  0%, 100% { opacity: 0.42; transform: translateX(-110%) skewX(-24deg); }
  50% { opacity: 0.82; transform: translateX(220%) skewX(-24deg); }
}

.wow-aurora-card {
  position: relative;
  background-image:
    radial-gradient(ellipse 80% 45% at 18% 0%, rgba(71,150,227,0.16), transparent 60%),
    radial-gradient(ellipse 70% 42% at 88% 12%, rgba(247,202,201,0.14), transparent 58%),
    radial-gradient(ellipse 85% 50% at 50% 100%, rgba(145,119,199,0.16), transparent 65%);
  background-size: 160% 160%;
  animation: cardSpringIn 280ms cubic-bezier(.22, 1, .36, 1), auroraMeshShift 14s ease-in-out infinite;
}

.wow-left-rail {
  position: absolute;
  top: 148px;
  left: max(12px, calc(env(safe-area-inset-left, 0px) + 10px));
  z-index: 29;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  max-height: calc(100dvh - 260px);
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  pointer-events: none;
}
.wow-left-rail::-webkit-scrollbar { display: none; }
.wow-left-toggle {
  pointer-events: auto;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1.5px solid #d4af37;
  background: linear-gradient(120deg, rgba(20,16,30,0.92), rgba(34,20,42,0.92), rgba(18,24,38,0.92));
  background-size: 200% 200%;
  animation: auroraMeshShift 9s ease-in-out infinite;
  color: #FFE07D;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 10.5px;
  font-weight: 900;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  box-shadow: 0 4px 14px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,240,243,0.22);
  white-space: nowrap;
  transition: transform 120ms ease, filter 120ms ease;
}
.wow-left-toggle:hover { filter: brightness(1.16); }
.wow-left-toggle:active { transform: scale(0.95); }
.wow-left-drawer {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 6px;
  border-radius: 14px;
  border: 1.5px solid rgba(212,175,55,0.72);
  background: linear-gradient(160deg, rgba(16,14,26,0.92), rgba(24,16,32,0.94));
  box-shadow: 0 10px 26px rgba(0,0,0,0.62), inset 0 1px 0 rgba(247,202,201,0.16);
  pointer-events: auto;
  animation: leftRailPop 200ms cubic-bezier(.22, 1, .36, 1);
}
.wow-left-item {
  pointer-events: auto;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 118px;
  padding: 5px 10px;
  border-radius: 9px;
  border: 1px solid rgba(212,175,55,0.38);
  background: rgba(25,20,34,0.84);
  color: #f7ecd6;
  font-family: system-ui, sans-serif;
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  text-align: left;
  transition: transform 90ms ease, filter 120ms ease, border-color 120ms ease;
}
.wow-left-item:hover { filter: brightness(1.18); border-color: #fde047; }
.wow-left-item:active { transform: scale(0.96); }
.wow-left-badge {
  margin-left: auto;
  padding: 0 5px;
  border-radius: 999px;
  background: #fde047;
  color: #18101c;
  font-size: 9.5px;
  font-weight: 900;
  line-height: 1.45;
  box-shadow: 0 0 8px rgba(253,224,71,0.75);
}

.wow-root { position: absolute; inset: 0; pointer-events: none; z-index: 25; color: #FFE07D; }
.wow-aurora-star { display: inline-flex; width: 15px; height: 15px; flex: none; animation: auroraStarMorph 3.2s ease-in-out infinite; }
.wow-aurora-star svg { width: 100%; height: 100%; display: block; }

.wow-unit {
  display: flex; align-items: flex-start; gap: 10px; max-width: calc(100vw - 104px);
  transform-origin: left center;
  transform: perspective(760px) rotateY(4deg) rotateX(-1.5deg);
  transition: transform 220ms ease-out;
}
.wow-unit-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.wow-portrait {
  position: relative; flex: none; width: 60px; height: 60px; border-radius: 50%;
  background: radial-gradient(circle at 35% 26%, #FFE07D 0%, #D4AF37 42%, #6E5211 78%, #0B0D14 100%);
  border: 3px solid #D4AF37;
  box-shadow: 0 0 0 2px #0B0D14, 0 0 18px rgba(212,175,55,.42), inset 0 0 12px rgba(11,13,20,.65);
  display: flex; align-items: center; justify-content: center; margin-top: 2px;
}
.wow-portrait::before {
  content: ''; position: absolute; inset: -5px; border-radius: 50%; padding: 2px; pointer-events: none;
  background: conic-gradient(from var(--aurora-angle, 0deg), #4796E3, #9177C7, #F5B841, #FFE07D, #4796E3);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.72;
  animation: auroraSpin 6.5s linear infinite;
}
.wow-portrait svg { width: 32px; height: 32px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.9)); }
.wow-portrait-spark { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; pointer-events: none; }
.wow-level-badge { position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); background: linear-gradient(180deg, #1b2030, #0B0D14); border: 2px solid #D4AF37; border-radius: 6px; padding: 0 6px; font-size: 10px; font-weight: 900; color: #FFE07D; font-family: system-ui, sans-serif; box-shadow: 0 2px 6px rgba(0,0,0,.78); }
.wow-name { font-family: 'Cinzel', Georgia, serif; font-size: 14px; font-weight: 900; letter-spacing: .9px; color: #FFE07D; text-shadow: -0.7px 0 0 rgba(71,150,227,0.55), 0.7px 0 0 rgba(217,70,239,0.45), 0 1px 2px #000, 0 0 12px rgba(212,175,55,.45); text-transform: uppercase; display: flex; align-items: center; gap: 6px; line-height: 1; }
.wow-sub { font-size: 10px; color: #d6c59a; letter-spacing: 1.2px; text-transform: uppercase; font-family: system-ui, sans-serif; text-shadow: 0 1px 2px #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
.wow-skillpt { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; border: 0; background: radial-gradient(circle at 40% 30%, #fff6cc, #f5c542 60%, #8a5a1c); color: #2a1a05; font-size: 10px; font-weight: 900; font-family: system-ui, sans-serif; box-shadow: 0 0 10px rgba(245,197,66,.9); animation: wowSkillPulse 1.6s ease-in-out infinite; cursor: pointer; pointer-events: auto; padding: 0; }
@keyframes wowSkillPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.18); } }

.wow-bar {
  position: relative; height: 19px;
  clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0 50%);
  background: rgba(10, 12, 20, 0.94);
  border: 2px solid #D4AF37;
  box-shadow: inset 0 2px 7px rgba(0,0,0,.9), inset 0 0 0 1px rgba(110,82,17,0.85), 0 4px 12px rgba(0,0,0,.62);
  overflow: hidden;
}
/* Molten Solar HP Bar — beveled obsidian-iron with glowing ember-amber frame */
.wow-bar-hp {
  border-color: #fb923c;
  box-shadow: inset 0 2px 7px rgba(0,0,0,.92), 0 0 0 1px #4a1d0c, 0 0 12px rgba(249,115,22,0.28), 0 4px 12px rgba(0,0,0,.65);
}
/* Crystalline Frost Focus Bar — crisp glacial cyan glass bevel */
.wow-bar-focus {
  border-color: #7dd3fc;
  box-shadow: inset 0 2px 6px rgba(2,12,24,.9), 0 0 0 1px #0c4a6e, 0 0 11px rgba(56,189,248,0.28), 0 3px 10px rgba(0,0,0,.58);
}
.wow-bar-focus .wow-bar-shimmer {
  opacity: 0.45;
  background: linear-gradient(90deg, transparent, rgba(224,242,254,0.52), rgba(56,189,248,0.35), transparent);
  animation: frostGlint 5.6s ease-in-out infinite;
}
.wow-bar.is-pulsing { animation: vitalsEventPulse 520ms ease-out; }
.wow-bar-shimmer {
  position: absolute; top: 0; bottom: 0; width: 34%; pointer-events: none;
  background: linear-gradient(90deg, rgba(255,224,125,0), rgba(255,224,125,0.48), rgba(71,150,227,0.32), rgba(255,224,125,0));
  transform: translateX(-140%) skewX(-22deg);
  opacity: 0;
}
.wow-bar.is-pulsing .wow-bar-shimmer { animation: goldShimmerSweep 620ms ease-out; }
.wow-bar-fill { position: absolute; top: 0; left: 0; bottom: 0; transition: width .18s ease-out; }
.wow-bar-fill::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,.38) 0%, rgba(255,255,255,.08) 42%, rgba(0,0,0,.32) 100%); }
.wow-bar-ticks { position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(0,0,0,0) 0, rgba(0,0,0,0) calc(100% - 2px), rgba(11,13,20,.58) calc(100% - 2px), rgba(11,13,20,.58) 100%); background-repeat: repeat-x; pointer-events: none; }
.wow-bar-text { position: absolute; inset: 0; padding: 0 10px; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px #000, 0 0 6px rgba(0,0,0,.9); letter-spacing: .5px; font-family: system-ui, sans-serif; font-variant-numeric: tabular-nums; white-space: nowrap; }
.wow-fill-hp {
  background: linear-gradient(90deg, #991b1b 0%, #dc2626 32%, #f97316 68%, #fbbf24 100%);
  background-size: 190% 100%;
  animation: emberFlow 6.5s ease-in-out infinite;
}
.wow-fill-focus {
  background: linear-gradient(90deg, #0284c7 0%, #38bdf8 48%, #bae6fd 100%);
  background-size: 180% 100%;
  animation: emberFlow 7.2s ease-in-out infinite;
}
.wow-fill-fury {
  background: linear-gradient(90deg, #9a3412 0%, #ea580c 45%, #fbbf24 100%);
  background-size: 200% 100%;
  animation: emberFlow 4.2s ease-in-out infinite;
}
.wow-fill-fury.is-ready { background: linear-gradient(90deg, #fb923c 0%, #fef08a 50%, #f97316 100%); box-shadow: 0 0 14px rgba(251,146,60,.9); animation: wowLowPulse .85s ease-in-out infinite; }
.wow-fury-btn {
  cursor: pointer; pointer-events: auto; padding: 0; display: block; width: 178px; height: 13px;
  clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0 50%);
  background: rgba(18, 11, 14, 0.94); border: 1.5px solid #c2410c; overflow: hidden; position: relative;
  box-shadow: 0 3px 8px rgba(0,0,0,.55);
}
.wow-fury-btn.is-ready { border-color: #fde047; box-shadow: 0 0 14px rgba(251,146,60,.85); }
.wow-fill-boss {
  background: linear-gradient(90deg, #7f1d1d 0%, #dc2626 42%, #f97316 82%, #fde047 100%);
  background-size: 200% 100%;
  animation: emberFlow 5s ease-in-out infinite;
}
.wow-low { animation: wowLowPulse .8s ease-in-out infinite; }
@keyframes wowLowPulse { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.55); } }

.wow-utility-strip { display: flex; gap: 5px; margin-top: 2px; flex-wrap: wrap; align-items: center; }
.wow-status-strip { display: flex; gap: 4px; margin-top: 1px; flex-wrap: wrap; align-items: center; min-height: 0; }
.wow-chip { display: inline-flex; align-items: center; gap: 4px; background: linear-gradient(135deg, rgba(14,16,24,.92), rgba(26,20,30,.94)); border: 1.25px solid rgba(212,175,55,.78); border-radius: 999px; padding: 2.5px 9px 2.5px 6px; font-family: system-ui, sans-serif; font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; color: #ffe9a3; text-shadow: 0 1px 2px #000; box-shadow: inset 0 1px 0 rgba(255,224,125,.28), 0 2px 10px rgba(0,0,0,.55); white-space: nowrap; line-height: 1.25; }
.wow-chip svg { width: 13px; height: 13px; flex: none; }
.wow-chip-btn { cursor: pointer; pointer-events: auto; padding: 2.5px 9px; border-color: #d4af37; transition: filter .12s ease, transform .08s ease; }
.wow-chip-btn:hover { filter: brightness(1.16); }
.wow-chip-btn:active { transform: scale(.96); }
.wow-buff-pill { display: inline-flex; align-items: center; gap: 4px; height: 21px; padding: 0 8px; border-radius: 999px; background: linear-gradient(180deg, rgba(12,20,34,.88), rgba(14,12,22,.92)); border: 1.25px solid rgba(125,211,252,0.58); font-family: system-ui, sans-serif; font-size: 10px; font-weight: 800; font-variant-numeric: tabular-nums; color: #e0f2fe; text-shadow: 0 1px 2px #000; box-shadow: inset 0 1px 0 rgba(224,242,254,0.2), 0 2px 6px rgba(0,0,0,0.42); white-space: nowrap; line-height: 1; }
.wow-buff-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; }
.wow-relic-pip { width: 17px; height: 17px; border-radius: 50%; border: 2px solid #f5c542; cursor: pointer; pointer-events: auto; padding: 0; flex: none; }

.wow-quest {
  box-sizing: border-box;
  display: flex; flex-direction: column; gap: 3px;
  width: min(218px, calc(100vw - 28px - env(safe-area-inset-right, 0px)));
  max-width: min(218px, calc(100vw - 28px - env(safe-area-inset-right, 0px)));
  max-height: 188px;
  overflow: hidden;
  padding: 8px 12px;
  background: linear-gradient(155deg, rgba(12,14,22,0.88), rgba(18,14,24,0.92));
  border: 1px solid rgba(212,175,55,0.48);
  border-right: 3px solid #D4AF37;
  clip-path: polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px);
  text-align: right;
  overflow-wrap: break-word;
  transform-origin: right top;
  transform: perspective(760px) rotateY(-3deg) rotateX(-1deg);
  box-shadow: 0 6px 20px rgba(0,0,0,.58), inset 0 1px 0 rgba(255,224,125,.22), inset 0 -1px 0 rgba(212,175,55,.14);
}
.wow-quest-check {
  display: inline-flex; align-items: center; justify-content: center;
  width: 15px; height: 15px; margin-left: 5px;
  border: 1.5px solid #D4AF37;
  border-radius: 3px;
  transform: rotate(45deg);
  background: rgba(212,175,55,0.18);
  color: #FFE07D;
  font-size: 9px;
}
.wow-quest-check > span { transform: rotate(-45deg); display: block; line-height: 1; }
.wow-quest-head { font-family: 'Cinzel', Georgia, serif; font-size: 11px; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; color: #FFE07D; text-shadow: 0 1px 2px #000; }
.wow-quest-line { font-size: 11.5px; font-weight: 800; color: #f4e7c3; text-shadow: 0 1px 2px #000; font-family: system-ui, sans-serif; line-height: 1.25; }
.wow-quest-sub { font-size: 10px; color: #cfc097; font-family: system-ui, sans-serif; text-shadow: 0 1px 2px #000; line-height: 1.2; }
.wow-quest-hint { margin-top: 3px; font-size: 9.5px; font-weight: 800; color: #9be7a8; font-family: system-ui, sans-serif; animation: wowHintPulse 1.6s ease-in-out infinite; line-height: 1.2; }
@keyframes wowHintPulse { 0%, 100% { opacity: .68; } 50% { opacity: 1; } }

.wow-minimap-wrap { position: absolute; top: 58px; right: max(14px, calc(env(safe-area-inset-right, 0px) + 12px)); display: flex; flex-direction: column; align-items: flex-end; gap: 3px; pointer-events: none; }
.wow-minimap-btn { position: relative; width: 104px; height: 104px; padding: 0; border-radius: 50%; border: 0; background: transparent; box-shadow: 0 6px 18px rgba(0,0,0,.62), 0 0 0 2px #0B0D14, 0 0 14px rgba(71,150,227,.22); cursor: pointer; pointer-events: auto; transition: transform .12s ease; }
.wow-minimap-btn:active { transform: scale(.95); }
.wow-minimap-meta { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; background: rgba(21,17,26,.92); border: 1.5px solid #D4AF37; font-family: system-ui, sans-serif; font-size: 10px; font-weight: 800; font-variant-numeric: tabular-nums; color: #FFE07D; white-space: nowrap; text-shadow: 0 1px 1px #000; }
.wow-minimap-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; }
.wow-mobile-goal { display: none; }

.wow-boss {
  position: absolute; top: 14px; left: 50%;
  transform: translateX(-50%) perspective(820px) rotateX(3deg);
  width: min(430px, 55vw); pointer-events: none;
  padding: 10px 18px 8px;
  background: linear-gradient(170deg, rgba(22,12,14,0.94), rgba(10,12,20,0.96));
  clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 10px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 10px), 0 14px);
  border: 2px solid #f97316;
  box-shadow: 0 12px 32px rgba(0,0,0,.78), 0 0 22px rgba(249,115,22,0.28), inset 0 1px 0 rgba(254,240,138,0.35);
}
.wow-boss::before {
  content: ''; position: absolute; inset: 0; padding: 2px; pointer-events: none;
  background: conic-gradient(from var(--aurora-angle, 0deg), #f97316, #fde047, #38bdf8, #ef4444, #f97316);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: auroraSpin 5s linear infinite;
}
.wow-boss-star {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; margin-bottom: -2px;
  filter: drop-shadow(0 0 8px rgba(253,224,71,0.9));
}
.wow-boss-name { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 5px; font-family: 'Cinzel', Georgia, serif; font-weight: 900; letter-spacing: 2px; font-size: 13.5px; color: #FFE07D; text-shadow: 0 1px 2px #000, 0 0 12px rgba(245,184,65,.5); text-transform: uppercase; white-space: nowrap; }
.wow-boss-name svg { width: 16px; height: 16px; flex: none; }
.wow-boss-bar { height: 20px; border-width: 2.5px; border-color: #D4AF37; }
.wow-boss-phase { margin-top: 3px; display: flex; align-items: center; justify-content: space-between; font-size: 9px; font-weight: 800; letter-spacing: 1.8px; color: #ffb4b4; font-family: system-ui, sans-serif; text-transform: uppercase; text-shadow: 0 1px 2px #000; }
.wow-boss-phase2 .wow-bar-fill { animation: wowLowPulse .9s ease-in-out infinite; }

.wow-xp { position: absolute; left: 0; right: 0; bottom: 0; height: 8px; background: #0b0705; border-top: 2px solid #4b3516; box-shadow: inset 0 2px 6px rgba(0,0,0,.8); }
.wow-xp-fill { height: 100%; background: linear-gradient(180deg, #d9c8ff 0%, #8b5cf6 50%, #4c1d95 100%); box-shadow: 0 0 10px rgba(139,92,246,.55); transition: width .25s ease; }

.wow-prompt-lane { position: absolute; left: 50%; bottom: 102px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; z-index: 34; max-width: calc(100vw - 24px); }
.wow-reload { display: flex; flex-direction: column; align-items: center; gap: 3px; pointer-events: none; }
.wow-reload-label { font-family: 'Cinzel', Georgia, serif; font-size: 9.5px; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase; color: #ffe9a3; text-shadow: 0 1px 3px #000; white-space: nowrap; }
.wow-reload-track { position: relative; width: 176px; height: 11px; border-radius: 999px; background: rgba(14,9,5,.92); border: 1.5px solid #a8792c; box-shadow: 0 4px 14px rgba(0,0,0,.65), inset 0 1px 4px rgba(0,0,0,.9); overflow: hidden; }
.wow-reload-good { position: absolute; top: 0; bottom: 0; background: rgba(245,158,11,.22); }
.wow-reload-sweet { position: absolute; top: 0; bottom: 0; background: linear-gradient(180deg, rgba(254,240,138,.85), rgba(234,179,8,.65)); box-shadow: 0 0 10px rgba(250,204,21,.7); }
.wow-reload-pin { position: absolute; top: -1px; bottom: -1px; width: 4px; margin-left: -2px; border-radius: 2px; background: #fffdf0; box-shadow: 0 0 8px rgba(255,246,184,.95); }

.wow-downed { display: flex; flex-direction: column; align-items: center; gap: 3px; pointer-events: none; }
.wow-downed-label { font-family: 'Cinzel', Georgia, serif; font-size: 10.5px; font-weight: 900; letter-spacing: 1.6px; text-transform: uppercase; color: #fecaca; text-shadow: 0 1px 3px #000, 0 0 12px rgba(239,68,68,.75); white-space: nowrap; }
.wow-downed-track { position: relative; width: 204px; height: 12px; border-radius: 999px; background: rgba(24,7,7,.94); border: 1.5px solid #ef4444; box-shadow: 0 4px 16px rgba(0,0,0,.7), 0 0 14px rgba(239,68,68,.45); overflow: hidden; }
.wow-downed-fill { height: 100%; background: linear-gradient(90deg, #dc2626, #fb923c); transition: width 0.08s linear; }

.wow-actionbar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 30; pointer-events: none; }
.wow-actionbar-row {
  position: relative;
  display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 14px;
  background: linear-gradient(180deg, rgba(16,19,29,.94), rgba(11,13,20,.96));
  border: 2.5px solid #D4AF37;
  box-shadow: inset 0 1px 0 rgba(255,224,125,.35), inset 0 0 18px rgba(0,0,0,.78), 0 12px 26px rgba(0,0,0,.62), 0 0 18px rgba(71,150,227,.16);
  pointer-events: auto;
}
.wow-actionbar-row::before {
  content: ''; position: absolute; inset: -2.5px; border-radius: 14px; padding: 2px; pointer-events: none;
  background: conic-gradient(from var(--aurora-angle, 0deg), rgba(71,150,227,0.8), rgba(145,119,199,0.75), rgba(245,184,65,0.9), rgba(255,224,125,0.95), rgba(71,150,227,0.8));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.72;
  animation: auroraSpin 8s linear infinite;
}
.wow-combo { display: flex; gap: 6px; height: 12px; align-items: center; }
.wow-pip { width: 10px; height: 10px; transform: rotate(45deg); background: #2a1b0b; border: 1.5px solid #6d4e1f; box-shadow: inset 0 0 4px rgba(0,0,0,.8); transition: all .12s ease; }
.wow-pip.on { background: radial-gradient(circle at 40% 35%, #fff4c2 0%, #f5c542 55%, #8a5a1c 100%); border-color: #ffe9a3; box-shadow: 0 0 10px rgba(245,197,66,.9), inset 0 0 3px rgba(255,255,255,.8); }
.wow-aim-tag { padding: 3px 10px; border: 1.5px solid currentColor; border-radius: 999px; background: rgba(8,6,4,.84); font-family: 'Cinzel', Georgia, serif; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; text-shadow: 0 1px 2px #000; white-space: nowrap; }
.wow-action-btn { position: relative; width: 56px; height: 56px; border-radius: 12px; border: 2px solid #a8792c; background: radial-gradient(circle at 50% 25%, #3c2a16 0%, #1c1208 65%, #0c0804 100%); box-shadow: inset 0 1px 0 rgba(255,225,150,.35), inset 0 -6px 10px rgba(0,0,0,.65), 0 5px 12px rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .08s ease, filter .12s ease, box-shadow .12s ease; user-select: none; -webkit-tap-highlight-color: transparent; padding: 0; }
.wow-action-btn:hover { filter: brightness(1.12); box-shadow: inset 0 1px 0 rgba(255,225,150,.4), inset 0 -6px 10px rgba(0,0,0,.65), 0 0 16px rgba(245,197,66,.45), 0 5px 12px rgba(0,0,0,.6); }
.wow-action-btn:active { transform: translateY(2px) scale(.97); filter: brightness(.9); }
.wow-action-btn.is-disabled { filter: grayscale(.85) brightness(.6); cursor: not-allowed; }
.wow-action-btn.is-disabled:hover { filter: grayscale(.85) brightness(.6); box-shadow: inset 0 1px 0 rgba(255,225,150,.35), inset 0 -6px 10px rgba(0,0,0,.65), 0 5px 12px rgba(0,0,0,.6); }
.wow-action-btn.is-ready { animation: wowReadyPulse 1.4s ease-in-out infinite; }
@keyframes wowReadyPulse { 0%, 100% { box-shadow: inset 0 1px 0 rgba(255,225,150,.35), inset 0 -6px 10px rgba(0,0,0,.65), 0 0 8px rgba(245,197,66,.25), 0 5px 12px rgba(0,0,0,.6); } 50% { box-shadow: inset 0 1px 0 rgba(255,225,150,.5), inset 0 -6px 10px rgba(0,0,0,.6), 0 0 22px rgba(255,214,102,.8), 0 5px 12px rgba(0,0,0,.6); } }
.wow-action-icon { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 2px 2px rgba(0,0,0,.85)); }
.wow-action-icon svg { width: 100%; height: 100%; display: block; }
.wow-action-key { position: absolute; top: 3px; left: 5px; font-size: 10px; font-weight: 800; color: #ffe9a3; text-shadow: 0 1px 2px #000; font-family: system-ui, sans-serif; }
.wow-action-cost { position: absolute; bottom: 3px; right: 5px; font-size: 10px; font-weight: 800; color: #ffe9a3; text-shadow: 0 1px 2px #000; font-family: system-ui, sans-serif; }
.wow-action-cd { position: absolute; inset: 0; border-radius: 10px; background: conic-gradient(from -90deg, rgba(4,4,6,.88) calc(var(--cd, 0) * 1turn), rgba(0,0,0,0) 0); pointer-events: none; }
.wow-tooltip { position: absolute; bottom: calc(100% + 12px); left: 50%; transform: translate(-50%, 4px); width: 230px; padding: 10px 12px; background: linear-gradient(180deg, #1f1710 0%, #0e0a06 100%); border: 1px solid #8a6428; border-radius: 8px; box-shadow: 0 10px 26px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,225,150,.2); opacity: 0; visibility: hidden; transition: opacity .12s ease, transform .12s ease; pointer-events: none; text-align: left; z-index: 60; }
.wow-action-btn:hover .wow-tooltip, .wow-action-btn:focus-visible .wow-tooltip { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
.wow-tt-title { font-family: 'Cinzel', Georgia, serif; font-size: 13px; font-weight: 900; color: #ffd76a; letter-spacing: .5px; margin-bottom: 2px; }
.wow-tt-meta { font-size: 10px; color: #cbb27a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; font-family: system-ui, sans-serif; }
.wow-tt-desc { font-size: 11.5px; line-height: 1.35; color: #e9dcbd; font-family: system-ui, sans-serif; }
.wow-tt-flavor { margin-top: 6px; font-size: 10.5px; font-style: italic; color: #a78a54; font-family: Georgia, serif; }
.wow-action-btn-small { width: 40px; height: 40px; border-radius: 10px; opacity: .92; }
.wow-action-btn-small .wow-action-icon { width: 24px; height: 24px; }

.wow-banners { position: absolute; inset: 0; pointer-events: none; }
.wow-banner {
  position: absolute; left: 50%;
  transform: translate(-50%, -50%) perspective(820px) rotateX(4deg);
  width: max-content; max-width: min(92vw, 560px);
  text-align: center;
  padding: 12px 28px 11px;
  border-radius: 12px;
  background: linear-gradient(160deg, rgba(16, 19, 32, 0.92), rgba(11, 13, 20, 0.95));
  box-shadow: 0 12px 34px rgba(0,0,0,.72), inset 0 1px 0 rgba(255,224,125,.28);
  overflow: hidden;
  animation-name: wowBannerLife; animation-timing-function: cubic-bezier(.2,.9,.25,1); animation-fill-mode: both;
  transition: top 260ms cubic-bezier(.22, 1, .36, 1);
}
.wow-banner::before {
  content: ''; position: absolute; inset: 0; border-radius: 12px; padding: 3px; pointer-events: none;
  background: conic-gradient(from var(--aurora-angle, 0deg), #4796E3, #9177C7, #F5B841, #FFE07D, #4796E3);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: auroraSpin 4.2s linear infinite;
}
.wow-banner::after {
  content: ''; position: absolute; top: 0; bottom: 0; width: 32%; pointer-events: none;
  background: linear-gradient(90deg, rgba(255,224,125,0), rgba(255,224,125,0.4), rgba(145,119,199,0.22), rgba(255,224,125,0));
  animation: goldShimmerSweep 2.4s ease-in-out infinite;
}
.wow-banner-crest { display: flex; align-items: center; justify-content: center; margin-bottom: 4px; filter: drop-shadow(0 0 10px rgba(255,224,125,0.75)); }
.wow-banner-title { display: flex; align-items: center; justify-content: center; gap: 10px; font-family: 'Cinzel', Georgia, serif; font-weight: 900; font-size: 30px; letter-spacing: 2.5px; text-transform: uppercase; color: #FFE07D; text-shadow: -1.4px 0 0 rgba(56,189,248,0.58), 1.4px 0 0 rgba(232,121,249,0.52), 0 2px 0 #6E5211, 0 0 22px rgba(245,184,65,.55), 0 4px 12px rgba(0,0,0,.9); line-height: 1.05; }
.wow-banner-sub { margin-top: 4px; font-family: 'Cinzel', Georgia, serif; font-size: 11px; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; color: #e8cf91; text-shadow: 0 2px 6px rgba(0,0,0,.95); }
.wow-banner-rule { height: 2px; width: 200px; max-width: 66vw; margin: 6px auto 0; background: linear-gradient(90deg, rgba(71,150,227,0), #4796E3, #FFE07D, #9177C7, rgba(145,119,199,0)); opacity: .95; border-radius: 2px; }
.wow-banner.boss .wow-banner-title { color: #ffaeae; text-shadow: 0 2px 0 #5a0f0f, 0 0 24px rgba(239,68,68,.65), 0 4px 14px rgba(0,0,0,.9); }
.wow-banner.victory .wow-banner-title { font-size: 38px; }
@keyframes wowBannerLife {
  0% { opacity: 0; transform: translate(-50%, calc(-50% + 14px)) perspective(820px) rotateX(8deg) scale(.92); filter: blur(3px); }
  9% { opacity: 1; transform: translate(-50%, -50%) perspective(820px) rotateX(4deg) scale(1); filter: blur(0); }
  84% { opacity: 1; transform: translate(-50%, -50%) perspective(820px) rotateX(4deg) scale(1); filter: blur(0); }
  100% { opacity: 0; transform: translate(-50%, calc(-50% - 10px)) perspective(820px) rotateX(2deg) scale(1.02); filter: blur(2px); }
}

.wow-loot { position: absolute; left: 14px; bottom: 132px; display: flex; flex-direction: column; gap: 5px; pointer-events: none; font-family: system-ui, sans-serif; font-size: 11.5px; font-weight: 800; max-width: min(300px, 76vw); }
.wow-plasma-tip { pointer-events: auto; position: absolute; top: 14px; left: 50%; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 8px; max-width: min(410px, calc(100vw - 180px)); padding: 6px 10px; border-radius: 999px; background: rgba(12, 26, 34, 0.88); border: 1.5px solid rgba(103, 232, 249, 0.72); box-shadow: 0 6px 18px rgba(0,0,0,0.52), inset 0 1px 0 rgba(207,250,254,0.28); color: #cffafe; font-family: system-ui, sans-serif; font-size: 11px; font-weight: 700; line-height: 1.2; z-index: 28; backdrop-filter: blur(6px); }
.wow-plasma-tip button { flex: none; border: 1px solid rgba(103,232,249,0.75); background: rgba(6,182,212,0.26); color: #ecfeff; border-radius: 999px; padding: 2px 9px; font-size: 10px; font-weight: 800; cursor: pointer; }
@media (max-width: 640px) { .wow-plasma-tip { top: auto; bottom: calc(256px + env(safe-area-inset-bottom, 0px)); max-width: calc(100vw - 24px); font-size: 10px; padding: 5px 9px; } }
@media (max-height: 450px) { .wow-plasma-tip { display: none; } }
.wow-loot-line {
  display: inline-flex; align-items: center; gap: 7px; width: fit-content; max-width: 100%;
  padding: 4px 10px 4px 8px;
  border-radius: 8px;
  background: rgba(11, 13, 20, 0.86);
  border: 1.5px solid rgba(212, 175, 55, 0.55);
  border-left: 3px solid currentColor;
  box-shadow: 0 4px 12px rgba(0,0,0,.55);
  text-shadow: 0 1px 2px #000;
  animation: wowLootLife 6s ease forwards;
}
.wow-loot-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; flex: none; }
@keyframes wowLootLife { 0% { opacity: 0; transform: translateX(-10px) scale(.96); } 6% { opacity: 1; transform: translateX(0) scale(1); } 85% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-6px); } }

.wow-nameplate { pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.wow-nameplate-name { font-family: system-ui, sans-serif; font-size: 9px; font-weight: 800; color: #ffb3b3; text-shadow: 0 1px 2px #000; letter-spacing: .4px; white-space: nowrap; }
.wow-nameplate-name.is-elite { color: #fde047; }
.wow-nameplate-bar { width: 54px; height: 6px; background: #1a0a0a; border: 1px solid #7a2a2a; border-radius: 2px; overflow: hidden; box-shadow: 0 0 6px rgba(0,0,0,.7); }
.wow-nameplate-bar.is-elite { border-color: #d4a13a; }
.wow-nameplate-fill { height: 100%; background: linear-gradient(180deg, #ff7a6b, #c81e1e); }
.wow-nameplate-fill.is-elite { background: linear-gradient(180deg, #ffe7a8, #d97706); }

.wow-menu-btn { position: relative; padding: 10px 16px; border-radius: 10px; border: 2px solid #a8792c; background: linear-gradient(180deg, #3a2a14 0%, #1d1207 60%, #120b05 100%); color: #ffe9a3; font-family: 'Cinzel', Georgia, serif; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; font-size: 12px; cursor: pointer; text-shadow: -0.5px 0 0 rgba(56,189,248,0.45), 0.5px 0 0 rgba(232,121,249,0.38); box-shadow: inset 0 1px 0 rgba(207,250,254,.3), inset 0 -4px 8px rgba(0,0,0,.55), -1.5px 0 10px rgba(56,189,248,0.18), 1.5px 0 10px rgba(192,132,252,0.18), 0 6px 14px rgba(0,0,0,.5); transition: transform .1s ease, filter .12s ease, box-shadow .12s ease; }
.wow-menu-btn:hover { filter: brightness(1.12); box-shadow: inset 0 1px 0 rgba(255,225,150,.4), inset 0 -4px 8px rgba(0,0,0,.5), 0 0 16px rgba(245,197,66,.4), 0 6px 14px rgba(0,0,0,.5); }
.wow-menu-btn:active { transform: translateY(1px); filter: brightness(.92); }
.wow-menu-btn:disabled { opacity: .45; filter: grayscale(.6); cursor: not-allowed; }

/* Picture #5: Always-Visible Keyboard / Mouse / Gamepad Focus Rings for Predictable Navigation */
button:focus-visible,
[role="button"]:focus-visible,
[role="tab"]:focus-visible,
.wow-menu-btn:focus-visible,
.wow-left-item:focus-visible,
.wow-left-toggle:focus-visible,
.wow-action-btn:focus-visible,
.wow-chip-btn:focus-visible,
.wow-minimap-btn:focus-visible,
.wow-quest:focus-visible {
  outline: 2.5px solid #FFE07D !important;
  outline-offset: 2px !important;
  box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.36), 0 0 18px rgba(255, 224, 125, 0.62) !important;
}

/* Responsive narrow phone & short-landscape polish (zero overflow at 360px!) */
@media (max-width: 640px) {
  .wow-unit { top: 8px !important; left: 8px !important; gap: 6px; max-width: calc(100vw - 92px); transform: none; }
  .wow-unit-body { gap: 3px; }
  .wow-portrait { width: 40px; height: 40px; border-width: 2px; }
  .wow-portrait::before { inset: -3px; }
  .wow-portrait svg { width: 21px; height: 21px; }
  .wow-level-badge { font-size: 9.5px; bottom: -6px; padding: 0 5px; }
  .wow-name { font-size: 11.5px; letter-spacing: .4px; }
  .wow-sub { font-size: 9.5px; letter-spacing: .5px; max-width: 150px; }
  .wow-bar-hp { width: 148px !important; height: 16px !important; border-width: 1.5px; }
  .wow-bar-focus { width: 132px !important; height: 12px !important; border-width: 1.5px; }
  .wow-fury-btn { width: 126px !important; height: 11px !important; }
  .wow-bar-text { font-size: 9.5px !important; padding: 0 8px; }
  .wow-utility-strip { gap: 3px; margin-top: 1px; }
  .wow-status-strip { gap: 3px; }
  .wow-chip { font-size: 10px; padding: 2px 6px 2px 5px; gap: 3px; }
  .wow-chip-btn { padding: 2px 7px; }
  .wow-chip svg { width: 11px; height: 11px; }
  .wow-buff-pill { height: 18px; padding: 0 6px; font-size: 9.5px; }
  .wow-relic-pip { width: 15px; height: 15px; border-width: 1.5px; }
  .wow-quest { display: none; transform: none; }
  .wow-minimap-wrap { top: 50px; right: 8px; }
  .wow-minimap-btn { width: 72px; height: 72px; }
  .wow-minimap-meta { font-size: 9px; padding: 1.5px 6px; }
  .wow-mobile-goal { display: inline-flex; align-items: center; gap: 4px; max-width: 132px; padding: 3px 8px; border-radius: 999px; background: rgba(21,17,26,.92); border: 1.5px solid #d4af37; color: #fde68a; font-family: system-ui, sans-serif; font-size: 9.5px; font-weight: 800; pointer-events: auto; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 4px 12px rgba(0,0,0,.55); }
  .wow-boss { top: 136px; width: min(290px, 88vw); padding: 6px 10px 5px; transform: translateX(-50%); }
  .wow-boss-name { font-size: 11px; letter-spacing: 1px; }
  .wow-banner { padding: 9px 18px 8px; transform: translate(-50%, -50%); }
  .wow-banner-title { font-size: 20px; letter-spacing: 1.8px; }
  .wow-banner.victory .wow-banner-title { font-size: 25px; }
  .wow-loot { left: 10px; bottom: 236px; font-size: 10px; max-width: 60vw; }
  .wow-prompt-lane { bottom: calc(206px + env(safe-area-inset-bottom, 0px)); gap: 5px; }
  .wow-reload-track { width: 158px; height: 10px; }
  .wow-downed-track { width: 184px; height: 11px; }
  .wow-left-rail { top: 108px; left: 8px; max-height: calc(100dvh - 356px); }
  .wow-left-toggle { padding: 4px 9px; font-size: 9.5px; }
  .wow-left-item { min-width: 104px; padding: 4px 8px; font-size: 10px; }
}

@media (max-height: 450px) {
  .wow-unit { top: 6px !important; left: 8px !important; gap: 6px; transform: none; }
  .wow-unit-body { gap: 2px; }
  .wow-portrait { width: 38px; height: 38px; border-width: 2px; }
  .wow-portrait::before { inset: -3px; }
  .wow-portrait svg { width: 20px; height: 20px; }
  .wow-bar-hp { width: 164px !important; height: 14px !important; border-width: 1.5px; }
  .wow-bar-focus { width: 140px !important; height: 10px !important; border-width: 1.5px; }
  .wow-fury-btn { width: 128px !important; height: 9px !important; }
  .wow-bar-text { font-size: 8.5px !important; }
  .wow-quest { display: none; }
  .wow-minimap-wrap { top: 46px; right: 8px; }
  .wow-minimap-btn { width: 64px; height: 64px; }
  .wow-minimap-meta { display: none; }
  .wow-loot { bottom: 92px; font-size: 10px; }
  .wow-actionbar { bottom: 8px; }
  .wow-action-btn { width: 44px; height: 44px; }
  .wow-action-icon { width: 26px; height: 26px; }
  .wow-prompt-lane { bottom: 72px; gap: 4px; }
  .wow-reload-label { font-size: 8.5px; }
  .wow-downed-label { font-size: 9.5px; }
  .wow-left-rail { top: 88px; max-height: calc(100dvh - 180px); }
}

@media (prefers-reduced-motion: reduce) {
  .wow-action-btn, .wow-banner, .wow-banner::before, .wow-banner::after, .wow-portrait::before, .wow-boss::before, .wow-actionbar-row::before, .wow-aurora-star, .wow-aurora-card, .wow-left-toggle, .wow-left-drawer, .wow-bar.is-pulsing, .wow-bar.is-pulsing .wow-bar-shimmer, .wow-bar-focus .wow-bar-shimmer, .wow-fill-hp, .wow-fill-focus, .wow-fill-fury, .wow-fill-boss, .wow-loot-line, .wow-pip, .wow-skillpt, .wow-quest-hint, .wow-low { animation: none !important; }
}
`;
