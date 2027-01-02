import { useEffect, useRef } from "react";

const TIMELINE = [
  {
    year: "2025",
    title: "Weather App",
    tag: "API",
    description:
      "A real-time weather application built with React and a live weather API, focused on fast lookups and a clean mobile layout.",
    stack: ["React", "REST API", "CSS"],
  },
  {
    year: "2025",
    title: "Food Delivery App",
    tag: "Full stack",
    description:
      "A responsive food ordering experience with menu browsing, cart management and a complete checkout flow.",
    stack: ["React", "Router", "State"],
  },
  {
    year: "2025",
    title: "Three.js Portfolio",
    tag: "Creative",
    description:
      "An experimental portfolio exploring 3D scenes, scroll-linked motion and interactive web storytelling.",
    stack: ["Three.js", "GSAP", "WebGL"],
  },
  {
    year: "2026",
    title: "Authify",
    tag: "Security",
    description:
      "A JWT authentication system with secure registration, login, protected routes and a production-minded structure.",
    stack: ["Node.js", "JWT", "MongoDB"],
  },
  {
    year: "2026",
    title: "CraftAI Marketplace",
    tag: "Full stack",
    description:
      "A handmade marketplace with Cloudinary uploads, WhatsApp ordering, an admin dashboard and an AI shopping assistant.",
    stack: ["React", "Cloudinary", "AI"],
  },
  {
    year: "2026",
    title: "AureliaStay",
    tag: "Full stack",
    description:
      "A hotel booking platform with customer and admin dashboards, reviews, email notifications and secure authentication.",
    stack: ["React", "Node.js", "MongoDB"],
  },
  {
    year: "2026",
    title: "GenZRides",
    tag: "Product",
    description:
      "A cab booking product with live ride tracking, driver tools, customer dashboards and a full admin control panel.",
    stack: ["React", "Maps API", "Dashboard"],
  },
  {
    year: "2027",
    title: "Cinematic Portfolio",
    tag: "Frontend",
    description:
      "A cinematic Next.js portfolio with a scroll-scrubbed 240-frame hero film, pinned horizontal project cinema and a draggable 3D developer ID card.",
    stack: ["Next.js", "GSAP", "TypeScript"],
  },
  {
    year: "2027",
    title: "Scroll-Scrubbed Portfolio",
    tag: "Frontend",
    description:
      "A single-page portfolio where a 240-frame character film is scrubbed by page scroll, with windowed frame decoding and GSAP chapter choreography.",
    stack: ["Next.js", "Canvas 2D", "Lenis"],
  },
  {
    year: "2027",
    title: "3D Shard Portfolio",
    tag: "Frontend",
    description:
      "A red-and-black developer portfolio with an interactive Three.js shard hero, a 3D project grid and fast rotating-screenshot project previews.",
    stack: ["React", "Three.js", "Vite"],
  },
];

/* Group entries by year so the timeline has clear milestones. */
const GROUPS = TIMELINE.reduce((groups, item, index) => {
  const entry = { ...item, index };
  const current = groups[groups.length - 1];
  if (current && current.year === item.year) current.items.push(entry);
  else groups.push({ year: item.year, items: [entry] });
  return groups;
}, []);

const TOTAL = TIMELINE.length;

/*
 * One continuous two-lane road runs the full length of the timeline. Its
 * centre line eases through the lane with long sweeping bends: the swing at
 * each row centre is a fraction of the lane width, so nodes sit on the road,
 * the car drives in the right-hand lane, and the curves feel like a real
 * route rather than a zig-zag at every stop.
 */
const ROAD_SWINGS = [
  0.12, // 2025 chapter
  0.55, // Weather App
  0.9, // Food Delivery App
  0.6, // Three.js Portfolio
  0.0, // 2026 chapter
  -0.72, // Authify
  -0.96, // CraftAI
  -0.52, // AureliaStay
  0.1, // GenZRides
  0.82, // 2027 chapter
  0.58, // Cinematic Portfolio
  -0.12, // Scroll-Scrubbed Portfolio
  -0.78, // 3D Shard Portfolio
  -0.22, // Still shipping
];

/* Fallback serpentine if rows are ever added or removed from the timeline. */
const swingForRow = (index, count) => {
  if (count === ROAD_SWINGS.length) return ROAD_SWINGS[index];
  if (count < 2) return 0;
  return Math.sin((index / (count - 1)) * Math.PI * 2.8 - 0.4) * 0.85;
};

