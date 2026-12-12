import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download, Mail, MapPin } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { EMAIL, SOCIALS } from "../Data/siteData";

const EASE = [0.22, 1, 0.36, 1];

const STACK = ["React.js", "JavaScript", "Node.js", "MongoDB"];

const SOCIALS_LIST = [
  { label: "GitHub", href: SOCIALS.github, Icon: FaGithub },
  { label: "LinkedIn", href: SOCIALS.linkedin, Icon: FaLinkedinIn },
  { label: "Instagram", href: SOCIALS.instagram, Icon: FaInstagram },
  { label: "Email", href: `mailto:${EMAIL}`, Icon: Mail },
];

export default function HeroPortrait() {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  const container = reduceMotion
    ? { hidden: {}, show: { transition: { staggerChildren: 0, delayChildren: 0 } } }
    : { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.28 } } };

  const fadeUp = reduceMotion
    ? { hidden: { opacity: 1, y: 0 }, show: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
      };

  return (
    <motion.div
      ref={ref}
      variants={container}
      initial="hidden"
      animate="show"
      className="relative order-1 mx-auto w-full max-w-[440px] pt-[4.75rem] lg:order-2 lg:max-w-[450px] lg:pt-0 xl:max-w-[440px]"
    >
      {/* Ambient flame wash */}
      <div
        className="pointer-events-none absolute -inset-x-8 -top-8 bottom-4 -z-10 rounded-[999px] bg-[radial-gradient(circle_at_55%_30%,rgba(255,61,0,0.18),transparent_66%)] blur-[70px]"
        aria-hidden="true"
      />

      {/* Editorial meta rule */}
      <motion.div
        variants={fadeUp}
        className="flex items-center gap-3 text-[7px] font-semibold uppercase tracking-[0.22em] text-[#a19a96] sm:text-[8px]"
      >
        <span className="flex shrink-0 items-center gap-2 text-white/65">
          <span className="h-1 w-1 rounded-full bg-flame" />
          00 / Portrait
        </span>
        <span
          className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent"
          aria-hidden="true"
        />
        <span className="shrink-0 font-display tracking-[0.18em] text-white/40">2027</span>
      </motion.div>

      {/* Portrait composition */}
      <div className="relative mt-4">
        {/* Offset accent frame */}
        <span
          className="pointer-events-none absolute -right-2 -top-2 h-full w-full border border-flame/40 sm:-right-3 sm:-top-3"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-2 -left-2 h-6 w-6 border-b border-l border-white/25 sm:-bottom-3 sm:-left-3"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -right-2 top-1/3 h-2 w-2 rotate-45 bg-flame shadow-[0_0_18px_rgba(255,61,0,0.7)] sm:-right-3"
          aria-hidden="true"
        />

        <figure className="relative">
          <motion.div
            initial={reduceMotion ? false : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: reduceMotion ? 0 : 1.05, ease: EASE, delay: reduceMotion ? 0 : 0.3 }}
            className="relative aspect-[4/5] overflow-hidden bg-[#160f0c] shadow-[0_40px_100px_rgba(0,0,0,0.55)]"
          >
            {/* Portrait with a very subtle scroll drift */}
            <motion.div
              style={{ y: reduceMotion ? 0 : imageY }}
              className="absolute -inset-y-6 inset-x-0"
            >
              <motion.img
                src="/preview.jpg"
                width="450"
                height="600"
                alt="Portrait of Rahul"
                fetchPriority="high"
                decoding="async"
                initial={reduceMotion ? false : { scale: 1.12 }}
                animate={{ scale: 1 }}
                transition={{ duration: reduceMotion ? 0 : 1.35, ease: EASE, delay: reduceMotion ? 0 : 0.35 }}
                className="h-full w-full object-cover object-[50%_12%]"
              />
            </motion.div>

            {/* Image treatment */}
            <div
              className="pointer-events-none absolute inset-0 bg-[#ff3d00]/[0.05] mix-blend-overlay"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#0b0807_0%,rgba(11,8,7,0.94)_34%,rgba(11,8,7,0.55)_58%,rgba(11,8,7,0.08)_82%,transparent_100%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/25 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_18%_100%,rgba(255,61,0,0.22),transparent_70%)]"
              aria-hidden="true"
            />

            {/* Oversized ghost lettering */}
            <span
              className="pointer-events-none absolute right-2 -bottom-7 z-[1] select-none font-display text-[8rem] uppercase leading-none tracking-[-0.05em] text-white/[0.06] sm:text-[9rem]"
              aria-hidden="true"
            >
              Mern
            </span>

            {/* Availability */}
            <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0b0807]/60 px-3 py-1.5 text-[7px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md sm:left-5 sm:top-5 sm:text-[8px]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-flame" />
              </span>
              Available for work
            </span>

            {/* Name plate */}
            <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 pt-14 sm:px-5 sm:pb-5">
              <div className="flex items-center gap-2 text-[7px] font-semibold uppercase tracking-[0.24em] text-[#a19a96]">
                <span className="h-px w-4 bg-flame" aria-hidden="true" />
                Portfolio 2027
              </div>

              <div className="mt-2 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-[clamp(2.6rem,4.6vw,3.5rem)] uppercase leading-[0.82] tracking-tight text-white">
                    Rahul
                  </h2>
                  <p className="mt-1.5 text-[7.5px] font-semibold uppercase tracking-[0.26em] text-white/60 sm:text-[9px]">
                    MERN Stack Developer
                  </p>
                </div>
                <span className="mb-0.5 shrink-0 font-display text-[10px] tracking-[0.2em] text-white/30">
                  01 / 04
                </span>
              </div>
            </div>
          </motion.div>

          {/* Vertical technical label */}
          <span
            className="absolute -right-6 top-1/2 hidden -translate-y-1/2 text-[7px] font-semibold uppercase tracking-[0.3em] text-white/30 [writing-mode:vertical-rl] xl:block"
            aria-hidden="true"
          >
            Frontend · Backend · UI
          </span>
        </figure>
      </div>

      {/* Details */}
      <motion.div variants={fadeUp} className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[7.5px] font-semibold uppercase tracking-[0.18em] text-[#a19a96] sm:text-[8px]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-flame" strokeWidth={1.8} aria-hidden="true" />
            Tamil Nadu, India
          </span>
          <span className="inline-flex items-center gap-2 text-white/35">
            <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
            IST · UTC+5:30
          </span>
        </div>

        <ul className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-3.5">
          {STACK.map((tech, index) => (
            <li key={tech} className="flex items-center gap-3">
              {index > 0 && (
                <span className="h-px w-3 bg-flame/50" aria-hidden="true" />
              )}
              <span className="text-[8px] font-semibold uppercase tracking-[0.15em] text-white/60 sm:text-[9px]">
                {tech}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex w-full items-center justify-center gap-1.5 sm:w-auto sm:justify-start">
            {SOCIALS_LIST.map(({ label, href, Icon }) => (
              <motion.a
                key={label}
                href={href}
                target={href.startsWith("mailto") ? undefined : "_blank"}
                rel={href.startsWith("mailto") ? undefined : "noreferrer"}
                aria-label={label}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-white/55 transition-colors duration-300 hover:border-flame hover:bg-flame hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0807]"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.a>
            ))}
          </div>

          <div className="flex min-w-[240px] flex-1 gap-2">
            <motion.a
              href="/resume.pdf"
              download
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="group inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-white/70 transition-colors duration-300 hover:border-white/40 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 sm:gap-2 sm:px-4 sm:text-[8.5px] sm:tracking-[0.18em]"
            >
              <Download className="h-3.5 w-3.5 text-flame" strokeWidth={1.8} aria-hidden="true" />
              Download CV
            </motion.a>
            <motion.a
              href="#contact"
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="group inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-flame to-ember px-3 py-3 text-[8px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_16px_38px_rgba(253,38,1,0.25)] transition-shadow duration-300 hover:shadow-[0_22px_48px_rgba(253,38,1,0.36)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0807] sm:gap-2 sm:px-4 sm:text-[8.5px] sm:tracking-[0.18em]"
            >
              Let&apos;s connect
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </motion.a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
