"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Dog = {
  id: string;
  name: string;
  role: string;
  pitch: number;
  color: string;
  description: string;
};

const DOGS: Dog[] = [
  {
    id: "luna",
    name: "Luna",
    role: "Moonlit Sentinel",
    pitch: 180,
    color: "#38bdf8",
    description: "Keeps an eye on every falling star with a serious stare.",
  },
  {
    id: "riley",
    name: "Riley",
    role: "Neighborhood Herald",
    pitch: 220,
    color: "#f97316",
    description: "Announces every rustle of leaves like breaking news.",
  },
  {
    id: "miso",
    name: "Miso",
    role: "Echo Artist",
    pitch: 150,
    color: "#a855f7",
    description: "Turns distant howls into smooth harmonies.",
  },
  {
    id: "cedar",
    name: "Cedar",
    role: "Perimeter Scout",
    pitch: 260,
    color: "#22c55e",
    description: "Believes the mail carrier works the night shift.",
  },
];

type Star = {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
};

const createStars = (count: number): Star[] =>
  Array.from({ length: count }, (_, index) => {
    const size = Math.random() * 1.8 + 0.4;
    return {
      id: index,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size,
      duration: 3 + Math.random() * 6,
      delay: Math.random() * 5,
      opacity: 0.3 + Math.random() * 0.6,
    };
  });

const playBark = (ctx: AudioContext, dog: Dog) => {
  const duration = 0.32 + Math.random() * 0.1;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < channelData.length; i++) {
    const t = i / ctx.sampleRate;
    const envelope = Math.pow(1 - t / duration, 2.2);
    const noise = (Math.random() * 2 - 1) * 0.65;
    const tone =
      Math.sin(2 * Math.PI * dog.pitch * t) * 0.45 +
      Math.sin(2 * Math.PI * dog.pitch * 0.5 * t) * 0.25;
    channelData[i] = (noise + tone) * envelope;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.00001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  source.connect(gain);
  gain.connect(ctx.destination);
  source.start();
};

