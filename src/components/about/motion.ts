import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { registerRecipe } from "@/motion";
import { formatCount } from "@/motion/countUp";
import { dur, ease } from "@/motion/tokens";

gsap.registerPlugin(ScrollTrigger);

/**
 * P9 About page-only motion (the P9 threads; docs/component-inventory.md §2 "Only here" lines).
 * The server-rendered markup is always the at-rest state: reduced motion returns before touching
 * anything (or only fades), so content is visible with no JS, and with reduced motion.
 */

const LG = "(min-width: 1024px)";
const RULE_SECONDS = 1.6;

/**
 * Story timeline (NZJ-0 / O7B-0). The rule draws (left to right on desktop, top to bottom on
 * phones; 1.6 s, ease-in-out). Each dot pops 0 → 1 and its milestone rises 16 px when the rule
 * reaches it. The 2020s dot (`[data-tl-ring]`, desktop) sends one ring out and stops.
 */
registerRecipe("about-timeline", (el, { reduced }) => {
  if (reduced) return;
  const rule = el.querySelector<HTMLElement>("[data-tl-rule]");
  const items = [...el.querySelectorAll<HTMLElement>("[data-tl-item]")];
  if (!rule || !items.length) return;
  const horizontal = matchMedia(LG).matches;
  const dots = items.map((i) => i.querySelector<HTMLElement>("[data-tl-dot]"));
  const texts = items.map((i) => [...i.querySelectorAll<HTMLElement>("[data-tl-text]")]);
  const ring = el.querySelector<HTMLElement>("[data-tl-ring]");

  gsap.set(
    rule,
    horizontal ? { scaleX: 0, transformOrigin: "left center" } : { scaleY: 0, transformOrigin: "center top" },
  );
  gsap.set(dots, { scale: 0 });
  gsap.set(texts.flat(), { autoAlpha: 0, y: 16 });

  const play = () => {
    // Where along the rule (0 → 1) each dot sits, read from the laid-out page.
    const box = rule.getBoundingClientRect();
    const at = (dot: HTMLElement | null) => {
      if (!dot) return 0;
      const r = dot.getBoundingClientRect();
      const along = horizontal
        ? (r.left + r.width / 2 - box.left) / box.width
        : (r.top + r.height / 2 - box.top) / box.height;
      return Math.min(Math.max(along, 0), 1);
    };
    const tl = gsap.timeline();
    tl.to(rule, { [horizontal ? "scaleX" : "scaleY"]: 1, duration: RULE_SECONDS, ease: ease("tide") }, 0);
    items.forEach((_, i) => {
      const t = at(dots[i] ?? null) * RULE_SECONDS;
      tl.to(dots[i] ?? [], { scale: 1, duration: dur("base"), ease: ease("settle") }, t);
      tl.to(texts[i] ?? [], { autoAlpha: 1, y: 0, duration: dur("slow"), ease: ease("settle") }, t);
    });
    if (ring && horizontal) {
      const t = at(dots[dots.length - 1] ?? null) * RULE_SECONDS + dur("base");
      tl.fromTo(
        ring,
        { scale: 1, autoAlpha: 0.5 },
        { scale: 2.6, autoAlpha: 0, duration: dur("tide"), ease: ease("standard") },
        t,
      );
    }
  };

  const trigger = ScrollTrigger.create({ trigger: el, start: "top 75%", once: true, onEnter: play });
  return () => trigger.kill();
});

/**
 * Principles cards (O0Q-0 / O8G-0): fade up 24 px as they enter, 100 ms apart. Batched, so on a
 * phone each card plays as it scrolls in, one at a time. Hover lift and border are CSS.
 */
registerRecipe("about-cards", (el, { reduced }) => {
  const cards = [...el.querySelectorAll<HTMLElement>("[data-card]")];
  if (!cards.length) return;
  gsap.set(cards, reduced ? { autoAlpha: 0 } : { autoAlpha: 0, y: 24 });
  const triggers = ScrollTrigger.batch(cards, {
    start: "top 85%",
    once: true,
    onEnter: (batch) =>
      gsap.to(
        batch,
        reduced
          ? { autoAlpha: 1, duration: dur("quick"), ease: "none" }
          : { autoAlpha: 1, y: 0, duration: dur("reveal"), ease: ease("settle"), stagger: 0.1 },
      ),
  });
  return () => {
    for (const t of triggers) t.kill();
  };
});

/**
 * Team monograms (O1H-0 / O93-0): scale 0.9 → 1 and fade in as the grid enters, 60 ms apart.
 * Runs on a wrapper around `TeamGrid variant="about"`, whose own MO-04 reveal moves each person.
 */
registerRecipe("about-monograms", (el, { reduced }) => {
  if (reduced) return;
  const marks = [...el.querySelectorAll<HTMLElement>("[data-team='about'] li > span")];
  if (!marks.length) return;
  gsap.set(marks, { autoAlpha: 0, scale: 0.9 });
  const triggers = ScrollTrigger.batch(marks, {
    start: "top 85%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        autoAlpha: 1,
        scale: 1,
        duration: dur("reveal"),
        ease: ease("settle"),
        stagger: 0.06,
      }),
  });
  return () => {
    for (const t of triggers) t.kill();
  };
});

/**
 * Track record summary (O30-0 / OAL-0): the figures count up over 1.2 s once the block is 40 %
 * in view (MO-08): 0 → 6, $0 → $161.05m. The server text is the end state.
 */
registerRecipe("about-summary", (el, { reduced }) => {
  if (reduced) return;
  const targets = [...el.querySelectorAll<HTMLElement>("[data-count-to]")].map((node) => {
    const raw = node.dataset.countTo ?? "0";
    return {
      node,
      raw,
      to: Number(raw),
      decimals: raw.split(".")[1]?.length ?? 0,
      final: node.textContent ?? "",
    };
  });
  if (!targets.length) return;
  const state = { v: 0 };
  const rest = () => {
    for (const t of targets) t.node.textContent = t.final;
  };
  const trigger = ScrollTrigger.create({
    trigger: el,
    start: "top 60%",
    once: true,
    onEnter: () => {
      for (const t of targets) t.node.textContent = formatCount(0, t.decimals);
      gsap.to(state, {
        v: 1,
        duration: dur("tide"),
        ease: ease("settle"),
        onUpdate: () => {
          for (const t of targets) t.node.textContent = formatCount(t.to * state.v, t.decimals);
        },
        onComplete: rest,
      });
    },
  });
  return () => {
    trigger.kill();
    rest();
  };
});

/**
 * Office map (O4Q-0 / OC3-0): the map and its pin pan 12 px slower than the page (±6 px across
 * the band's pass through the viewport). The pin moves with the map, so it stays on the
 * coordinates. Runs on a wrapper around `OfficeMap variant="snippet"`.
 */
registerRecipe("about-map-pan", (el, { reduced }) => {
  if (reduced) return;
  const layers = [...el.querySelectorAll<HTMLElement>(".office-plane, .office-pin")];
  if (!layers.length) return;
  const tween = gsap.fromTo(
    layers,
    { y: -6 },
    {
      y: 6,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
});
