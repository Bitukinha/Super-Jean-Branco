import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";

export const Route = createFileRoute("/")({
  component: Game,
});

type Platform = { x: number; y: number; w: number; h: number };
type Enemy = { x: number; y: number; w: number; h: number; dir: number; minX: number; maxX: number; alive: boolean };
type Coin = { x: number; y: number; taken: boolean };
type Npc = { x: number; y: number; kind: "mae" | "irma" | "pai" | "irmao1" | "irmao2" | "dog"; sign: string; name: string };

type Theme = "fuji" | "soccer" | "faculty";

type Level = {
  name: string;
  bg: string;
  ground: string;
  theme: Theme;
  platforms: Platform[];
  enemies: Omit<Enemy, "alive">[];
  coins: Omit<Coin, "taken">[];
  npcs: Npc[];
  goal: { x: number; y: number };
  width: number;
};

const GROUND_Y = 460;
const GRAVITY = 0.7;
const JUMP = -13;
const SPEED = 3.5;
const CANVAS_W = 800;
const CANVAS_H = 500;

const LEVELS: Level[] = [
  {
    name: "Fase 1 — Campo de Futebol",
    bg: "linear-gradient(180deg,#7dd3fc 0%,#bbf7d0 100%)",
    ground: "#16a34a",
    theme: "soccer",
    width: 2800,
    platforms: [
      { x: 250, y: 360, w: 100, h: 20 },
      { x: 430, y: 300, w: 100, h: 20 },
      { x: 620, y: 240, w: 100, h: 20 },
      { x: 820, y: 300, w: 100, h: 20 },
      { x: 1020, y: 360, w: 100, h: 20 },
      { x: 1240, y: 280, w: 120, h: 20 },
      { x: 1460, y: 220, w: 120, h: 20 },
      { x: 1700, y: 300, w: 140, h: 20 },
      { x: 1960, y: 260, w: 120, h: 20 },
      { x: 2200, y: 340, w: 160, h: 20 },
      { x: 2460, y: 280, w: 180, h: 20 },
    ],
    enemies: [
      { x: 500, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 400, maxX: 700 },
      { x: 900, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 850, maxX: 1100 },
      { x: 1400, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 1300, maxX: 1550 },
      { x: 1850, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 1750, maxX: 2000 },
      { x: 2350, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 2250, maxX: 2500 },
    ],
    coins: [
      { x: 280, y: 320 }, { x: 460, y: 260 }, { x: 660, y: 200 },
      { x: 860, y: 260 }, { x: 1060, y: 320 }, { x: 1280, y: 240 },
      { x: 1500, y: 180 }, { x: 1740, y: 260 }, { x: 2000, y: 220 },
      { x: 2240, y: 300 }, { x: 2520, y: 240 },
    ],
    npcs: [
      { x: 140, y: GROUND_Y - 56, kind: "pai", name: "João", sign: "Vai, filho!" },
      { x: 230, y: GROUND_Y - 56, kind: "mae", name: "Elisângela", sign: "Vai, filho!" },
    ],
    goal: { x: 2700, y: GROUND_Y - 60 },
  },
  {
    name: "Fase 2 — Japão, Cerejeiras e Monte Fuji",
    bg: "linear-gradient(180deg,#ffd3e0 0%,#ffe9b0 100%)",
    ground: "#6ab04c",
    theme: "fuji",
    width: 2400,
    platforms: [
      { x: 300, y: 380, w: 120, h: 20 },
      { x: 520, y: 320, w: 120, h: 20 },
      { x: 760, y: 260, w: 120, h: 20 },
      { x: 1000, y: 340, w: 140, h: 20 },
      { x: 1280, y: 280, w: 160, h: 20 },
      { x: 1560, y: 360, w: 140, h: 20 },
      { x: 1820, y: 300, w: 160, h: 20 },
      { x: 2080, y: 360, w: 180, h: 20 },
    ],
    enemies: [
      { x: 600, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 540, maxX: 720 },
      { x: 1100, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 1050, maxX: 1250 },
      { x: 1700, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 1620, maxX: 1800 },
    ],
    coins: [
      { x: 340, y: 340 }, { x: 560, y: 280 }, { x: 800, y: 220 },
      { x: 1040, y: 300 }, { x: 1320, y: 240 }, { x: 1600, y: 320 },
      { x: 1860, y: 260 }, { x: 2120, y: 320 },
    ],
    npcs: [
      { x: 180, y: GROUND_Y - 30, kind: "dog", name: "Scott", sign: "Au au! Au au!" },
    ],
    goal: { x: 2300, y: GROUND_Y - 60 },
  },
  {
    name: "Fase 3 — Faculdade de Tecnologia",
    bg: "linear-gradient(180deg,#e0e7ff 0%,#fef3c7 100%)",
    ground: "#78716c",
    theme: "faculty",
    width: 3000,
    platforms: [
      { x: 200, y: 380, w: 80, h: 20 },
      { x: 360, y: 320, w: 80, h: 20 },
      { x: 520, y: 260, w: 80, h: 20 },
      { x: 680, y: 200, w: 80, h: 20 },
      { x: 880, y: 260, w: 80, h: 20 },
      { x: 1060, y: 320, w: 80, h: 20 },
      { x: 1240, y: 260, w: 100, h: 20 },
      { x: 1440, y: 200, w: 100, h: 20 },
      { x: 1640, y: 260, w: 100, h: 20 },
      { x: 1840, y: 320, w: 100, h: 20 },
      { x: 2040, y: 260, w: 120, h: 20 },
      { x: 2260, y: 200, w: 120, h: 20 },
      { x: 2480, y: 280, w: 140, h: 20 },
      { x: 2720, y: 340, w: 160, h: 20 },
    ],
    enemies: [
      { x: 400, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 300, maxX: 600 },
      { x: 800, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 700, maxX: 950 },
      { x: 1200, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 1100, maxX: 1350 },
      { x: 1600, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 1500, maxX: 1750 },
      { x: 2000, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 1900, maxX: 2150 },
      { x: 2400, y: GROUND_Y - 30, w: 30, h: 30, dir: -1, minX: 2300, maxX: 2550 },
      { x: 2700, y: GROUND_Y - 30, w: 30, h: 30, dir: 1, minX: 2620, maxX: 2820 },
    ],
    coins: [
      { x: 230, y: 340 }, { x: 390, y: 280 }, { x: 550, y: 220 }, { x: 710, y: 160 },
      { x: 910, y: 220 }, { x: 1090, y: 280 }, { x: 1280, y: 220 }, { x: 1480, y: 160 },
      { x: 1680, y: 220 }, { x: 1880, y: 280 }, { x: 2080, y: 220 }, { x: 2300, y: 160 },
      { x: 2520, y: 240 }, { x: 2760, y: 300 },
    ],
    npcs: [],
    goal: { x: 2900, y: GROUND_Y - 60 },
  },
];

