import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { User } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioConfig';

export default function IdentityFrame() {
  const [imgError, setImgError] = useState(false);
  const reducedMotion = useReducedMotion();
  const targetRotateX = useMotionValue(0);
  const targetRotateY = useMotionValue(0);
  const targetGlowX = useMotionValue(0);
  const targetGlowY = useMotionValue(0);
  const rotateX = useSpring(targetRotateX, { stiffness: 150, damping: 22 });
  const rotateY = useSpring(targetRotateY, { stiffness: 150, damping: 22 });
  const glowX = useSpring(targetGlowX, { stiffness: 110, damping: 24 });
  const glowY = useSpring(targetGlowY, { stiffness: 110, damping: 24 });

  const handlePointerMove = (event) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    targetRotateX.set(y * -3);
    targetRotateY.set(x * 3);
    targetGlowX.set(x * 24);
    targetGlowY.set(y * 24);
  };

  const resetPointer = () => {
    targetRotateX.set(0);
    targetRotateY.set(0);
    targetGlowX.set(0);
    targetGlowY.set(0);
  };

  return (
    <figure className="portrait-stage">
      <motion.div
        className="portrait-frame"
        style={{ rotateX, rotateY }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
      >
        <motion.div
          aria-hidden="true"
          className="portrait-aura"
          style={{ x: glowX, y: glowY }}
        />
        <div className="portrait-photo-frame">
          {!imgError ? (
            <motion.img
              src={portfolioConfig.profile.imagePath}
              alt={`${portfolioConfig.profile.name}, Full-Stack Developer`}
              onError={() => setImgError(true)}
              loading="eager"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="portrait-image"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <User className="mb-3 h-10 w-10 text-[var(--forest)]" />
              <p className="text-xs leading-5 text-[var(--muted)]">Portrait unavailable</p>
            </div>
          )}
        </div>
      </motion.div>
    </figure>
  );
}