export default function Timeline() {
  const flowRef = useRef(null);
  const probeRef = useRef(null);
  const roadLayerRef = useRef(null);
  const carPathRef = useRef(null);
  const carRef = useRef(null);

  /*
   * Build the whole route from the rendered rows: one continuous two-lane road
   * with long sweeping bends, markers placed on its centre line, and a hidden
   * lane path for the scroll-driven car. Rebuilt whenever the layout changes.
   */
  useEffect(() => {
    const flow = flowRef.current;
    const probe = probeRef.current;
    const roadLayer = roadLayerRef.current;
    const route = carPathRef.current;
    const car = carRef.current;
    if (!flow || !probe || !roadLayer || !route || !car) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const FADE = 90;
    const ANCHOR = 0.52;
    const STATIC_PROGRESS = 0.055;

    let disposed = false;
    let totalLength = 0;
    let carScale = 1;
    let samples = [];
    let stops = [];
    let activeCard = null;
    let rafId = 0;
    let isVisible = false;
    let isRunning = false;
    let lastTargetY = Number.NaN;

    /* Only the stop card the car is currently at gets the glow treatment. */
    const setActiveCard = (card) => {
      if (card === activeCard) return;
      if (activeCard) activeCard.classList.remove("is-car-active");
      activeCard = card || null;
      if (activeCard) activeCard.classList.add("is-car-active");
    };

    const placeCar = (distance) => {
      if (!totalLength) return;
      const dist = Math.min(Math.max(distance, 0), totalLength);
      const point = route.getPointAtLength(dist);
      const ahead = route.getPointAtLength(Math.min(totalLength, dist + 4));
      const behind = route.getPointAtLength(Math.max(0, dist - 4));
      let dx = ahead.x - behind.x;
      let dy = ahead.y - behind.y;
      if (Math.hypot(dx, dy) < 0.001) {
        dx = 0;
        dy = 1;
      }
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
      const edgeFade = Math.min(1, dist / FADE, (totalLength - dist) / FADE);
      car.setAttribute(
        "transform",
        `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${carScale.toFixed(3)})`
      );
      car.style.opacity = Math.max(0, edgeFade).toFixed(3);
    };

    /* Turn a vertical position inside the flow into a distance along the route. */
    const lengthForY = (y) => {
      if (!samples.length) return 0;
      const first = samples[0];
      const last = samples[samples.length - 1];
      if (y <= first.y) return first.len;
      if (y >= last.y) return last.len;

      let lo = 0;
      let hi = samples.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].y <= y) lo = mid;
        else hi = mid;
      }
      const a = samples[lo];
      const b = samples[hi];
      const t = (y - a.y) / Math.max(0.0001, b.y - a.y);
      return a.len + t * (b.len - a.len);
    };

    const updateFromScroll = () => {
      const rect = flow.getBoundingClientRect();
      if (!rect.height || !totalLength) return;
      const targetY = Math.min(
        Math.max(window.innerHeight * ANCHOR - rect.top, 0),
        rect.height
      );
      if (Math.abs(targetY - lastTargetY) < 0.05) return;
      lastTargetY = targetY;
      placeCar(lengthForY(targetY));

      const stop = stops.find(
        (entry) => Math.abs(targetY - entry.centerY) <= entry.halfHeight
      );
      setActiveCard(stop ? stop.card : null);
    };

    const buildScene = () => {
      const flowRect = flow.getBoundingClientRect();
      const probeRect = probe.getBoundingClientRect();
      const width = flowRect.width;
      const height = flowRect.height;
      const laneWidth = probeRect.width;
      if (!width || !height || !laneWidth) return;

      const laneCenter = probeRect.left - flowRect.left + laneWidth / 2;
      const rows = Array.from(flow.querySelectorAll(".timeline-row"));
      const amplitude = laneWidth * 0.2;
      const roadWidth = laneWidth * 0.48;

      // Knots: the road starts and ends centred, and passes through each row
      // centre at its swinging offset so every marker rests on the asphalt.
      const knots = [{ y: 0, x: 0 }];
      const nextStops = [];
      rows.forEach((row, index) => {
        const rect = row.getBoundingClientRect();
        const centerY = rect.top - flowRect.top + rect.height / 2;
        const shift = amplitude * swingForRow(index, rows.length);
        knots.push({ y: centerY, x: shift });
        row.style.setProperty("--road-shift", `${shift.toFixed(2)}px`);

        if (row.classList.contains("timeline-stop")) {
          const card = row.querySelector(".timeline-card");
          if (card) nextStops.push({ card, centerY, halfHeight: rect.height / 2 });
        }
      });
      stops = nextStops;
      setActiveCard(null);
      knots.push({ y: height, x: 0 });

      // Catmull-Rom style tangents with flat ends keep the road vertical where
      // it fades in and out, and smooth C1 curves through every marker.
      knots.forEach((knot, index) => {
        if (index === 0 || index === knots.length - 1) {
          knot.m = 0;
        } else {
          const span = Math.max(1, knots[index + 1].y - knots[index - 1].y);
          knot.m = (knots[index + 1].x - knots[index - 1].x) / span;
        }
      });

      const sampleRoad = (y) => {
        let lo = 0;
        let hi = knots.length - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (knots[mid].y <= y) lo = mid;
          else hi = mid;
        }
        const a = knots[lo];
        const b = knots[hi];
        const h = Math.max(0.0001, b.y - a.y);
        const t = Math.min(1, Math.max(0, (y - a.y) / h));
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          (2 * t3 - 3 * t2 + 1) * a.x +
          (t3 - 2 * t2 + t) * h * a.m +
          (-2 * t3 + 3 * t2) * b.x +
          (t3 - t2) * h * b.m;
        const dx =
          ((6 * t2 - 6 * t) / h) * a.x +
          (3 * t2 - 4 * t + 1) * a.m +
          ((-6 * t2 + 6 * t) / h) * b.x +
          (3 * t2 - 2 * t) * b.m;
        return { x, dx };
      };

      const centerPoints = [];
      const edgeLeftPoints = [];
      const edgeRightPoints = [];
      const lanePoints = [];
      const studs = [];
      const edgeOffset = roadWidth / 2 - 3.8;
      const studOffset = roadWidth / 2 + 7;
      const carLaneOffset = roadWidth / 4;
      const step = 6;
      let nextStud = 84;

      for (let i = 0; ; i += 1) {
        const y = Math.min(i * step, height);
        const { x, dx } = sampleRoad(y);
        const inv = 1 / Math.sqrt(1 + dx * dx);
        const nx = inv;
        const ny = -dx * inv;
        const px = laneCenter + x;
        const push = (list, offset) =>
          list.push([px + offset * nx, y + offset * ny]);

        push(centerPoints, 0);
        push(edgeLeftPoints, -edgeOffset);
        push(edgeRightPoints, edgeOffset);
        push(lanePoints, carLaneOffset);

        if (y >= nextStud) {
          studs.push([px - studOffset * nx, y - studOffset * ny]);
          studs.push([px + studOffset * nx, y + studOffset * ny]);
          nextStud += 116;
        }
        if (y >= height) break;
      }

      const toPath = (points) =>
        points
          .map(
            ([x, y], index) =>
              `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`
          )
          .join(" ");

      const centerD = toPath(centerPoints);
      const edgeLeftD = toPath(edgeLeftPoints);
      const edgeRightD = toPath(edgeRightPoints);
      const laneD = toPath(lanePoints);
      const studRadius = Math.max(3.4, laneWidth * 0.028).toFixed(1);
      const studsMarkup = studs
        .map(
          ([x, y]) =>
            `<circle class="tl-road-stud" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${studRadius}" fill="url(#tl-road-stud-glow)" />`
        )
        .join("");

      // Asphalt gradient, grain, shoulder, solid edge lines, dashed centre line
      // and roadside studs — a quiet two-lane road at night.
      roadLayer.innerHTML = `
        <defs>
          <linearGradient id="tl-road-asphalt" x1="0" y1="0" x2="0" y2="${height.toFixed(1)}" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#231915" />
            <stop offset="24%" stop-color="#1a120f" />
            <stop offset="50%" stop-color="#221814" />
            <stop offset="76%" stop-color="#19110e" />
            <stop offset="100%" stop-color="#211713" />
          </linearGradient>
          <pattern id="tl-road-grain" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="5" r="0.9" fill="#fff7f2" fill-opacity="0.06" />
            <circle cx="15" cy="11" r="0.75" fill="#000" fill-opacity="0.3" />
            <circle cx="22" cy="19" r="0.85" fill="#fff7f2" fill-opacity="0.045" />
            <circle cx="9" cy="21" r="0.65" fill="#000" fill-opacity="0.26" />
            <path d="M2 14 L7 12.6" stroke="#fff7f2" stroke-opacity="0.04" stroke-width="0.6" />
            <path d="M17 3 L21 4.4" stroke="#000" stroke-opacity="0.24" stroke-width="0.7" />
            <circle cx="12" cy="4" r="0.5" fill="#fff7f2" fill-opacity="0.05" />
            <circle cx="24" cy="8" r="0.6" fill="#000" fill-opacity="0.22" />
          </pattern>
          <radialGradient id="tl-road-stud-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffe7c2" stop-opacity="0.95" />
            <stop offset="42%" stop-color="#ffb25e" stop-opacity="0.42" />
            <stop offset="100%" stop-color="#ff8a2a" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path class="tl-road-glow" d="${centerD}" fill="none" stroke="#fd2601" stroke-width="${(roadWidth + 30).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" opacity="0.4" />
        <path class="tl-road-shoulder" d="${centerD}" fill="none" stroke="#3a2720" stroke-width="${(roadWidth + 11).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" />
        <path class="tl-road-asphalt" d="${centerD}" fill="none" stroke="url(#tl-road-asphalt)" stroke-width="${roadWidth.toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" />
        <path class="tl-road-sheen" d="${centerD}" fill="none" stroke="rgba(255,247,242,0.03)" stroke-width="${(roadWidth * 0.54).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" />
        <path class="tl-road-grain" d="${centerD}" fill="none" stroke="url(#tl-road-grain)" stroke-width="${roadWidth.toFixed(1)}" stroke-linecap="butt" stroke-linejoin="round" />
        <path class="tl-road-edge-line" d="${edgeLeftD}" fill="none" stroke="rgba(255,247,242,0.5)" stroke-width="2.4" stroke-linejoin="round" />
        <path class="tl-road-edge-line" d="${edgeRightD}" fill="none" stroke="rgba(255,247,242,0.5)" stroke-width="2.4" stroke-linejoin="round" />
        <path class="tl-road-center-line" d="${centerD}" fill="none" stroke="#f0c58a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="14 18" opacity="0.72" />
        <g class="tl-road-studs">${studsMarkup}</g>
      `;

      route.setAttribute("d", laneD);
      totalLength = route.getTotalLength();
      carScale = Math.min(1.1, Math.max(0.68, laneWidth / 160));

      // Sample the lane once so scroll frames can map viewport → route distance cheaply.
      samples = [];
      const lenStep = Math.max(6, totalLength / 320);
      for (let len = 0; len < totalLength; len += lenStep) {
        samples.push({ len, y: route.getPointAtLength(len).y });
      }
      samples.push({ len: totalLength, y: route.getPointAtLength(totalLength).y });
      lastTargetY = Number.NaN;
    };

    const tick = () => {
      if (!isRunning) return;
      updateFromScroll();
      rafId = requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      const shouldRun = isVisible && !document.hidden && !reduceMotion.matches;
      if (shouldRun === isRunning) return;
      isRunning = shouldRun;
      cancelAnimationFrame(rafId);
      if (isRunning) {
        lastTargetY = Number.NaN;
        rafId = requestAnimationFrame(tick);
      } else if (reduceMotion.matches) {
        placeCar(STATIC_PROGRESS * totalLength);
      }
    };

    const onReduceMotionChange = () => {
      lastTargetY = Number.NaN;
      syncPlayback();
      if (reduceMotion.matches) {
        setActiveCard(null);
        placeCar(STATIC_PROGRESS * totalLength);
      } else if (!isRunning) updateFromScroll();
    };

    const refresh = () => {
      buildScene();
      if (reduceMotion.matches) placeCar(STATIC_PROGRESS * totalLength);
      else updateFromScroll();
    };

    refresh();

    const intersection = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncPlayback();
      },
      { rootMargin: "120px 0px" }
    );
    intersection.observe(flow);

    const resizeObserver = new ResizeObserver(refresh);
    resizeObserver.observe(flow);

    const onWindowResize = () => {
      if (reduceMotion.matches) placeCar(STATIC_PROGRESS * totalLength);
      else updateFromScroll();
    };
    window.addEventListener("resize", onWindowResize);

    document.fonts?.ready.then(() => {
      if (!disposed) refresh();
    });

    const onVisibilityChange = () => syncPlayback();
    document.addEventListener("visibilitychange", onVisibilityChange);
    reduceMotion.addEventListener?.("change", onReduceMotionChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      intersection.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceMotion.removeEventListener?.("change", onReduceMotionChange);
    };
  }, []);

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="relative overflow-hidden border-t border-white/5 bg-[#0b0706] py-20 md:py-28 lg:py-32"
    >
      <div
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-[0.1]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-[38%] hidden h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-flame/[0.06] blur-[140px] lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:items-end">
          <div className="reveal">
            <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.3em] text-flame">
              <span className="h-px w-8 bg-flame" /> 03 / Journey
            </p>
            <h2
              id="journey-title"
              className="section-title mt-5 font-display uppercase leading-[0.88] tracking-tight"
            >
              The road
              <br />
              <span className="text-stroke">so far</span>
            </h2>
          </div>
          <p
            className="reveal max-w-sm text-sm leading-relaxed text-white/50 lg:justify-self-end lg:pb-2"
            style={{ "--d": "120ms" }}
          >
            A winding route through the projects I have shipped, from first experiments to
            full-stack products. Every stop along the way taught me something new.
          </p>
        </div>

        <div
          ref={flowRef}
          className="timeline-flow relative mx-auto mt-12 max-w-6xl sm:mt-14 lg:mt-16"
        >
          {/* Invisible lane-sized probe: its box gives the road builder the lane centre and width. */}
          <span ref={probeRef} className="timeline-road-probe" aria-hidden="true" />

          {/* One continuous road (built from the rendered rows) sits under the car, nodes and cards. */}
          <svg
            ref={roadLayerRef}
            className="timeline-road-layer"
            aria-hidden="true"
            focusable="false"
          />

          <span className="timeline-fade timeline-fade-top" aria-hidden="true" />
          <span className="timeline-fade timeline-fade-bottom" aria-hidden="true" />

          <svg className="timeline-car-layer" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="tl-car-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#cdb9ac" />
                <stop offset="32%" stopColor="#f3e9e1" />
                <stop offset="72%" stopColor="#fff7f2" />
                <stop offset="100%" stopColor="#dbc9bc" />
              </linearGradient>
              <linearGradient id="tl-car-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe9ad" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#ffe9ad" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="tl-car-tail" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fd2601" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#fd2601" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="tl-car-shadow" cx="50%" cy="50%" r="50%">
                <stop offset="55%" stopColor="#000000" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Hidden route the car follows, rebuilt from the rendered road rows. */}
            <path ref={carPathRef} fill="none" stroke="none" />

            {/* Top-down car, front pointing along +Y so rotation matches the tangent. */}
            <g ref={carRef} className="timeline-car">
              <path
                d="M -6.2 17.4 L -11.5 45 Q -6.8 49 -2.4 45 L -2 17.4 Z"
                fill="url(#tl-car-beam)"
              />
              <path
                d="M 6.2 17.4 L 11.5 45 Q 6.8 49 2.4 45 L 2 17.4 Z"
                fill="url(#tl-car-beam)"
              />
              <ellipse cx="0" cy="-19.5" rx="8.5" ry="5.5" fill="url(#tl-car-tail)" />
              <ellipse cx="0" cy="2.5" rx="13.5" ry="21.5" fill="url(#tl-car-shadow)" />

              <rect x="-11.7" y="-12.6" width="3.3" height="7.4" rx="1.2" fill="#080605" />
              <rect x="8.4" y="-12.6" width="3.3" height="7.4" rx="1.2" fill="#080605" />
              <rect x="-11.7" y="5.2" width="3.3" height="8" rx="1.2" fill="#080605" />
              <rect x="8.4" y="5.2" width="3.3" height="8" rx="1.2" fill="#080605" />

              <path
                d="M 0 -18.2 C 5.6 -18.2 8.7 -15.4 9.1 -10 L 9.4 -1 C 9.7 7 9.2 12.4 7.2 15.8 C 5.6 18.2 2.7 18.8 0 18.8 C -2.7 18.8 -5.6 18.2 -7.2 15.8 C -9.2 12.4 -9.7 7 -9.4 -1 L -9.1 -10 C -8.7 -15.4 -5.6 -18.2 0 -18.2 Z"
                fill="url(#tl-car-body)"
                stroke="rgba(255,247,242,0.5)"
                strokeWidth="0.5"
              />

              <rect x="-1.2" y="-16.4" width="2.4" height="19" rx="1.2" fill="#fd2601" opacity="0.85" />
              <rect x="-1.2" y="8.6" width="2.4" height="8" rx="1.2" fill="#fd2601" opacity="0.85" />

              <rect x="-11.4" y="1.4" width="2.3" height="2.8" rx="1" fill="#d9c7bb" />
              <rect x="9.1" y="1.4" width="2.3" height="2.8" rx="1" fill="#d9c7bb" />

              <path
                d="M -6.5 -9.4 C -3 -11 3 -11 6.5 -9.4 L 7.4 4.8 C 3.2 7.6 -3.2 7.6 -7.4 4.8 Z"
                fill="#16100d"
                stroke="rgba(255,247,242,0.2)"
                strokeWidth="0.5"
              />
              <rect x="-5.1" y="-4.8" width="10.2" height="7.8" rx="2.3" fill="#ecdfd6" />
              <path
                d="M -5.6 5.6 C -2 6.8 2 6.8 5.6 5.6"
                fill="none"
                stroke="rgba(255,247,242,0.35)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />

              <rect x="-7.5" y="13.4" width="4" height="2.8" rx="1.3" fill="#fff6d5" />
              <rect x="3.5" y="13.4" width="4" height="2.8" rx="1.3" fill="#fff6d5" />
              <rect x="-7.6" y="-18" width="4.6" height="2" rx="1" fill="#fd2601" />
              <rect x="3" y="-18" width="4.6" height="2" rx="1" fill="#fd2601" />
            </g>
          </svg>

          {GROUPS.map((group, groupIndex) => (
            <section
              key={group.year}
              aria-labelledby={`timeline-year-${group.year}`}
              className="timeline-chapter"
            >
              {/* Year signpost spanning the road */}
              <div className="timeline-row timeline-year">
                <span className="timeline-node timeline-node--year" aria-hidden="true">
                  <span className="timeline-node-core" />
                </span>
                <div className="timeline-year-wrap">
                  <span className="timeline-spur" aria-hidden="true" />
                  <h3
                    id={`timeline-year-${group.year}`}
                    className="timeline-year-sign reveal"
                  >
                    <span className="timeline-year-dot" aria-hidden="true" />
                    {group.year}
                    <span className="timeline-year-caption" aria-hidden="true">
                      Chapter {String(groupIndex + 1).padStart(2, "0")}
                    </span>
                  </h3>
                </div>
              </div>

              <ol className="timeline-list">
                {group.items.map((item) => {
                  const isLeft = item.index % 2 === 0;
                  const isLatest = item.index === TOTAL - 1;

                  return (
                    <li key={item.title} className="timeline-row timeline-stop">
                      <span
                        className={`timeline-node${isLatest ? " is-latest" : ""}`}
                        aria-hidden="true"
                      >
                        <span className="timeline-node-core" />
                      </span>

                        <div
                          className={`timeline-card-wrap ${isLeft ? "is-left" : "is-right"}`}
                        >
                          <span className="timeline-spur" aria-hidden="true" />

                          <article
                            className="timeline-card glow-card feature-card reveal group h-full rounded-[2px] border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                            style={{ "--d": `${(item.index % 3) * 80}ms` }}
                          >
                            <div className="timeline-card-head flex items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-white/45">
                                  {item.tag}
                                </span>
                                {isLatest && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-flame/30 bg-flame/10 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.18em] text-flame">
                                    <span className="h-1 w-1 rounded-full bg-flame" />
                                    Latest
                                  </span>
                                )}
                              </div>
                              <span className="timeline-stop-index shrink-0 font-display text-[10px] uppercase tracking-[0.22em] text-white/25">
                                Stop {String(item.index + 1).padStart(2, "0")}
                              </span>
                            </div>

                            <h4 className="mt-4 font-display text-[clamp(1.35rem,2.2vw,1.7rem)] uppercase leading-[1.02] text-white/90 transition-colors duration-300 group-hover:text-white">
                              {item.title}
                            </h4>
                            <p className="mt-2.5 text-[13px] leading-relaxed text-white/50">
                              {item.description}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
                              {item.stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-full border border-white/10 px-2.5 py-1 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-white/40"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </article>
                        </div>
                      </li>
                    );
                })}
              </ol>
            </section>
          ))}

          {/* End of the route */}
          <div className="timeline-row timeline-finish">
            <span className="timeline-node timeline-node--finish" aria-hidden="true">
              <span className="timeline-node-core" />
            </span>
            <div className="timeline-year-wrap timeline-finish-wrap">
              <span className="timeline-spur" aria-hidden="true" />
              <span className="timeline-finish-sign reveal">
                <span className="timeline-finish-flag" aria-hidden="true" />
                Still shipping
                <span className="timeline-finish-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
