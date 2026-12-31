import { useEffect, useRef } from 'react';
import { FLOATING_CANVAS_TAGS } from '../data/portfolioData';

interface FloatingTagState {
  label: string;
  xRatio: number;
  yRatio: number;
  phase: number;
  speed: number;
  offsetX: number;
  offsetY: number;
}

function createTagLayout(): FloatingTagState[] {
  return FLOATING_CANVAS_TAGS.map((label, idx) => ({
    label,
    // Keep floating pills subtly tucked into the right sky margin away from left/center copy
    xRatio: [0.76, 0.91, 0.84, 0.72, 0.88, 0.93, 0.79, 0.87][idx % 8],
    yRatio: [0.14, 0.36, 0.58, 0.24, 0.46, 0.2, 0.72, 0.82][idx % 8],
    phase: idx * 1.15,
    speed: 0.35 + (idx % 3) * 0.12,
    offsetX: 0,
    offsetY: 0,
  }));
}

export function StarryAsciiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    const matchMediaSafe = (q: string) =>
      typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false;

    const reducedMotion = matchMediaSafe('(prefers-reduced-motion: reduce)');
    const finePointer = matchMediaSafe('(pointer: fine)');
    const interactivePointer = finePointer && !reducedMotion;

    const tags = createTagLayout();
    const pointer = {
      active: false,
      targetX: -999,
      targetY: -999,
      x: -999,
      y: -999,
      energy: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactivePointer || e.pointerType === 'touch') return;
      pointer.active = true;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    if (interactivePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
    }

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    const cellW = 12;
    const cellH = 18;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cellW);
      rows = Math.ceil(height / cellH);
    };

    resize();
    window.addEventListener('resize', resize);

    const stars = [
      { x: 0.05, y: 0.15, r: 0.032 },
      { x: 0.32, y: 0.09, r: 0.025 },
      { x: 0.54, y: 0.16, r: 0.03 },
      { x: 0.7, y: 0.11, r: 0.028 },
      { x: 0.45, y: 0.32, r: 0.026 },
      { x: 0.62, y: 0.25, r: 0.022 },
      { x: 0.88, y: 0.19, r: 0.068, moon: true },
    ];

    const vortices = [
      { x: 0.6, y: 0.34, radius: 0.2, spin: 1 },
      { x: 0.74, y: 0.51, radius: 0.16, spin: -1 },
    ];

    const drawFrame = (t: number) => {
      if (!ctx) return;

      if (interactivePointer) {
        if (pointer.active) {
          if (pointer.x < -500) {
            pointer.x = pointer.targetX;
            pointer.y = pointer.targetY;
          } else {
            pointer.x += (pointer.targetX - pointer.x) * 0.18;
            pointer.y += (pointer.targetY - pointer.y) * 0.18;
          }
          pointer.energy = Math.min(1, pointer.energy + 0.09);
        } else {
          pointer.energy = Math.max(0, pointer.energy - 0.06);
        }
      }

      ctx.fillStyle = '#08090a';
      ctx.fillRect(0, 0, width, height);

      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';

      const pointerRadius = 118;

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows);
        const py = r * cellH;

        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols);
          const px = c * cellW;

          const cypressCenter = 0.945 - Math.sin(ny * 10 + 0.6) * 0.012;
          const cypressHalfW = Math.max(0, (ny - 0.34) * 0.075) * (1 + 0.25 * Math.sin(ny * 26));
          if (ny > 0.36 && Math.abs(nx - cypressCenter) < cypressHalfW) {
            const flick = (r * 7 + c * 13) % 5;
            ctx.fillStyle = flick === 0 ? '#2b3e24' : flick === 1 ? '#1e281d' : '#161b16';
            ctx.fillText(flick % 2 === 0 ? '|' : '/', px, py);
            continue;
          }

          if (ny > 0.86) {
            const blockIdx = Math.floor(c / 7);
            const localX = c % 7;
            const localRow = rows - r;
            const hasHouse = (blockIdx * 17 + 3) % 3 !== 0;

            if (hasHouse && localRow <= 4) {
              if (localRow === 4 && (localX === 2 || localX === 3)) {
                ctx.fillStyle = '#4e4838';
                ctx.fillText(localX === 2 ? '/' : '\\', px, py);
                continue;
              }
              if (localRow <= 3 && localX >= 1 && localX <= 4) {
                const isWindow =
                  localRow === 2 &&
                  (localX === 2 || localX === 3) &&
                  (blockIdx + Math.floor(t * 0.35)) % 4 !== 0;
                if (isWindow) {
                  ctx.fillStyle = '#e7b54a';
                  ctx.fillText('#', px, py);
                } else {
                  ctx.fillStyle = '#25262a';
                  ctx.fillText(localX === 1 || localX === 4 ? '|' : '=', px, py);
                }
                continue;
              }
            }
          }

          let drawnStar = false;
          for (const s of stars) {
            const dx = (nx - s.x) * (width / Math.max(1, height));
            const dy = ny - s.y;
            const dist = Math.hypot(dx, dy);

            if (s.moon && dist < s.r) {
              const cutDx = (nx - (s.x - 0.022)) * (width / Math.max(1, height));
              const cutDist = Math.hypot(cutDx, dy - 0.004);
              if (cutDist > s.r * 0.72) {
                const bright = 0.82 + 0.18 * Math.sin(t * 1.4 + c * 0.3);
                ctx.fillStyle = `rgba(246, 211, 108, ${bright.toFixed(2)})`;
                ctx.fillText(dist < s.r * 0.76 ? '#' : '*', px, py);
                drawnStar = true;
                break;
              }
            } else if (!s.moon && dist < s.r) {
              const halo = 1 - dist / s.r;
              const twinkle = 0.7 + 0.3 * Math.sin(t * 1.8 + s.x * 20);
              const alpha = Math.min(1, halo * twinkle);
              ctx.fillStyle =
                halo > 0.55
                  ? `rgba(247, 212, 109, ${alpha.toFixed(2)})`
                  : `rgba(176, 152, 92, ${(alpha * 0.65).toFixed(2)})`;
              ctx.fillText(halo > 0.65 ? '@' : halo > 0.35 ? '+' : '.', px, py);
              drawnStar = true;
              break;
            }
          }
          if (drawnStar) continue;

          let vx = Math.cos(ny * 10 + t * 0.4) * 0.7 + 0.6;
          let vy = Math.sin(nx * 9 - t * 0.35) * 0.45;
          let swirlEnergy = 0;
          let pointerGlow = 0;

          for (const v of vortices) {
            const dx = nx - v.x;
            const dy = (ny - v.y) * (height / Math.max(1, width));
            const dist = Math.hypot(dx, dy);
            if (dist < v.radius) {
              const falloff = 1 - dist / v.radius;
              const band = Math.sin(dist * 75 - t * 1.6 * v.spin);
              vx += (-dy / (dist + 0.01)) * falloff * 2.1 * v.spin;
              vy += (dx / (dist + 0.01)) * falloff * 2.1 * v.spin;
              swirlEnergy = Math.max(swirlEnergy, falloff * (0.55 + 0.45 * band));
            }
          }

          if (pointer.energy > 0.02) {
            const pdx = px - pointer.x;
            const pdy = py - pointer.y;
            const pDist = Math.hypot(pdx, pdy);
            if (pDist < pointerRadius) {
              const falloff = (1 - pDist / pointerRadius) * pointer.energy;
              vx += (-pdy / (pDist + 8)) * falloff * 3.1;
              vy += (pdx / (pDist + 8)) * falloff * 3.1;
              pointerGlow = falloff;
            }
          }

          const angle = Math.atan2(vy, vx);
          const normAngle = ((angle % Math.PI) + Math.PI) % Math.PI;
          let ch = '-';
          if (normAngle < 0.32 || normAngle > 2.82) ch = (c + r) % 3 === 0 ? '=' : '-';
          else if (normAngle < 1.15) ch = '/';
          else if (normAngle < 2.0) ch = '|';
          else ch = '\\';

          if (pointerGlow > 0.14) {
            const warmOrange = pointerGlow > 0.52;
            ctx.fillStyle = warmOrange
              ? `rgba(255, 118, 66, ${(0.28 + pointerGlow * 0.52).toFixed(2)})`
              : `rgba(240, 198, 122, ${(0.2 + pointerGlow * 0.42).toFixed(2)})`;
            ctx.fillText(pointerGlow > 0.72 ? '*' : ch, px, py);
          } else if (swirlEnergy > 0.38) {
            const goldMix = swirlEnergy > 0.62;
            ctx.fillStyle = goldMix
              ? `rgba(218, 198, 118, ${(0.28 + swirlEnergy * 0.45).toFixed(2)})`
              : `rgba(116, 138, 178, ${(0.22 + swirlEnergy * 0.4).toFixed(2)})`;
            ctx.fillText(ch, px, py);
          } else if ((c + r * 2) % 2 === 0) {
            const wave = 0.5 + 0.5 * Math.sin(nx * 14 + ny * 10 - t * 0.6);
            const alpha = ny > 0.72 ? 0.14 : 0.11 + wave * 0.14;
            ctx.fillStyle = `rgba(118, 130, 152, ${alpha.toFixed(2)})`;
            ctx.fillText(ny > 0.74 ? '~' : ch, px, py);
          }
        }
      }

      // Subtle floating technology tags positioned along the right sky margin
      if (width >= 1024) {
        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        for (const tag of tags) {
          const baseTx = tag.xRatio * width + Math.sin(t * tag.speed + tag.phase) * 12;
          const baseTy = tag.yRatio * height + Math.cos(t * tag.speed * 0.8 + tag.phase) * 8;

          let targetOx = 0;
          let targetOy = 0;
          let nearFactor = 0;

          if (pointer.energy > 0.02) {
            const dx = baseTx - pointer.x;
            const dy = baseTy - pointer.y;
            const dist = Math.hypot(dx, dy);
            const repelRadius = 150;
            if (dist < repelRadius && dist > 1) {
              nearFactor = (1 - dist / repelRadius) * pointer.energy;
              targetOx = (dx / dist) * nearFactor * 26;
              targetOy = (dy / dist) * nearFactor * 20;
            }
          }

          tag.offsetX += (targetOx - tag.offsetX) * 0.14;
          tag.offsetY += (targetOy - tag.offsetY) * 0.14;

          const tx = baseTx + tag.offsetX;
          const ty = baseTy + tag.offsetY;
          const metrics = ctx.measureText(tag.label);
          const padX = 9;
          const boxW = metrics.width + padX * 2;
          const boxH = 22;

          ctx.fillStyle = 'rgba(12, 14, 18, 0.56)';
          ctx.strokeStyle =
            nearFactor > 0.15
              ? `rgba(255, 90, 46, ${(0.22 + nearFactor * 0.4).toFixed(2)})`
              : 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH, 6);
          } else {
            ctx.rect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);
          }
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle =
            nearFactor > 0.15
              ? 'rgba(236, 232, 223, 0.8)'
              : 'rgba(218, 222, 230, 0.44)';
          ctx.fillText(tag.label, tx - metrics.width / 2, ty - 5);
        }
      }
    };

    let rafId = 0;
    let lastRender = 0;

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastRender >= 55) {
        lastRender = now;
        drawFrame(now * 0.001);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!reducedMotion && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    drawFrame(0);
    startLoop();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (interactivePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="ns-fx" aria-hidden="true" />;
}
