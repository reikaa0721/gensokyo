const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const vectors = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const keys = {
  ArrowUp: "up",
  w: "up",
  ArrowDown: "down",
  s: "down",
  ArrowLeft: "left",
  a: "left",
  ArrowRight: "right",
  d: "right",
};
const valley = [
  [9, 27],
  [23, 13],
  [48, 11],
  [73, 15],
  [91, 29],
  [96, 45],
  [88, 70],
  [74, 84],
  [49, 94],
  [24, 89],
  [9, 71],
  [5, 50],
];

function inValley(x, y) {
  return valley.every(([ax, ay], i) => {
    const [bx, by] = valley[(i + 1) % valley.length];
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0;
  });
}

export function mountMap(viewport, onChange) {
  const layer = viewport.querySelector(".map-layer");
  const walker = viewport.querySelector(".walker");
  const directions = viewport.querySelector(".directions");
  const buttons = Object.fromEntries(
    [...viewport.querySelectorAll("[data-zoom]")].map((button) => [
      button.dataset.zoom,
      button,
    ]),
  );
  const camera = { scale: 1, x: 0, y: 0 };
  const position = { x: 53, y: 48 };
  const pointers = new Map();
  const held = new Set();
  let previousGesture;
  let moved = false;
  let target;
  let roaming = false;
  let frame = 0;
  let lastTime = 0;

  function draw() {
    layer.style.transform = `translate(${camera.x}px,${camera.y}px) scale(${camera.scale})`;
    layer.style.setProperty("--inverse", 1 / camera.scale);
    walker.style.left = position.x + "%";
    walker.style.top = position.y + "%";
    buttons.in.disabled = camera.scale >= 3.2;
    buttons.out.disabled = camera.scale <= 1;
    onChange({ scale: camera.scale, roaming, position });
  }

  function applyCamera() {
    camera.x = clamp(camera.x, viewport.clientWidth * (1 - camera.scale), 0);
    camera.y = clamp(camera.y, viewport.clientHeight * (1 - camera.scale), 0);
    draw();
  }

  function zoom(
    scale,
    x = viewport.clientWidth / 2,
    y = viewport.clientHeight / 2,
    oldX = x,
    oldY = y,
  ) {
    const next = clamp(scale, 1, 3.2);
    camera.x = x - ((oldX - camera.x) * next) / camera.scale;
    camera.y = y - ((oldY - camera.y) * next) / camera.scale;
    camera.scale = next;
    applyCamera();
  }

  function centerOn(place) {
    camera.x = viewport.clientWidth * (0.5 - (place.x / 100) * camera.scale);
    camera.y = viewport.clientHeight * (0.5 - (place.y / 100) * camera.scale);
    applyCamera();
  }

  function keepWalkerInView() {
    if (camera.scale === 1) {
      draw();
      return;
    }
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    const x = (position.x / 100) * w * camera.scale + camera.x;
    const y = (position.y / 100) * h * camera.scale + camera.y;
    camera.x += clamp(x, w * 0.31, w * 0.69) - x;
    camera.y += clamp(y, h * 0.27, h * 0.73) - y;
    applyCamera();
  }

  function movement(now) {
    frame = 0;
    const dt = Math.min((now - lastTime) / 1000, 0.045);
    lastTime = now;
    let dx = 0;
    let dy = 0;
    for (const dir of held) {
      dx += vectors[dir][0];
      dy += vectors[dir][1];
    }
    if (!held.size && target) {
      dx = target.x - position.x;
      dy = target.y - position.y;
    }
    const length = Math.hypot(dx, dy);
    const distance = Math.min(26 * dt, held.size ? Infinity : length);
    if (length > 0) {
      const x = position.x + (dx / length) * distance;
      const y = position.y + (dy / length) * distance;
      if (inValley(x, y)) {
        Object.assign(position, { x, y });
        keepWalkerInView();
      } else {
        target = undefined;
      }
    }
    if (target && distance === length) target = undefined;
    if (held.size || target) frame = requestAnimationFrame(movement);
  }

  function startMovement() {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(movement);
  }

  function stopMovement() {
    held.clear();
    target = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function setRoaming(value, place) {
    stopMovement();
    roaming = value;
    walker.hidden = !roaming;
    directions.hidden = !roaming;
    viewport.classList.toggle("roaming", roaming);
    if (place) {
      Object.assign(position, { x: place.x, y: place.y });
    }
    if (roaming) {
      camera.scale = Math.max(camera.scale, 1.45);
      centerOn(position);
    } else {
      draw();
    }
  }

  const local = (event) => {
    const rect = viewport.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  function gesture() {
    const [a, b] = pointers.values();
    return b
      ? {
          x: (a.x + b.x) * 0.5,
          y: (a.y + b.y) * 0.5,
          span: Math.hypot(a.x - b.x, a.y - b.y),
        }
      : a;
  }

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    if (!pointers.size) moved = false;
    pointers.set(event.pointerId, local(event));
    if (pointers.size > 1) moved = true;
    previousGesture = gesture();
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, local(event));
    const next = gesture();
    const prev = previousGesture;
    if (!moved && Math.hypot(next.x - prev.x, next.y - prev.y) < 5) return;

    moved = true;
    viewport.classList.add("is-dragging");
    if (next.span && prev.span) {
      zoom(
        (camera.scale * next.span) / Math.max(1, prev.span),
        next.x,
        next.y,
        prev.x,
        prev.y,
      );
    } else {
      camera.x += next.x - prev.x;
      camera.y += next.y - prev.y;
      applyCamera();
    }
    previousGesture = next;
  });

  function endPointer(event) {
    if (!pointers.has(event.pointerId)) return;
    if (
      event.type === "pointerup" &&
      roaming &&
      !moved &&
      pointers.size === 1
    ) {
      const point = local(event);
      const x =
        ((point.x - camera.x) / camera.scale / viewport.clientWidth) * 100;
      const y =
        ((point.y - camera.y) / camera.scale / viewport.clientHeight) * 100;
      if (inValley(x, y)) {
        target = { x, y };
        startMovement();
      }
    }
    pointers.delete(event.pointerId);
    previousGesture = gesture();
    if (!pointers.size) viewport.classList.remove("is-dragging");
  }

  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    viewport.addEventListener(name, endPointer);
  viewport.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const { x, y } = local(event);
      const units =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? viewport.clientHeight
            : 1;
      zoom(camera.scale * Math.exp(-event.deltaY * units * 0.0016), x, y);
    },
    { passive: false },
  );

  buttons.in.onclick = () => zoom(camera.scale * 1.36);
  buttons.out.onclick = () => zoom(camera.scale / 1.36);
  buttons.reset.onclick = () => {
    stopMovement();
    zoom(1);
  };

  function walk(direction) {
    target = undefined;
    held.add(direction);
    startMovement();
  }

  window.addEventListener("keydown", (event) => {
    if (
      document.querySelector("dialog[open]") ||
      event.target.closest("input,textarea,select")
    )
      return;
    const dir =
      keys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!dir || event.altKey || event.ctrlKey || event.metaKey) return;
    if (
      roaming &&
      (viewport.contains(event.target) || event.target === document.body)
    ) {
      event.preventDefault();
      walk(dir);
    } else if (
      viewport.contains(event.target) &&
      camera.scale > 1 &&
      event.key.startsWith("Arrow")
    ) {
      event.preventDefault();
      camera.x -= vectors[dir][0] * 35;
      camera.y -= vectors[dir][1] * 35;
      applyCamera();
    }
  });

  window.addEventListener("keyup", (event) =>
    held.delete(keys[event.key.toLowerCase()] || keys[event.key]),
  );
  window.addEventListener("blur", stopMovement);
  for (const button of directions.querySelectorAll("button")) {
    const { dir } = button.dataset;
    button.onpointerdown = (event) => {
      button.setPointerCapture(event.pointerId);
      walk(dir);
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, () => held.delete(dir));
    }
    button.onclick = (event) => {
      if (event.detail) return;
      const [dx, dy] = vectors[dir];
      const x = position.x + dx * 2.4;
      const y = position.y + dy * 2.4;
      if (inValley(x, y)) {
        target = { x, y };
        startMovement();
      }
    };
  }

  new ResizeObserver(applyCamera).observe(viewport);
  draw();
  return { setRoaming, stopMovement };
}
