import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion';
import { useEffect } from 'react';

export default function TrailingOrb() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { damping: 50, stiffness: 200, mass: 1 });
  const springY = useSpring(y, { damping: 50, stiffness: 200, mass: 1 });

  const background = useMotionTemplate`radial-gradient(circle at 50% 50%, #C8F5FF 0%, #14313C 35%, #14313C 100%)`;
  const width = useTransform(springX, (val) => val * 0.5 + 600);
  const height = useTransform(springY, (val) => val * 0.5 + 600);
  const top = useTransform(springY, (val) => val - (val * 0.5 + 600) / 2);
  const left = useTransform(springX, (val) => val - (val * 0.5 + 600) / 2);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      x.set(e.clientX - innerWidth / 2);
      y.set(e.clientY - innerHeight / 2);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [x, y]);

  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-[1] flex items-center justify-center"
      style={{ background }}
    >
      <motion.div
        className="absolute rounded-full blur-[128px] opacity-80"
        style={{
          width,
          height,
          top,
          left,
          backgroundColor: '#14313C',
        }}
      />
    </motion.div>
  );
}
