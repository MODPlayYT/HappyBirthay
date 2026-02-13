import { useState, useEffect, useCallback, useRef } from "react";

// --- Types ---
interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: "circle" | "square" | "star" | "heart";
}

interface Balloon {
  id: number;
  x: number;
  color: string;
  delay: number;
  speed: number;
  wobble: number;
  size: number;
}

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

// --- Constants ---
const CONFETTI_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#FF69B4", "#FFD700",
  "#FF8C00", "#9370DB", "#00CED1", "#FF4500",
];

const BALLOON_COLORS = [
  "from-pink-400 to-pink-600",
  "from-purple-400 to-purple-600",
  "from-blue-400 to-blue-600",
  "from-yellow-400 to-yellow-600",
  "from-green-400 to-green-600",
  "from-red-400 to-red-600",
  "from-indigo-400 to-indigo-600",
  "from-teal-400 to-teal-600",
];

const WISHES = [
  "Пусть каждый день приносит радость и вдохновение! ✨",
  "Желаю исполнения самых заветных мечтаний! 🌟",
  "Пусть удача всегда будет на твоей стороне! 🍀",
  "Здоровья, счастья и невероятных приключений! 🎉",
  "Пусть жизнь будет яркой, как этот праздник! 🌈",
  "Улыбок, тепла и бесконечной любви! 💖",
  "Пусть мечты сбываются легко и красиво! 🦋",
  "Ярких эмоций и незабываемых моментов! 🎊",
];

// --- Confetti Canvas Component ---
function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const counterRef = useRef(0);

  const createParticle = useCallback((): Particle => {
    const shapes: Particle["shape"][] = ["circle", "square", "star", "heart"];
    return {
      id: counterRef.current++,
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 4 + Math.random() * 8,
      speedX: (Math.random() - 0.5) * 4,
      speedY: 1.5 + Math.random() * 3,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initial burst
    for (let i = 0; i < 100; i++) {
      particlesRef.current.push(createParticle());
    }

    let lastAdd = 0;
    const animate = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (time - lastAdd > 100 && particlesRef.current.length < 200) {
        particlesRef.current.push(createParticle());
        lastAdd = time;
      }

      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;
        p.speedY += 0.02;
        p.opacity -= 0.002;

        if (p.y > canvas.height + 20 || p.opacity <= 0) return false;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        switch (p.shape) {
          case "circle":
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
            ctx.fill();
            break;
          case "square":
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            break;
          case "star":
            drawStar(ctx, 0, 0, 5, p.size / 2, p.size / 4);
            break;
          case "heart":
            drawHeart(ctx, 0, 0, p.size);
            break;
        }

        ctx.restore();
        return true;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
      particlesRef.current = [];
    };
  }, [active, createParticle]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  ctx.fill();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + s / 4);
  ctx.bezierCurveTo(x, y - s / 2, x - s, y - s / 2, x - s, y);
  ctx.bezierCurveTo(x - s, y + s / 2, x, y + s, x, y + s);
  ctx.bezierCurveTo(x, y + s, x + s, y + s / 2, x + s, y);
  ctx.bezierCurveTo(x + s, y - s / 2, x, y - s / 2, x, y + s / 4);
  ctx.closePath();
  ctx.fill();
}

// --- Balloon Component ---
function BalloonElement({ balloon }: { balloon: Balloon }) {
  return (
    <div
      className="absolute bottom-0 animate-bounce"
      style={{
        left: `${balloon.x}%`,
        animationDelay: `${balloon.delay}s`,
        animationDuration: `${balloon.speed}s`,
        animation: `floatUp ${balloon.speed}s ${balloon.delay}s ease-in-out infinite`,
      }}
    >
      <div className="relative" style={{ transform: `scale(${balloon.size})` }}>
        <div
          className={`h-16 w-12 rounded-full bg-gradient-to-b ${balloon.color} shadow-lg relative`}
          style={{
            borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
          }}
        >
          <div className="absolute left-2 top-2 h-4 w-2 rounded-full bg-white/40" />
        </div>
        <div className="mx-auto h-12 w-px bg-gray-400" />
      </div>
    </div>
  );
}

