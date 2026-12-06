import { useEffect, useRef } from 'react';

export default function SunlightCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    let width;
    let height;
    let x = window.innerWidth * 0.6;
    let y = window.innerHeight * 0.4;
    let targetX = x;
    let targetY = y;
    let animationFrame;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const beams = [[-170, 26], [-70, 40], [20, 22], [100, 46], [190, 28]];

    const draw = (time) => {
      x += (targetX - x) * 0.1;
      y += (targetY - y) * 0.1;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';

      const sourceX = width * 1.05;
      const sourceY = -height * 0.25;
      const angle = Math.atan2(y - sourceY, x - sourceX);
      const perpendicularX = -Math.sin(angle);
      const perpendicularY = Math.cos(angle);
      const flicker = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(time / 700);

      beams.forEach(([offset, beamWidth]) => {
        const beamX = x + perpendicularX * offset;
        const beamY = y + perpendicularY * offset;
        const gradient = context.createLinearGradient(sourceX, sourceY, beamX, beamY);
        gradient.addColorStop(0, 'rgba(255,200,110,0)');
        gradient.addColorStop(0.55, `rgba(255,190,100,${0.05 * flicker})`);
        gradient.addColorStop(1, `rgba(255,214,150,${0.16 * flicker})`);

        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(sourceX, sourceY);
        context.lineTo(
          beamX + perpendicularX * beamWidth,
          beamY + perpendicularY * beamWidth,
        );
        context.lineTo(
          beamX - perpendicularX * beamWidth,
          beamY - perpendicularY * beamWidth,
        );
        context.closePath();
        context.fill();
      });

      const glow = context.createRadialGradient(x, y, 0, x, y, 280);
      glow.addColorStop(0, `rgba(255,205,120,${0.34 * flicker})`);
      glow.addColorStop(0.4, 'rgba(255,160,70,.1)');
      glow.addColorStop(1, 'rgba(255,140,60,0)');
      context.fillStyle = glow;
      context.fillRect(x - 280, y - 280, 560, 560);

      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    animationFrame = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