function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [levelIdx, setLevelIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [status, setStatus] = useState<"menu" | "playing" | "win-level" | "win-game" | "gameover">("menu");

  const stateRef = useRef({
    x: 50, y: GROUND_Y - 40, vx: 0, vy: 0, onGround: false, facing: 1,
    enemies: [] as Enemy[],
    coins: [] as Coin[],
    keys: {} as Record<string, boolean>,
    camera: 0,
    t: 0,
  });

  const resetLevel = useCallback((idx: number) => {
    const lv = LEVELS[idx];
    stateRef.current.x = 50;
    stateRef.current.y = GROUND_Y - 40;
    stateRef.current.vx = 0;
    stateRef.current.vy = 0;
    stateRef.current.facing = 1;
    stateRef.current.camera = 0;
    stateRef.current.enemies = lv.enemies.map((e) => ({ ...e, alive: true }));
    stateRef.current.coins = lv.coins.map((c) => ({ ...c, taken: false }));
  }, []);

  const startGame = () => {
    setLevelIdx(0);
    setLives(3);
    setCoinsCollected(0);
    resetLevel(0);
    setStatus("playing");
  };

  const nextLevel = () => {
    const next = levelIdx + 1;
    if (next >= LEVELS.length) {
      setStatus("win-game");
    } else {
      setLevelIdx(next);
      resetLevel(next);
      setStatus("playing");
    }
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = true;
      if ([" ", "arrowup", "arrowleft", "arrowright", "arrowdown"].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => { stateRef.current.keys[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const level = LEVELS[levelIdx];

    const loop = () => {
      const s = stateRef.current;
      s.t += 1;
      const k = s.keys;

      // input
      s.vx = 0;
      if (k["arrowleft"] || k["a"]) { s.vx = -SPEED; s.facing = -1; }
      if (k["arrowright"] || k["d"]) { s.vx = SPEED; s.facing = 1; }
      if ((k[" "] || k["arrowup"] || k["w"]) && s.onGround) {
        s.vy = JUMP;
        s.onGround = false;
      }

      // physics
      s.vy += GRAVITY;
      if (s.vy > 15) s.vy = 15;
      s.x += s.vx;
      s.y += s.vy;

      if (s.x < 0) s.x = 0;
      if (s.x > level.width - 40) s.x = level.width - 40;

      s.onGround = false;
      if (s.y + 40 >= GROUND_Y) {
        s.y = GROUND_Y - 40;
        s.vy = 0;
        s.onGround = true;
      }

      for (const p of level.platforms) {
        const cy = s.y + 40;
        if (
          s.x + 30 > p.x && s.x + 10 < p.x + p.w &&
          cy >= p.y && cy <= p.y + p.h + 10 &&
          s.vy >= 0
        ) {
          s.y = p.y - 40;
          s.vy = 0;
          s.onGround = true;
        }
      }

      for (const e of s.enemies) {
        if (!e.alive) continue;
        e.x += e.dir * 1.5;
        if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
        if (e.x > e.maxX) { e.x = e.maxX; e.dir = -1; }

        const overlap =
          s.x + 30 > e.x && s.x + 10 < e.x + e.w &&
          s.y + 40 > e.y && s.y + 10 < e.y + e.h;
        if (overlap) {
          if (s.vy > 0 && s.y + 40 - s.vy <= e.y + 5) {
            e.alive = false;
            s.vy = JUMP * 0.7;
          } else {
            setLives((l) => {
              const nl = l - 1;
              if (nl <= 0) { setStatus("gameover"); }
              else { resetLevel(levelIdx); }
              return nl;
            });
            return;
          }
        }
      }

      for (const c of s.coins) {
        if (c.taken) continue;
        const dx = (s.x + 20) - c.x;
        const dy = (s.y + 20) - c.y;
        if (dx * dx + dy * dy < 28 * 28) {
          c.taken = true;
          setCoinsCollected((n) => n + 1);
        }
      }

      const g = level.goal;
      const goalW = level.theme === "faculty" ? 60 : 40;
      if (s.x + 30 > g.x && s.x + 10 < g.x + goalW && s.y + 40 > g.y) {
        if (levelIdx === LEVELS.length - 1) setStatus("win-game");
        else setStatus("win-level");
        return;
      }

      s.camera = Math.max(0, Math.min(level.width - CANVAS_W, s.x - CANVAS_W / 2 + 20));

      // render
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // background decor (parallax, not affected by camera fully)
      drawBackground(ctx, level.theme, s.camera);

      // ground
      ctx.fillStyle = level.ground;
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
      if (level.theme === "soccer") {
        // field lines
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const lx = (i * 150) - (s.camera * 0.5) % 150;
          ctx.beginPath(); ctx.moveTo(lx, GROUND_Y); ctx.lineTo(lx, CANVAS_H); ctx.stroke();
        }
      } else if (level.theme === "faculty") {
        // tiled floor
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        for (let i = 0; i < 20; i++) {
          const lx = (i * 60) - (s.camera) % 60;
          ctx.fillRect(lx, GROUND_Y, 2, CANVAS_H - GROUND_Y);
        }
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.15)";
        ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);
      }

      ctx.save();
      ctx.translate(-s.camera, 0);

      // platforms
      for (const p of level.platforms) {
        if (level.theme === "faculty") {
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(p.x, p.y, p.w, 4);
        } else {
          ctx.fillStyle = "#8b5a2b";
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = level.theme === "soccer" ? "#22c55e" : "#6ab04c";
          ctx.fillRect(p.x, p.y, p.w, 4);
        }
      }

      // NPCs (family with signs)
      for (const n of level.npcs) {
        drawNpc(ctx, n, s.t);
      }

      // coins
      for (const c of s.coins) {
        if (c.taken) continue;
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // enemies
      for (const e of s.enemies) {
        if (!e.alive) continue;
        ctx.fillStyle = level.theme === "faculty" ? "#16a34a" : "#7c2d12";
        ctx.fillRect(e.x, e.y, e.w, e.h);
        ctx.fillStyle = "#fff";
        ctx.fillRect(e.x + 6, e.y + 8, 6, 6);
        ctx.fillRect(e.x + 18, e.y + 8, 6, 6);
        ctx.fillStyle = "#000";
        ctx.fillRect(e.x + 8, e.y + 10, 3, 3);
        ctx.fillRect(e.x + 20, e.y + 10, 3, 3);
      }

      // goal — flag (fases 1,2) or Jean in hospital bed (fase final)
      if (level.theme === "faculty") {
        drawJeanPreto(ctx, g.x, g.y);
      } else {
        drawCheckpointFlag(ctx, g.x, g.y);
      }

      // player
      drawIssao(ctx, s.x, s.y, s.facing);

      ctx.restore();

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status, levelIdx, resetLevel]);

  const level = LEVELS[levelIdx];

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-2 sm:gap-4 p-2 sm:p-4" style={{ background: "#0b0f1a" }}>
      <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
        Super Jean Branco
      </h1>
      <p className="text-xs sm:text-sm text-white/70 -mt-1 sm:-mt-2 text-center px-2">Setas/WASD para mover · Espaço/↑ para pular</p>

      <div
        className="relative rounded-xl overflow-hidden shadow-2xl border-4 border-white/10"
        style={{
          width: "min(100vw - 1rem, (100dvh - 9rem) * 1.6, 1100px)",
          aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
          background: level.bg,
        }}
      >
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="block w-full h-auto" />

        <div className="absolute top-3 left-3 right-3 flex justify-between text-white font-bold drop-shadow">
          <div>❤️ {lives}</div>
          <div className="bg-black/40 px-3 py-1 rounded-full text-sm">{level.name}</div>
          <div>🪙 {coinsCollected}</div>
        </div>

        {status === "menu" && (
          <Overlay>
            <h2 className="text-3xl font-extrabold mb-4">Super Jean Branco</h2>
            <Btn onClick={startGame}>Começar</Btn>
          </Overlay>
        )}
        {status === "win-level" && (
          <Overlay>
            <h2 className="text-3xl font-extrabold mb-2">Fase concluída! 🎉</h2>
            <Btn onClick={nextLevel}>Próxima fase</Btn>
          </Overlay>
        )}
        {status === "win-game" && (
          <Overlay>
            <h2 className="text-4xl font-extrabold mb-3 text-yellow-300">Parabéns Torresmo!</h2>
            <p className="text-xl font-semibold mb-2">Você encontrou seu amigo Jean Preto na faculdade!</p>
            <p className="text-lg italic mb-3 text-pink-100">"Assim como choveu, parou! Tudo é uma fase e se desistir, perderá coisas valiosas."</p>
            <p className="mb-4 opacity-80">Moedas: {coinsCollected}</p>
            <Btn onClick={startGame}>Jogar de novo</Btn>
          </Overlay>
        )}
        {status === "gameover" && (
          <Overlay>
            <h2 className="text-3xl font-extrabold mb-2">Game Over</h2>
            <Btn onClick={startGame}>Tentar novamente</Btn>
          </Overlay>
        )}
      </div>

      <MobileControls stateRef={stateRef} />
    </main>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
      {children}
    </div>
  );
}
function Btn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-bold hover:scale-105 transition shadow-lg">
      {children}
    </button>
  );
}

