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
 * Road centerline drawn in a 160 x 700 lane. The path starts and ends on the
 * lane center with a vertical tangent, so stacked segments join seamlessly no
 * matter how tall each row becomes. It bulges right, passes through the node
 * at 50%, then bulges left before returning to center.
 */
const ROAD_PATH =
  "M 80 0 C 80 70 101 105 101 175 C 101 245 80 280 80 350 C 80 420 59 455 59 525 C 59 595 80 630 80 700";

/* Alternate the direction of every road wave so the route snakes as it descends. */
const ROAD_FLIP = (() => {
  const map = new Map();
  let row = 0;
  GROUPS.forEach((group) => {
    map.set(`year-${group.year}`, row % 2 === 1);
    row += 1;
    group.items.forEach((item) => {
      map.set(`item-${item.index}`, row % 2 === 1);
      row += 1;
    });
  });
  map.set("finish", row % 2 === 1);
  return map;
})();

function RoadSegment({ flipped }) {
  return (
    <div className="timeline-road" aria-hidden="true">
      {/* Glow sits in a lower stacking layer than every asphalt surface, so
          one row's halo never tints the neighbouring row's road. */}
      <svg
        className={`timeline-road-glow${flipped ? " is-flipped" : ""}`}
        viewBox="0 0 160 700"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path d={ROAD_PATH} />
      </svg>
      <svg
        className={`timeline-road-svg${flipped ? " is-flipped" : ""}`}
        viewBox="0 0 160 700"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path className="road-edge" d={ROAD_PATH} />
        <path className="road-surface" d={ROAD_PATH} />
        <path className="road-sheen" d={ROAD_PATH} />
        <path className="road-dash" d={ROAD_PATH} />
      </svg>
    </div>
  );
}

export default function Timeline() {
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

        <div className="timeline-flow relative mx-auto mt-12 max-w-6xl sm:mt-14 lg:mt-16">
          <span className="timeline-fade timeline-fade-top" aria-hidden="true" />
          <span className="timeline-fade timeline-fade-bottom" aria-hidden="true" />

          {GROUPS.map((group, groupIndex) => {
            const yearFlip = ROAD_FLIP.get(`year-${group.year}`);

            return (
              <section
                key={group.year}
                aria-labelledby={`timeline-year-${group.year}`}
                className="timeline-chapter"
              >
                {/* Year signpost spanning the road */}
                <div className={`timeline-row timeline-year${yearFlip ? " is-flipped" : ""}`}>
                  <RoadSegment flipped={yearFlip} />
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
                    const flip = ROAD_FLIP.get(`item-${item.index}`);

                    return (
                      <li key={item.title} className="timeline-row timeline-stop">
                        <RoadSegment flipped={flip} />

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
            );
          })}

          {/* End of the route */}
          <div className="timeline-row timeline-finish">
            <RoadSegment flipped={ROAD_FLIP.get("finish")} />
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
