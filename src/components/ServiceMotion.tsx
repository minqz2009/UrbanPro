import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export function ServiceHeroPhoto({ src, position = 'center' }: { src: string; position?: string }) {
  const target = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  return (
    <div className="service-hero-photo" ref={target} aria-hidden="true">
      <motion.div className="service-hero-parallax" style={reduceMotion ? undefined : { y }}>
        <img src={src} alt="" fetchPriority="high" style={{ objectPosition: position }} />
      </motion.div>
    </div>
  );
}

export function quoteReveal(enabled: boolean, delay = 0) {
  return {
    initial: enabled ? { opacity: 0, y: 28 } : false as const,
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -48px 0px' as const },
    transition: { duration: 1.9, delay, ease: [0.25, 0.65, 0.35, 1] as const },
  };
}