function MobileControls({ stateRef }: { stateRef: React.MutableRefObject<{ keys: Record<string, boolean> }> }) {
  const set = (key: string, v: boolean) => { stateRef.current.keys[key] = v; };
  const hold = (key: string) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); set(key, true); },
    onTouchEnd: (e: React.TouchEvent) => { e.preventDefault(); set(key, false); },
    onMouseDown: () => set(key, true),
    onMouseUp: () => set(key, false),
    onMouseLeave: () => set(key, false),
  });
  const btn = "select-none w-16 h-16 rounded-full bg-white/10 text-white text-2xl font-bold flex items-center justify-center active:bg-white/30 border border-white/20";
  return (
    <div className="flex gap-4 md:hidden">
      <button className={btn} {...hold("arrowleft")}>◀</button>
      <button className={btn} {...hold("arrowright")}>▶</button>
      <button className={btn} {...hold(" ")}>⤴</button>
    </div>
  );
}

function drawBackground(ctx: CanvasRenderingContext2D, theme: Theme, camera: number) {
  if (theme === "fuji") {
    // Monte Fuji
    const ox = -camera * 0.3;
    ctx.fillStyle = "#7e8ca8";
    ctx.beginPath();
    ctx.moveTo(ox + 200, GROUND_Y);
    ctx.lineTo(ox + 420, 180);
    ctx.lineTo(ox + 640, GROUND_Y);
    ctx.fill();
    // snow cap
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(ox + 360, 240);
    ctx.lineTo(ox + 420, 180);
    ctx.lineTo(ox + 480, 240);
    ctx.lineTo(ox + 460, 250);
    ctx.lineTo(ox + 440, 235);
    ctx.lineTo(ox + 420, 250);
    ctx.lineTo(ox + 400, 235);
    ctx.lineTo(ox + 380, 250);
    ctx.closePath();
    ctx.fill();
    // sun
    ctx.fillStyle = "#fca5a5";
    ctx.beginPath(); ctx.arc(ox + 700, 120, 36, 0, Math.PI * 2); ctx.fill();
    // cherry trees
    for (let i = 0; i < 6; i++) {
      const tx = ox + 80 + i * 260 - (camera * 0.5) % 260;
      drawCherryTree(ctx, tx, GROUND_Y);
    }
  } else if (theme === "soccer") {
    const ox = -camera * 0.3;
    // stadium stands
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 280, CANVAS_W, 80);
    ctx.fillStyle = "#1e293b";
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 22 + ox) % CANVAS_W, 290, 8, 8);
      ctx.fillRect((i * 22 + ox + 11) % CANVAS_W, 310, 8, 8);
    }
    // goal posts
    ctx.fillStyle = "#fff";
    ctx.fillRect(ox + 1400, 380, 4, 80);
    ctx.fillRect(ox + 1500, 380, 4, 80);
    ctx.fillRect(ox + 1400, 380, 104, 4);
    // soccer ball
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(ox + 1450, 440, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.arc(ox + 1450, 440, 4, 0, Math.PI * 2); ctx.fill();
  } else if (theme === "faculty") {
    const ox = -camera * 0.4;
    // faculty building wall
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(0, 200, CANVAS_W, GROUND_Y - 200);
    // roof line
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(0, 200, CANVAS_W, 14);
    // "FACULDADE DE TECNOLOGIA" banner
    ctx.fillStyle = "#1e3a8a";
    const bx = ox + 220;
    ctx.fillRect(bx, 222, 360, 26);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("FACULDADE DE TECNOLOGIA", bx + 24, 240);
    // windows w/ code feel
    for (let i = 0; i < 8; i++) {
      const wx = ox + 80 + i * 360;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(wx, 320, 70, 60);
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 3;
      ctx.strokeRect(wx, 320, 70, 60);
      // pixels of "code"
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(wx + 6, 330, 24, 3);
      ctx.fillStyle = "#a3e635";
      ctx.fillRect(wx + 6, 340, 40, 3);
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(wx + 14, 350, 30, 3);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(wx + 6, 360, 20, 3);
    }
    // graduation caps floating
    for (let i = 0; i < 4; i++) {
      const gx = ox + 300 + i * 600;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(gx - 14, 160, 28, 6);
      ctx.beginPath();
      ctx.moveTo(gx - 22, 160); ctx.lineTo(gx, 152); ctx.lineTo(gx + 22, 160); ctx.lineTo(gx, 168);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(gx, 160); ctx.lineTo(gx + 14, 178); ctx.stroke();
    }
  }
}