export default function Home() {
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [barkingDogs, setBarkingDogs] = useState<Set<string>>(
    () => new Set()
  );
  const audioContextRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);

  const stars = useMemo(() => createStars(140), []);

  const toggleSound = async () => {
    if (!isSoundOn) {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }
      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }
      setBarkingDogs(() => new Set());
      setIsSoundOn(true);
      return;
    }

    setBarkingDogs(() => new Set());
    setIsSoundOn(false);
  };

  useEffect(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
    if (!isSoundOn || !audioContextRef.current) {
      return;
    }

    let cancelled = false;

    const scheduleBark = (dog: Dog) => {
      const delay = 1200 + Math.random() * 2800;
      const timer = window.setTimeout(() => {
        if (cancelled || !audioContextRef.current) {
          return;
        }
        playBark(audioContextRef.current, dog);
        setBarkingDogs((prev) => {
          const updated = new Set(prev);
          updated.add(dog.id);
          return updated;
        });
        window.setTimeout(() => {
          if (cancelled) {
            return;
          }
          setBarkingDogs((prev) => {
            const updated = new Set(prev);
            updated.delete(dog.id);
            return updated;
          });
        }, 600);
        scheduleBark(dog);
      }, delay);
      timersRef.current.push(timer);
    };

    DOGS.forEach(scheduleBark);

    return () => {
      cancelled = true;
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, [isSoundOn]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,116,144,0.35),transparent_60%),_radial-gradient(circle_at_bottom,_rgba(59,130,246,0.35),transparent_55%),_linear-gradient(to_bottom,_#020617,_#030712)]" />
        <div className="absolute inset-0 noise-texture opacity-50" />
        <div className="absolute inset-0">
          {stars.map((star) => (
            <span
              key={star.id}
              className="absolute rounded-full bg-white/90"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.opacity,
                animation: `twinkle ${star.duration}s ease-in-out infinite`,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-20 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-6 pt-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-night-card-border/60 bg-night-card/40 px-4 py-2 text-sm uppercase tracking-[0.3em] text-night-foreground/70 backdrop-blur">
            Night Study
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-night-foreground sm:text-5xl lg:text-6xl">
            A Silent Night with Barking Dogs
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-night-foreground/75 sm:text-xl">
            Midnight drapes the block in indigo hush. Porch lights dim, windows
            glow, and four faithful friends break the quiet with playful alerts.
            It is the contradiction that makes the evening feel alive.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              onClick={toggleSound}
              className="group relative inline-flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-full border border-night-card-border/70 bg-night-card px-6 text-base font-medium text-night-foreground transition hover:border-night-accent/80 hover:bg-night-card/80 hover:text-night-accent sm:w-auto"
            >
              <span className="relative z-10">
                {isSoundOn ? "Pause the barks" : "Let them bark"}
              </span>
              <span
                aria-hidden
                className="absolute inset-0 rounded-full bg-night-accent/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </button>
            <p className="text-sm text-night-foreground/60 sm:text-base">
              {isSoundOn
                ? "The choir is wide awake."
                : "The neighborhood is holding its breath."}
            </p>
          </div>
        </header>

        <section className="grid gap-6 rounded-3xl border border-night-card-border/70 bg-night-card/60 p-8 backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-4">
          {DOGS.map((dog) => {
            const isBarking = barkingDogs.has(dog.id);
            return (
              <article
                key={dog.id}
                className="relative flex flex-col gap-4 rounded-2xl border border-night-card-border/50 bg-night-card/50 p-5 transition hover:border-night-accent/60 hover:bg-night-card/70"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-night-foreground">
                    {dog.name}
                  </h2>
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: dog.color,
                      boxShadow: isBarking
                        ? `0 0 12px ${dog.color}`
                        : "none",
                    }}
                  />
                </div>
                <p className="text-sm uppercase tracking-[0.25em] text-night-foreground/60">
                  {dog.role}
                </p>
                <p className="text-sm text-night-foreground/70">
                  {dog.description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-2 text-sm font-medium text-night-foreground/80">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest ${
                      isBarking
                        ? "bg-night-accent/20 text-night-accent-strong"
                        : "bg-white/5 text-night-foreground/60"
                    }`}
                  >
                    {isBarking ? "Barking" : "Listening"}
                  </span>
                  <span className="text-night-foreground/50">
                    {Math.round(dog.pitch)} Hz
                  </span>
                </div>
                {isBarking && (
                  <div className="absolute -left-1 top-2">
                    <div className="relative rounded-2xl border border-night-accent/30 bg-night-accent/10 px-3 py-1 text-xs font-bold uppercase text-night-accent-strong shadow-[0_0_25px_rgba(94,234,212,0.35)]">
                      WOOF!
                      <span className="absolute -bottom-[6px] left-5 h-3 w-3 rotate-45 bg-night-accent/10" />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <section className="grid gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative overflow-hidden rounded-3xl border border-night-card-border/70 bg-night-card p-8 backdrop-blur">
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-night-accent/10 blur-3xl" />
            <h3 className="text-2xl font-semibold text-night-foreground">
              The soundtrack of stillness
            </h3>
            <p className="mt-4 text-night-foreground/70">
              Silhouettes of rooftops stand against the sky; the hush is almost
              complete. But the smallest motion in the alley—maybe a midnight
              cyclist, maybe the breeze through cedar branches—sparks a ripple
              of barks that echo around the block. Each voice answers another,
              a canine call-and-response that keeps the night attentive.
            </p>
            <ul className="mt-6 space-y-4 text-sm text-night-foreground/60">
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-night-accent" />
                <span>
                  <strong className="font-semibold text-night-foreground">
                    12:04 AM:
                  </strong>{" "}
                  A possum patrol triggers Luna&apos;s steady warning tone.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-night-accent" />
                <span>
                  <strong className="font-semibold text-night-foreground">
                    12:07 AM:
                  </strong>{" "}
                  Riley relays the news down the block with charismatic flair.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-night-accent" />
                <span>
                  <strong className="font-semibold text-night-foreground">
                    12:08 AM:
                  </strong>{" "}
                  Miso harmonizes softly, Cedar scans the sidewalk for proof.
                </span>
              </li>
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-night-card-border/70 bg-night-card/70 p-8 backdrop-blur">
            <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-night-accent-strong/15 blur-3xl" />
            <h3 className="text-2xl font-semibold text-night-foreground">
              Keep the peace, keep the choir
            </h3>
            <p className="mt-4 text-night-foreground/70">
              Share the soundtrack gently: lower the volume if the neighbors are
              sleeping, raise it if you need a sentinel. The night is only truly
              silent when someone stays awake to care for it.
            </p>
            <div className="mt-6 grid gap-4 text-sm text-night-foreground/65">
              <div className="rounded-2xl border border-night-card-border/60 bg-black/20 p-4">
                <p className="text-night-foreground/80">
                  <span className="font-semibold text-night-accent">
                    Tip:
                  </span>{" "}
                  Switch off the sound to let the stars breathe. Switch it back
                  on to keep the patrol active.
                </p>
              </div>
              <div className="rounded-2xl border border-night-card-border/60 bg-black/20 p-4">
                <p className="text-night-foreground/80">
                  <span className="font-semibold text-night-accent">
                    Fun fact:
                  </span>{" "}
                  Dogs map the night by ear—turning echoes into geography and
                  neighbors into a chorus.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
