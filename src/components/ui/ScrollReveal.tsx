import { useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  effect?: "zoom" | "morph" | "reveal";
  stagger?: boolean;
}

const softEase = [0.22, 1, 0.36, 1] as const;

export const scrollItemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: softEase },
  },
};

/** Reveal a block once; reserve continuous scroll motion for the hero. */
export const ScrollReveal = ({
  children,
  className = "",
  delay = 0,
  effect = "reveal",
  stagger = false,
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [keyboardRevealed, setKeyboardRevealed] = useState(false);
  const inView = useInView(ref, { once: true, amount: "some", margin: "0px 0px -24px 0px" });
  const immediate = reducedMotion || keyboardRevealed;
  const revealed = immediate || inView;
  const variants: Variants = {
    hidden: stagger ? {} : {
      opacity: 0,
      y: effect === "morph" ? 0 : 28,
      scale: effect === "reveal" ? 1 : 0.985,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: stagger
        ? { staggerChildren: immediate ? 0 : 0.045, delayChildren: immediate ? 0 : delay }
        : { duration: immediate ? 0 : 0.65, delay: immediate ? 0 : delay, ease: softEase },
    },
  };

  return (
    <motion.div
      ref={ref}
      className={"scroll-reveal " + className}
      data-scroll-effect={stagger ? "stagger" : effect}
      variants={variants}
      initial={reducedMotion ? false : "hidden"}
      animate={revealed ? "visible" : "hidden"}
      onFocusCapture={() => setKeyboardRevealed(true)}
    >
      {children}
    </motion.div>
  );
};
