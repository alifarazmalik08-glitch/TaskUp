import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ClipboardList, Flame, Gift, ArrowRight, MousePointer } from 'lucide-react';

/* ─── Card 1: Mint Arc Geometry ─── */
function MintArcGeometry() {
  const [activePhase, setActivePhase] = useState<'idle' | 'transition' | 'active'>('idle');

  const togglePhase = () => {
    setActivePhase((prev) => {
      if (prev === 'idle') return 'transition';
      if (prev === 'transition') return 'active';
      if (prev === 'active') return 'transition';
      return 'idle';
    });
  };

  const isActive = activePhase === 'active';

  return (
    <div
      onClick={togglePhase}
      className="relative w-full h-full bg-[#14313C] overflow-hidden rounded-[40px] flex items-center justify-center cursor-pointer group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#B9E85C]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full p-8"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <motion.path
          d="M 20 30 Q 35 30 35 50 Q 35 70 50 70"
          fill="none"
          stroke="#B9E85C"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isActive ? { pathLength: 1, opacity: 1 } : { pathLength: 0.5, opacity: 0.5 }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        />
        <motion.path
          d="M 80 70 Q 65 70 65 50 Q 65 30 50 30"
          fill="none"
          stroke="#B9E85C"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isActive ? { pathLength: 1, opacity: 1 } : { pathLength: 0.5, opacity: 0.5 }}
          transition={{ duration: 2, ease: 'easeInOut', delay: 0.5 }}
        />
        {/* Animated dots at endpoints */}
        <motion.circle
          cx="20"
          cy="30"
          r="3"
          fill="#B9E85C"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.circle
          cx="80"
          cy="70"
          r="3"
          fill="#B9E85C"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        />
      </svg>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#B9E85C]/60 text-xs font-semibold uppercase tracking-wider">
        <MousePointer className="w-3 h-3" />
        Click to interact
      </div>
    </div>
  );
}

/* ─── Card 2: Evolving Ribbon System ─── */
function EvolvingRibbonSystem() {
  const [dragMode, setDragMode] = useState(false);

  return (
    <div
      onMouseDown={() => setDragMode(!dragMode)}
      className="relative w-full h-full bg-[#14313C] overflow-hidden rounded-[40px] flex items-center justify-center cursor-pointer group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#B9E85C]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <svg
        viewBox="0 0 200 100"
        className="w-full h-full p-8"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.path
          d="M 20 50 C 20 20, 60 20, 100 50 S 180 80, 180 50"
          fill="none"
          stroke="#B9E85C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: 1,
            opacity: 1,
            strokeDashoffset: dragMode ? -100 : 0,
          }}
          transition={{ duration: 3, ease: 'easeInOut' }}
        />
        <motion.path
          d="M 180 50 C 180 80, 140 80, 100 50 S 20 20, 20 50"
          fill="none"
          stroke="#B9E85C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: 1,
            opacity: 1,
            strokeDashoffset: dragMode ? 50 : 0,
          }}
          transition={{ duration: 3, ease: 'easeInOut', delay: 0.5 }}
        />
      </svg>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#B9E85C]/60 text-xs font-semibold uppercase tracking-wider">
        <MousePointer className="w-3 h-3" />
        Click to morph
      </div>
    </div>
  );
}

/* ─── Card 3: Cascading Bonus Orbs ─── */
function CascadingBonusOrbs() {
  const [orbs, setOrbs] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const idCounter = useRef(0);

  const COLORS = ['#FF6B4E', '#B9E85C', '#C8F5FF', '#FFFFFF'];

  const spawnOrb = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    setOrbs((prev) => [...prev, { id: idCounter.current++, x, y, color }]);
  };

  return (
    <div
      onClick={spawnOrb}
      className="relative w-full h-full bg-[#14313C] overflow-hidden rounded-[40px] cursor-pointer group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B4E]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute w-8 h-8 rounded-full"
          style={{
            left: orb.x - 16,
            top: orb.y - 16,
            backgroundColor: orb.color,
            boxShadow: `0 0 20px ${orb.color}40`,
          }}
          initial={{ scale: 0, y: 0 }}
          animate={{
            scale: [0, 1.2, 1],
            y: [0, 200, 180, 200],
            x: [0, (Math.random() - 0.5) * 100],
          }}
          transition={{ duration: 2, ease: 'easeOut' }}
        />
      ))}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#C8F5FF]/60 text-xs font-semibold uppercase tracking-wider">
        <MousePointer className="w-3 h-3" />
        Click anywhere
      </div>
    </div>
  );
}

/* ─── Main Ecosystem Section ─── */
const cards = [
  {
    title: 'Capture Tasks',
    description: 'Drop any task into your inbox. Our system prioritizes and gamifies your to-do list.',
    icon: ClipboardList,
    iconBg: 'bg-[#B9E85C]/20',
    iconColor: '#B9E85C',
    Effect: MintArcGeometry,
  },
  {
    title: 'Build Momentum',
    description: 'Watch your daily streak grow. Unlock multipliers as you maintain consecutive days.',
    icon: Flame,
    iconBg: 'bg-[#FF6B4E]/20',
    iconColor: '#FF6B4E',
    Effect: EvolvingRibbonSystem,
  },
  {
    title: 'Reap Rewards',
    description: 'Cash out your points for real-world perks or premium app customizations.',
    icon: Gift,
    iconBg: 'bg-[#C8F5FF]/20',
    iconColor: '#C8F5FF',
    Effect: CascadingBonusOrbs,
  },
];

export default function EcosystemCards() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section id="features" ref={sectionRef} className="relative z-10 py-24 px-6">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto text-center mb-16"
      >
        <span className="inline-block px-4 py-2 rounded-full bg-[#B9E85C]/10 text-[#B9E85C] text-sm font-semibold uppercase tracking-wider mb-4">
          How It Works
        </span>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
          The <span className="text-gradient">Ecosystem</span>
        </h2>
        <p className="text-lg text-white/50 max-w-xl mx-auto">
          Three simple steps to transform your daily tasks into real earnings
        </p>
      </motion.div>

      {/* Cards */}
      <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
        {cards.map((card, i) => {
          const Icon = card.icon;
          const EffectComponent = card.Effect;

          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 80 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: i * 0.2 }}
              className="card-mint overflow-hidden"
            >
              <div
                className={`flex flex-col ${
                  i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                } min-h-[500px] lg:min-h-[600px]`}
              >
                {/* Text Side */}
                <div className="flex-1 bg-[#C8F5FF] p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`w-14 h-14 ${card.iconBg} rounded-2xl flex items-center justify-center mb-6`}
                  >
                    <Icon className="w-7 h-7" style={{ color: card.iconColor }} />
                  </motion.div>

                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-bold text-[#14313C]/40 uppercase tracking-wider">
                      Step {i + 1}
                    </span>
                    <div className="h-px flex-1 bg-[#14313C]/10" />
                  </div>

                  <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14313C] mb-4 leading-tight">
                    {card.title}
                  </h3>

                  <p className="text-lg text-[#14313C]/70 mb-8 leading-relaxed max-w-md">
                    {card.description}
                  </p>

                  <motion.button
                    whileHover={{ scale: 1.05, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-2 text-[#14313C] font-bold group/btn"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
                  </motion.button>
                </div>

                {/* Effect Side */}
                <div className="flex-1 min-h-[300px] lg:min-h-0">
                  <EffectComponent />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
