import { useEffect, useRef, useState } from 'react';

/**
 * SunlightCursor
 * Creates an atmospheric, volumetric sunlight effect that illuminates the mouse pointer:
 *  - A warm golden-white solar glow directly following the pointer with silky spring lag
 *  - A soft directional volumetric sunbeam cast from the upper-left sun source toward the cursor
 *  - Updates global CSS variables (--sun-x, --sun-y) so cards can catch subtle rim highlights
 */
export default function SunlightCursor() {
  const [visible, setVisible] = useState(false);
  const targetRef = useRef({ x: -500, y: -500 });
  const currentRef = useRef({ x: -500, y: -500 });
  const glowRef = useRef(null);
  const coreRef = useRef(null);
  const rayRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let rafId;

    const handleMove = (e) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      if (!visible) setVisible(true);
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const animate = () => {
      const ease = 0.14;
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * ease;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * ease;

      const x = currentRef.current.x;
      const y = currentRef.current.y;

      // Update CSS custom properties for reactive card highlights
      document.documentElement.style.setProperty('--sun-x', `${x}px`);
      document.documentElement.style.setProperty('--sun-y', `${y}px`);

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${x - 320}px, ${y - 320}px, 0)`;
      }
      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${x - 90}px, ${y - 90}px, 0)`;
      }
      if (rayRef.current) {
        // Calculate angle and length from upper-left sun origin (-80, -80) to pointer
        const originX = window.innerWidth * 0.12;
        const originY = -60;
        const dx = x - originX;
        const dy = y - originY;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const dist = Math.hypot(dx, dy);
        rayRef.current.style.transform = `translate3d(${originX}px, ${originY}px, 0) rotate(${angle}deg)`;
        rayRef.current.style.width = `${Math.max(dist + 180, 260)}px`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [visible]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 overflow-hidden transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Volumetric directional sunbeam from upper-left source toward mouse pointer */}
      <div
        ref={rayRef}
        className="absolute left-0 top-0 h-[140px] origin-left -translate-y-1/2 will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,244,214,0.10) 0%, rgba(253,224,71,0.06) 45%, rgba(255,248,225,0.02) 85%, transparent 100%)',
          filter: 'blur(34px)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Wide atmospheric golden sunlight bloom */}
      <div
        ref={glowRef}
        className="absolute left-0 top-0 h-[640px] w-[640px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(255,237,185,0.16) 0%, rgba(250,204,21,0.08) 26%, rgba(245,158,11,0.03) 50%, transparent 72%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Crisp warm solar hotspot right around the pointer */}
      <div
        ref={coreRef}
        className="absolute left-0 top-0 h-[180px] w-[180px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(255,251,235,0.22) 0%, rgba(253,224,71,0.10) 38%, transparent 72%)',
          filter: 'blur(6px)',
          mixBlendMode: 'screen',
        }}
      />
    </div>
  );
}