function drawCherryTree(ctx: CanvasRenderingContext2D, x: number, gy: number) {
  ctx.fillStyle = "#5c3a1d";
  ctx.fillRect(x - 4, gy - 60, 8, 60);
  ctx.fillStyle = "#fbcfe8";
  ctx.beginPath(); ctx.arc(x, gy - 70, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f9a8d4";
  ctx.beginPath(); ctx.arc(x - 14, gy - 60, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 14, gy - 60, 18, 0, Math.PI * 2); ctx.fill();
}

function drawNpc(ctx: CanvasRenderingContext2D, n: Npc, t: number) {
  const x = n.x, y = n.y;
  const bob = Math.sin(t * 0.08 + x) * 1.5;
  // sign above head
  ctx.fillStyle = "#fffbeb";
  ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2;
  ctx.font = "bold 11px sans-serif";
  const tw = ctx.measureText(n.sign).width + 12;
  const sx = x + 20 - tw / 2;
  const sy = y - 28 + bob;
  ctx.fillRect(sx, sy, tw, 18);
  ctx.strokeRect(sx, sy, tw, 18);
  ctx.fillStyle = "#92400e";
  // stick
  ctx.fillRect(x + 18, sy + 18, 4, 10);
  ctx.fillStyle = "#7c2d12";
  ctx.fillText(n.sign, sx + 6, sy + 13);

  // body
  let body = "#dc2626", hair = "#111", skin = "#fde7c7";
  let h = 40;
  const name = n.name;
  if (n.kind === "mae") { body = "#ec4899"; h = 50; }
  if (n.kind === "irma") { body = "#f472b6"; h = 36; }
  if (n.kind === "pai") { body = "#1e40af"; h = 52; }
  if (n.kind === "irmao1") { body = "#0ea5e9"; h = 38; }
  if (n.kind === "irmao2") { body = "#22c55e"; h = 36; }

  const bottom = y + 56;

  if (n.kind === "dog") {
    // dog body
    const dogColors: Record<string, { body: string; ear: string }> = {
      Layka: { body: "#3f2a1d", ear: "#1f1310" },
      Athena: { body: "#d4a373", ear: "#8b5a2b" },
      Sucrilhos: { body: "#f5deb3", ear: "#c9a36b" },
      Luz: { body: "#f8fafc", ear: "#cbd5e1" },
      Bela: { body: "#a16207", ear: "#713f12" },
    };
    const c = dogColors[name] ?? { body: "#a16207", ear: "#713f12" };
    const dy = bottom;
    // legs
    ctx.fillStyle = c.body;
    ctx.fillRect(x + 6, dy - 6, 4, 8);
    ctx.fillRect(x + 14, dy - 6, 4, 8);
    ctx.fillRect(x + 26, dy - 6, 4, 8);
    ctx.fillRect(x + 34, dy - 6, 4, 8);
    // body
    ctx.fillRect(x + 4, dy - 18, 36, 12);
    // tail (wagging)
    const wag = Math.sin(t * 0.25 + x) * 4;
    ctx.fillRect(x + 40, dy - 22 + wag, 6, 4);
    // head
    ctx.fillRect(x, dy - 24, 14, 12);
    // snout
    ctx.fillStyle = c.ear;
    ctx.fillRect(x - 4, dy - 18, 6, 6);
    // ear
    ctx.fillRect(x + 2, dy - 28, 6, 6);
    // eye
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 6, dy - 21, 2, 2);

    // name label
    const ny = dy - 38;
    ctx.font = "bold 10px sans-serif";
    const nw = ctx.measureText(name).width + 8;
    const nx = x + 20 - nw / 2;
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(nx, ny, nw, 12);
    ctx.fillStyle = "#fde047";
    ctx.fillText(name, nx + 4, ny + 9);
    return;
  }

  // legs
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(x + 10, bottom - 10, 8, 10);
  ctx.fillRect(x + 22, bottom - 10, 8, 10);
  // body
  ctx.fillStyle = body;
  ctx.fillRect(x + 8, bottom - 10 - (h - 22), 24, h - 22);
  // head
  ctx.fillStyle = skin;
  ctx.fillRect(x + 12, bottom - 10 - (h - 22) - 14, 16, 14);
  // hair
  ctx.fillStyle = hair;
  ctx.fillRect(x + 12, bottom - 10 - (h - 22) - 14, 16, 5);
  // eyes
  ctx.fillStyle = "#000";
  ctx.fillRect(x + 15, bottom - 10 - (h - 22) - 8, 2, 2);
  ctx.fillRect(x + 22, bottom - 10 - (h - 22) - 8, 2, 2);

  // name label above head
  const headTop = bottom - 10 - (h - 22) - 14;
  ctx.font = "bold 10px sans-serif";
  const nw = ctx.measureText(name).width + 8;
  const nx = x + 20 - nw / 2;
  const ny = headTop - 14;
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(nx, ny, nw, 12);
  ctx.fillStyle = "#fde047";
  ctx.fillText(name, nx + 4, ny + 9);
}

