import { seasons } from "./world.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

export function mountWeather(canvas, density) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let season = "summer";
  let night = false;
  let visible = false;
  let frame = 0;
  let size = { width: 1, height: 1 };
  const particles = Array.from({ length: density }, () => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * Math.PI * 2,
    speed: 0.25 + Math.random() * 0.75,
    size: 1 + Math.random() * 3,
  }));

  function render(now) {
    const { width, height } = size;
    const seconds = now / 1000;
    ctx.clearRect(0, 0, width, height);
    const summer = season === "summer";
    const snow = season === "winter";
    for (const p of particles) {
      const x =
        ((p.x + Math.cos(seconds * p.speed + p.phase) * 0.033 + 1) % 1) * width;
      const y =
        ((p.y + seconds * p.speed * (summer ? 0.009 : snow ? 0.046 : 0.073)) %
          1) *
        height;
      const wave = Math.sin(seconds * 2 * p.speed + p.phase);
      ctx.globalAlpha = summer
        ? (0.18 + (0.28 * (wave + 1)) / 2) * (night ? 1.6 : 1)
        : p.speed * 0.65;
      ctx.fillStyle = seasons[season].color;
      ctx.beginPath();
      if (summer || snow) {
        ctx.arc(
          x,
          y,
          p.size * (summer && !night ? 0.46 : 0.72),
          0,
          Math.PI * 2,
        );
      } else {
        ctx.ellipse(
          x,
          y,
          p.size * 1.5,
          p.size * 0.63,
          wave * Math.PI,
          0,
          Math.PI * 2,
        );
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (visible && !reducedMotion.matches)
      frame = requestAnimationFrame(render);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (visible) render(reducedMotion.matches ? 0 : performance.now());
  }

  new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    size = { width, height };
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  reducedMotion.addEventListener("change", refresh);
  return (activeSeason, isNight) => {
    season = activeSeason;
    night = isNight;
    refresh();
  };
}

export function createAmbience() {
  let ctx;
  let master;
  let wind;
  let timer;
  let season = "summer";
  let night = false;
  let enabled = false;
  const scales = {
    spring: [523, 659, 784, 880],
    summer: [392, 494, 587, 784],
    autumn: [330, 392, 494, 659],
    winter: [440, 523, 659, 784],
  };

  function chime() {
    const frequencies = scales[season];
    const now = ctx.currentTime;
    const freq = frequencies[Math.floor(Math.random() * frequencies.length)];
    for (const [ratio, volume] of [
      [1, 0.095],
      [2.01, 0.028],
      [3.2, 0.012],
    ]) {
      const tone = ctx.createOscillator();
      const envelope = ctx.createGain();
      tone.frequency.value = freq * ratio * (night ? 0.75 : 1);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(volume, now + 0.04);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      tone.connect(envelope).connect(master);
      tone.start(now);
      tone.stop(now + 2.5);
    }
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("AudioContext unavailable");
    ctx = new Audio();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const buffet = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const sample = buffet.getChannelData(0);
    let last = 0;
    for (let i = 0; i < sample.length; i++) {
      last = (last + (Math.random() * 2 - 1) * 0.023) / 1.023;
      sample[i] = last * 3.1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffet;
    noise.loop = true;
    wind = ctx.createBiquadFilter();
    wind.type = "lowpass";
    noise.connect(wind).connect(master);
    noise.start();
  }

  function setScene(selected, isNight) {
    season = selected;
    night = isNight;
    if (wind) {
      wind.frequency.setTargetAtTime(
        (night ? 210 : 320) + (season === "winter" ? 200 : 0),
        ctx.currentTime,
        0.55,
      );
    }
  }

  async function toggle() {
    if (!ctx) init();
    if (enabled) {
      clearInterval(timer);
      enabled = false;
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      return false;
    }
    await ctx.resume();
    enabled = true;
    setScene(season, night);
    master.gain.setTargetAtTime(0.37, ctx.currentTime, 0.15);
    chime();
    timer = setInterval(() => {
      if (!document.hidden && Math.random() > 0.16) chime();
    }, 4900);
    return true;
  }

  return { setScene, toggle };
}