// --- Sparkle Component ---
function SparkleElement({ sparkle }: { sparkle: Sparkle }) {
  return (
    <div
      className="absolute animate-pulse"
      style={{
        left: `${sparkle.x}%`,
        top: `${sparkle.y}%`,
        animationDelay: `${sparkle.delay}s`,
        animationDuration: `${sparkle.duration}s`,
      }}
    >
      <svg
        width={sparkle.size}
        height={sparkle.size}
        viewBox="0 0 24 24"
        fill="none"
        className="text-yellow-300 drop-shadow-lg"
      >
        <path
          d="M12 0L14.59 8.41L23 12L14.59 15.59L12 24L9.41 15.59L1 12L9.41 8.41L12 0Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

// --- Cake Component ---
function CakeComponent({ onClick }: { onClick: () => void }) {
  const [candlesLit, setCandlesLit] = useState(true);

  const handleClick = () => {
    setCandlesLit(false);
    onClick();
    setTimeout(() => setCandlesLit(true), 5000);
  };

  return (
    <div
      className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
      onClick={handleClick}
      title="Нажми, чтобы задуть свечи! 🎂"
    >
      <div className="relative mx-auto w-48">
        {/* Candles */}
        <div className="flex justify-center gap-4 mb-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="relative">
              <div className="w-2 h-10 bg-gradient-to-b from-pink-300 to-pink-500 rounded-t-full mx-auto" />
              {candlesLit && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="w-3 h-5 bg-gradient-to-t from-orange-500 via-yellow-400 to-yellow-200 rounded-full animate-pulse shadow-lg shadow-yellow-400/50" />
                  <div className="absolute inset-0 w-3 h-5 bg-gradient-to-t from-orange-500 via-yellow-400 to-transparent rounded-full animate-ping opacity-30" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Cake layers */}
        <div className="relative">
          {/* Top layer */}
          <div className="mx-auto w-32 h-10 bg-gradient-to-b from-pink-200 to-pink-400 rounded-t-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-b from-white/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 flex justify-around">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="w-3 h-4 bg-pink-500/50 rounded-b-full" />
              ))}
            </div>
          </div>
          {/* Middle decoration */}
          <div className="mx-auto w-40 h-3 bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-300 flex items-center justify-around">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-red-400" />
            ))}
          </div>
          {/* Bottom layer */}
          <div className="mx-auto w-48 h-12 bg-gradient-to-b from-pink-300 to-pink-500 rounded-b-lg relative overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 flex justify-around">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="w-4 h-5 bg-pink-600/40 rounded-b-full" />
              ))}
            </div>
          </div>
          {/* Plate */}
          <div className="mx-auto w-56 h-3 bg-gradient-to-b from-gray-200 to-gray-300 rounded-b-full shadow-md" />
        </div>
      </div>
      <p className="text-center text-sm text-pink-300 mt-3 animate-pulse">
        ✨ Нажми на торт, чтобы задуть свечи! ✨
      </p>
    </div>
  );
}

// --- Floating Hearts ---
function FloatingHearts() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute text-pink-400/30 animate-bounce"
          style={{
            left: `${10 + i * 16}%`,
            top: `${20 + (i % 3) * 25}%`,
            fontSize: `${20 + i * 8}px`,
            animationDelay: `${i * 0.7}s`,
            animationDuration: `${3 + i * 0.5}s`,
          }}
        >
          ❤️
        </div>
      ))}
    </div>
  );
}