function drawCheckpointFlag(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 18, y, 4, 60);
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.moveTo(x + 22, y);
  ctx.lineTo(x + 60, y + 12);
  ctx.lineTo(x + 22, y + 24);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(x + 36, y + 12, 5, 0, Math.PI * 2); ctx.fill();
}

function drawJeanPreto(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // sign "Parabéns torresmo!"
  ctx.font = "bold 12px sans-serif";
  const msg = "Parabéns torresmo!";
  const tw = ctx.measureText(msg).width + 16;
  const sx = x + 20 - tw / 2;
  const sy = y - 22;
  ctx.fillStyle = "#fde047";
  ctx.fillRect(sx, sy, tw, 22);
  ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 2;
  ctx.strokeRect(sx, sy, tw, 22);
  ctx.fillStyle = "#7c2d12";
  ctx.fillText(msg, sx + 8, sy + 15);
  ctx.fillRect(x + 18, sy + 22, 4, 8);

  // Jean Preto - body standing
  const bottom = y + 60;
  // legs
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(x + 10, bottom - 12, 8, 12);
  ctx.fillRect(x + 22, bottom - 12, 8, 12);
  // shirt (preto)
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(x + 6, bottom - 32, 28, 20);
  // arms up celebrating
  ctx.fillRect(x + 2, bottom - 44, 6, 14);
  ctx.fillRect(x + 32, bottom - 44, 6, 14);
  // head
  ctx.fillStyle = "#a16b3a";
  ctx.fillRect(x + 12, bottom - 48, 16, 16);
  // hair
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(x + 12, bottom - 48, 16, 5);
  // eyes
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 15, bottom - 42, 3, 3);
  ctx.fillRect(x + 22, bottom - 42, 3, 3);
  ctx.fillStyle = "#000";
  ctx.fillRect(x + 16, bottom - 41, 1, 2);
  ctx.fillRect(x + 23, bottom - 41, 1, 2);
  // smile
  ctx.fillStyle = "#000";
  ctx.fillRect(x + 16, bottom - 36, 8, 1);
  ctx.fillRect(x + 15, bottom - 37, 1, 1);
  ctx.fillRect(x + 24, bottom - 37, 1, 1);
  // graduation cap
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(x + 8, bottom - 52, 24, 4);
  ctx.beginPath();
  ctx.moveTo(x + 4, bottom - 52); ctx.lineTo(x + 20, bottom - 58);
  ctx.lineTo(x + 36, bottom - 52); ctx.lineTo(x + 20, bottom - 48);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 20, bottom - 52); ctx.lineTo(x + 32, bottom - 38); ctx.stroke();

  // name label
  ctx.font = "bold 10px sans-serif";
  const name = "Jean Preto";
  const nw = ctx.measureText(name).width + 8;
  const nx = x + 20 - nw / 2;
  const ny = bottom - 66;
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(nx, ny, nw, 12);
  ctx.fillStyle = "#fde047";
  ctx.fillText(name, nx + 4, ny + 9);
}

function drawIssao(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number) {
  ctx.save();
  if (facing < 0) { ctx.translate(x + 40, y); ctx.scale(-1, 1); } else { ctx.translate(x, y); }
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(8, 32, 10, 8);
  ctx.fillRect(22, 32, 10, 8);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(6, 18, 28, 16);
  ctx.fillStyle = "#fff";
  ctx.fillRect(6, 18, 28, 3);
  ctx.fillStyle = "#fde7c7";
  ctx.fillRect(10, 4, 20, 16);
  ctx.fillStyle = "#111";
  ctx.fillRect(10, 4, 20, 5);
  ctx.fillStyle = "#fff";
  ctx.fillRect(10, 9, 20, 2);
  ctx.fillStyle = "#dc2626";
  ctx.beginPath(); ctx.arc(20, 10, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#000";
  ctx.fillRect(15, 13, 2, 3);
  ctx.fillRect(23, 13, 2, 3);
  ctx.fillRect(18, 17, 4, 1);
  ctx.restore();
}
