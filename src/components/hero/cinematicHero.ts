import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** GSAP owns scroll layers; the inner model and cards keep their ambient motion. */
export function mountCinematicHero(hero: HTMLElement) {
  const page = hero.closest(".landing-page");
  const services = page?.querySelector<HTMLElement>("#services");
  const header = page?.querySelector<HTMLElement>(".nav-inner");
  const stage = hero.querySelector<HTMLElement>(".hero-model-stage");
  if (!page || !services || !header || !stage) return () => {};

  // Native scrolling lets the original invitation cross the section boundary.
  const pinned = false;
  const compact = window.innerWidth < 641;
  const animationContext = gsap.context(() => {
    const select = gsap.utils.selector(hero);
    const headerOffset = () => header.getBoundingClientRect().bottom + 1;
    hero.classList.add("has-hero-scroll-motion");
    if (pinned) {
      hero.classList.add("is-cinematic");
      page.classList.add("has-cinematic-hero");
    }

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "church-hero",
        trigger: pinned ? hero : stage,
        start: compact ? "top 75%" : () => `top ${headerOffset()}px`,
        end: pinned
          ? () => `+=${Math.round(Math.min(window.innerHeight * 0.42, 440))}`
          : () => `bottom ${headerOffset()}px`,
        pin: pinned,
        pinSpacing: pinned,
        scrub: 0.45,
        anticipatePin: pinned ? 1 : 0,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .to(select(".hero-atmosphere"), { opacity: 1, duration: 1 }, 0)
      .to(select(".hero-model-arch"), { y: -8, opacity: 0.72, duration: 1 }, 0)
      .to(select(".hero-model-reveal"), {
        y: compact ? -12 : -24,
        x: compact ? 0 : -12,
        scale: 0.955,
        transformOrigin: "50% 80%",
        duration: 1,
      }, 0)
      // Carry the invitation toward its continuation beside the gathering times.
      .to(select(".model-service-scroll"), {
        y: compact ? -40 : -76,
        x: compact ? 0 : 12,
        duration: 1,
      }, 0)
      .to(select(".hero-bottom"), { opacity: 0, y: -12, duration: 0.4 }, 0.5);

    const card = hero.querySelector<HTMLElement>(".model-welcome-card");
    const cardLayer = hero.querySelector<HTMLElement>(".model-welcome-scroll");
    const caption = hero.querySelector<HTMLElement>(".hero-model-caption");
    const dock = services.querySelector<HTMLElement>(".service-reminder-anchor");
    // Measure layout positions, ignoring animated transforms, so refresh and
    // reverse scrolling always return to the same two endpoints.
    const position = (element: HTMLElement) => {
      let x = 0;
      let y = 0;
      for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
        x += node.offsetLeft;
        y += node.offsetTop;
      }
      return { x, y };
    };
    if (card && cardLayer && caption && dock) {
      // Preserve the card's top edge while its details collapse into a reminder.
      gsap.set(card, { top: card.offsetTop, bottom: "auto" });
      const transferStartY = () =>
        Math.round(Math.min(window.innerHeight * 0.88, position(services).y - 12));
      const transferEndY = () => {
        const centeredTop = (window.innerHeight - services.offsetHeight) / 2;
        return Math.round(
          Math.min(
            transferStartY() - 180,
            Math.max(headerOffset() + 24, centeredTop),
          ),
        );
      };
      const transfer = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          id: "church-invitation-transfer",
          trigger: services,
          start: () => `top ${transferStartY()}px`,
          end: () => `top ${transferEndY()}px`,
          scrub: 1.1,
          invalidateOnRefresh: true,
        },
      });
      transfer
        .to(cardLayer, {
          x: () => position(dock).x - position(card).x,
          y: () => position(dock).y - position(card).y,
          scale: 0.78,
          rotation: 3,
          transformOrigin: () => `${card.offsetLeft}px ${card.offsetTop}px`,
          duration: 1,
        }, 0)
        .to(card, {
          padding: "10px 16px",
          boxShadow: "0 8px 20px #162b3630",
          duration: 0.95,
        }, 0)
        .to(card.querySelector("strong"), {
          fontSize: "20px",
          marginTop: "6px",
          duration: 0.95,
        }, 0)
        .to(card.querySelectorAll(".model-welcome-description, .model-welcome-footer"), {
          height: 0,
          minHeight: 0,
          marginTop: 0,
          paddingTop: 0,
          opacity: 0,
          overflow: "hidden",
          borderTopWidth: 0,
          duration: 0.6,
        }, 0.08)
        .to(caption, {
          x: () => position(dock).x - position(caption).x,
          y: () => position(dock).y + 66 - position(caption).y,
          scale: 0.78,
          transformOrigin: "top left",
          duration: 0.94,
        }, 0.06)
        .to(caption.querySelector(".eyebrow"), { color: "#d5b779", duration: 0.4 }, 0.45)
        .to(caption.querySelector(".text-link"), { color: "#d8e0de", duration: 0.4 }, 0.45);
    }

    const copyMotion = pinned ? timeline : gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "church-hero-copy",
        trigger: hero,
        start: () => `top ${headerOffset()}px`,
        end: () => `+=${Math.round(window.innerHeight * 0.42)}`,
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });
    copyMotion
      .to(select(".hero-copy"), { y: compact ? -16 : -32, duration: 1 }, 0)
      .to(select(".hero-description, .hero-location"), {
        opacity: pinned ? 0.38 : 0.65, duration: 0.65,
      }, 0.35);

    const serviceItems = services.querySelectorAll(".service-item");
    const serviceTimes = services.querySelectorAll(".service-item strong");
    const scheduleTransition = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "church-schedule",
        trigger: services,
        start: "top 95%",
        end: "top 30%",
        scrub: 0.35,
        invalidateOnRefresh: true,
      },
    });
    scheduleTransition
      .fromTo(serviceItems, { opacity: 0.7, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.025 }, 0)
      .fromTo(serviceTimes, { scale: 0.94 },
        { scale: 1.08, duration: 0.55 }, 0)
      .to(serviceTimes, { scale: 1, duration: 0.45 }, 0.55);
  }, hero);

  return () => {
    animationContext.revert();
    hero.classList.remove("has-hero-scroll-motion", "is-cinematic");
    page.classList.remove("has-cinematic-hero");
  };
}
