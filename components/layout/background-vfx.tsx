'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const SHAPES = [
  'M 0 0 L 10 0 L 10 10 L 0 10 Z', // square
  'M 5 0 L 10 10 L 0 10 Z',       // triangle
  'M 5 0 A 5 5 0 1 1 5 10 A 5 5 0 1 1 5 0', // circle
];

const Particle = ({ delay }: { delay: number }) => {
  // Use useMemo for initial random values, but since we'll only render this on the client
  // (via BackgroundFX mounted state), it won't cause hydration mismatch.
  const shape = useMemo(() => SHAPES[Math.floor(Math.random() * SHAPES.length)], []);
  const initialX = useMemo(() => Math.random() * 100, []);
  const initialY = useMemo(() => Math.random() * 100, []);
  const size = useMemo(() => Math.random() * 15 + 5, []);
  const duration = useMemo(() => Math.random() * 20 + 20, []);

  // Use state for animation targets to avoid Math.random in the animate prop during render
  const targetX = useMemo(() => Math.random() * 100 - 50, []);
  const targetY = useMemo(() => Math.random() * 100 - 50, []);

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      className="absolute pointer-events-none opacity-[0.05]"
      style={{ left: `${initialX}%`, top: `${initialY}%` }}
      animate={{
        x: [0, targetX, 0],
        y: [0, targetY, 0],
        rotate: [0, 180, 360],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'linear',
        delay,
      }}
    >
      <path d={shape} fill="currentColor" />
    </motion.svg>
  );
};

export function BackgroundFX() {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const particleCount = isMobile ? 6 : 12;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* Texture overlay - Safe to render statically as it's just CSS */}
      <div className="noise-texture absolute inset-0" />
      
      {/* Particles layer - Only render on client to avoid hydration mismatch from Math.random */}
      {mounted && (
        <div className="absolute inset-0 text-indigo-400">
          {[...Array(particleCount)].map((_, i) => (
            <Particle key={i} delay={i * -2} />
          ))}
        </div>
      )}
      
      {/* Additional blobs for depth - Also safer to render after mount or keep static/CSS based */}
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.4, 0.3]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[120px]"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/10 blur-[120px]"
      />
    </div>
  );
}
