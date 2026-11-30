import { useLayoutEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const MAX_ZOOM = 0.12;
const VELOCITY_RANGE = 2400;

export default function GenieScroll({ children }) {
  const reduced = useReducedMotion();
  const outerRef = useRef(null);
  const offset = useMotionValue(0);

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, {
    stiffness: 280,
    damping: 42,
    mass: 0.6,
  });

  const scale = useTransform(smoothVelocity, (value) => {
    if (reduced || Math.abs(value) < 6) return 1;
    const pressure = Math.min(Math.abs(value) / VELOCITY_RANGE, 1);
    return 1 - pressure * MAX_ZOOM;
  });

  const y = useTransform([scale, scrollY, offset], ([currentScale, currentScroll, currentOffset]) => {
    if (currentScale === 1) return 0;
    return (1 - currentScale) * (currentScroll - currentOffset);
  });

  useLayoutEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    function measure() {
      const rect = outer.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      offset.set(top + rect.height / 2 - window.innerHeight / 2);
    }

    measure();
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(measure);
    observer.observe(outer);

    return () => {
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, [offset]);

  return (
    <div className="genie-scroll__outer" ref={outerRef}>
      <motion.div
        className="genie-scroll"
        style={reduced ? undefined : { scale, y }}
      >
        {children}
      </motion.div>
    </div>
  );
}