// --- Wish Card ---
function WishCard({ wish, index }: { wish: string; index: number }) {
  const [flipped, setFlipped] = useState(false);

  const emojis = ["🎁", "🌸", "💫", "🎀", "🌺", "💝", "🦋", "🎊"];

  return (
    <div
      className="perspective-1000 cursor-pointer"
      onClick={() => setFlipped(!flipped)}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div
        className={`relative transition-all duration-700 ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front */}
        <div
          className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4 text-center h-32 flex items-center justify-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div>
            <span className="text-4xl block mb-2">{emojis[index % emojis.length]}</span>
            <span className="text-white/70 text-sm">Нажми на меня!</span>
          </div>
        </div>
        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-pink-500/30 to-purple-500/30 backdrop-blur-sm border border-white/30 p-4 text-center flex items-center justify-center [transform:rotateY(180deg)]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <p className="text-white text-sm leading-relaxed">{wish}</p>
        </div>
      </div>
    </div>
  );
}

// --- Main App ---
export function App() {
  const [stage, setStage] = useState<"intro" | "main">("intro");
  const [confettiActive, setConfettiActive] = useState(false);
  const [showGift, setShowGift] = useState(false);
  const [, setClickCount] = useState(0);
  const [balloons] = useState<Balloon[]>(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: 5 + Math.random() * 90,
      color: BALLOON_COLORS[i % BALLOON_COLORS.length],
      delay: Math.random() * 5,
      speed: 8 + Math.random() * 6,
      wobble: Math.random() * 20,
      size: 0.7 + Math.random() * 0.5,
    }))
  );
  const [sparkles] = useState<Sparkle[]>(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 12 + Math.random() * 20,
      delay: Math.random() * 3,
      duration: 1.5 + Math.random() * 2,
    }))
  );

  const handleEnter = () => {
    setStage("main");
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 8000);
  };

  const handleCakeClick = () => {
    setConfettiActive(true);
    setClickCount((prev) => {
      const n = prev + 1;
      if (n >= 1) setShowGift(true);
      return n;
    });
    setTimeout(() => setConfettiActive(false), 5000);
  };

  // Auto-open gift panel after a while
  useEffect(() => {
    if (stage === "main") {
      const t = setTimeout(() => setShowGift(true), 10000);
      return () => clearTimeout(t);
    }
  }, [stage]);

  // --- Intro Screen ---
  if (stage === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background circles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full opacity-10 animate-pulse"
              style={{
                width: `${100 + i * 80}px`,
                height: `${100 + i * 80}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + i}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center px-6">
          <div className="mb-8 animate-bounce">
            <span className="text-8xl">🎂</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-yellow-200 to-pink-300 mb-4 leading-tight">
            У кого-то сегодня
          </h1>
          <h2 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 mb-8 leading-tight">
            День Рождения!
          </h2>
          <p className="text-xl text-pink-200/80 mb-10">
            Приготовься к сюрпризу...
          </p>
          <button
            onClick={handleEnter}
            className="group relative px-10 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xl font-semibold rounded-full shadow-2xl shadow-pink-500/30 hover:shadow-pink-500/50 transition-all duration-300 hover:scale-110 active:scale-95 overflow-hidden"
          >
            <span className="relative z-10">🎁 Открыть поздравление</span>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>
        </div>
      </div>
    );
  }

  // --- Main Screen ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 relative overflow-hidden">
      <ConfettiCanvas active={confettiActive} />
      <FloatingHearts />

      {/* Sparkles */}
      <div className="pointer-events-none fixed inset-0 z-10">
        {sparkles.map((s) => (
          <SparkleElement key={s.id} sparkle={s} />
        ))}
      </div>

      {/* Balloons */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
        {balloons.map((b) => (
          <BalloonElement key={b.id} balloon={b} />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-20 min-h-screen flex flex-col items-center justify-start py-8 px-4">
        {/* Header */}
        <div className="text-center mb-8 mt-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl animate-bounce" style={{ animationDelay: "0s" }}>🎉</span>
            <span className="text-4xl animate-bounce" style={{ animationDelay: "0.2s" }}>🎈</span>
            <span className="text-4xl animate-bounce" style={{ animationDelay: "0.4s" }}>🎊</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-yellow-200 to-pink-300 mb-3 leading-tight tracking-tight">
            С Днём Рождения,
          </h1>
          <h2 className="text-5xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-rose-300 to-purple-400 mb-4 leading-tight">
            Вероника! 🌸
          </h2>
          <div className="flex items-center justify-center gap-2 text-2xl">
            {"🌟💖✨🎀✨💖🌟".split("").map((e, i) => (
              <span
                key={i}
                className="animate-pulse inline-block"
                style={{ animationDelay: `${i * 0.2}s` }}
              >
                {e}
              </span>
            ))}
          </div>
        </div>

        {/* Message */}
        <div className="max-w-2xl mx-auto mb-10 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
            <p className="text-white/90 text-lg md:text-xl leading-relaxed mb-4">
              Дорогая <span className="font-bold text-pink-300">Вероника</span>! 🌷
            </p>
            <p className="text-white/80 text-base md:text-lg leading-relaxed mb-4">
              Поздравляю тебя с этим прекрасным днём! Ты невероятный человек и замечательная коллега. 
              Твоя энергия, улыбка и позитив делают каждый рабочий день ярче и теплее! 🌞
            </p>
            <p className="text-white/80 text-base md:text-lg leading-relaxed mb-4">
              Пусть этот день будет наполнен радостью, смехом и приятными сюрпризами! 
              Желаю тебе крепкого здоровья, безграничного счастья, 
              вдохновения и исполнения всех-всех мечтаний! 💫
            </p>
            <p className="text-pink-300 text-lg font-semibold">
              С праздником! 🥂🎂🎁
            </p>
          </div>
        </div>

        {/* Cake */}
        <div className="mb-10">
          <CakeComponent onClick={handleCakeClick} />
        </div>

        {/* Wishes Grid */}
        {showGift && (
          <div className="max-w-4xl mx-auto mb-12 w-full">
            <h3 className="text-2xl md:text-3xl font-bold text-center text-white/90 mb-6">
              🎁 Пожелания для тебя 🎁
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
              {WISHES.map((wish, i) => (
                <WishCard key={i} wish={wish} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-auto pb-8">
          <button
            onClick={() => {
              setConfettiActive(true);
              setTimeout(() => setConfettiActive(false), 5000);
            }}
            className="px-8 py-3 bg-gradient-to-r from-yellow-400 to-pink-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 text-lg"
          >
            🎉 Ещё конфетти! 🎉
          </button>
          <p className="text-white/40 text-sm mt-6">
            Сделано с ❤️ специально для Вероники
          </p>
        </div>
      </div>
    </div>
  );
}
