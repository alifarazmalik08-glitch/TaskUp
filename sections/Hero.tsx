import { motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles, TrendingUp, Users, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

const floatingIcons = [
  { Icon: Sparkles, x: '10%', y: '20%', delay: 0, size: 24 },
  { Icon: TrendingUp, x: '85%', y: '15%', delay: 0.5, size: 28 },
  { Icon: Users, x: '75%', y: '75%', delay: 1, size: 20 },
  { Icon: Zap, x: '15%', y: '70%', delay: 1.5, size: 26 },
];

const stats = [
  { value: '50K+', label: 'Active Users' },
  { value: '2M+', label: 'Tasks Completed' },
  { value: '$500K+', label: 'Total Earnings Paid' },
];

export default function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isVisible, setIsVisible] = useState(false);

  const rotateX = useTransform(mouseY, [-300, 300], [5, -5]);
  const rotateY = useTransform(mouseX, [-300, 300], [-5, 5]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      mouseX.set(e.clientX - centerX);
      mouseY.set(e.clientY - centerY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timer);
    };
  }, [mouseX, mouseY]);

  const openSignup = () => window.dispatchEvent(new CustomEvent('open-signup'));
  const openLogin = () => window.dispatchEvent(new CustomEvent('open-login'));

  return (
    <section className="relative z-10 min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-6 overflow-hidden">
      {floatingIcons.map(({ Icon, x, y, delay, size }, i) => (
        <motion.div key={i} className="absolute pointer-events-none" style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0 }} animate={isVisible ? { opacity: 0.15, scale: 1 } : {}} transition={{ delay: delay + 0.5, duration: 0.8 }}>
          <motion.div animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
            <Icon className="text-[#B9E85C]" style={{ width: size, height: size }} />
          </motion.div>
        </motion.div>
      ))}

      <div className="max-w-5xl mx-auto text-center relative">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          className="mb-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C8F5FF]/10 border border-[#C8F5FF]/20 backdrop-blur-sm">
          <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>
            <Sparkles className="w-4 h-4 text-[#B9E85C]" />
          </motion.div>
          <span className="text-sm font-semibold uppercase tracking-[2px] text-[#C8F5FF]">Gamified Task Platform</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 50 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl sm:text-7xl lg:text-[96px] font-bold leading-[100%] mb-6" style={{ perspective: 1000 }}>
          <motion.span style={{ rotateX, rotateY }} className="block">
            Turn Tasks Into{' '}
            <span className="text-gradient inline-block relative">
              Rewards
              <motion.svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12"
                initial={{ pathLength: 0 }} animate={isVisible ? { pathLength: 1 } : {}} transition={{ duration: 1, delay: 1 }}>
                <motion.path d="M2 8C40 2 100 2 198 8" stroke="#B9E85C" strokeWidth="3" strokeLinecap="round" fill="none"
                  initial={{ pathLength: 0 }} animate={isVisible ? { pathLength: 1 } : {}} transition={{ duration: 1, delay: 1.2 }} />
              </motion.svg>
            </span>
          </motion.span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.4 }}
          className="text-lg sm:text-2xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
          Complete daily quests, earn points, and level up your productivity with TaskUp.
          Join thousands of users earning real rewards every day.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} onClick={openSignup}
            className="btn-primary flex items-center gap-2 text-lg px-10 py-5">
            Start Earning
            <motion.div animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <ArrowRight className="w-5 h-5" />
            </motion.div>
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} onClick={openLogin}
            className="btn-secondary flex items-center gap-2 text-lg px-10 py-5">
            Sign In
          </motion.button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-8 sm:gap-16">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.5 }} animate={isVisible ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 1 + i * 0.1, duration: 0.5 }} whileHover={{ scale: 1.1 }} className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-[#B9E85C] mb-1">{stat.value}</div>
              <div className="text-sm text-[#C8F5FF]/60 font-medium uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="flex flex-col items-center gap-2">
          <span className="text-xs text-[#C8F5FF]/40 uppercase tracking-widest">Scroll</span>
          <div className="w-6 h-10 rounded-full border-2 border-[#C8F5FF]/30 flex items-start justify-center p-1.5">
            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="w-1.5 h-1.5 rounded-full bg-[#B9E85C]" />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
