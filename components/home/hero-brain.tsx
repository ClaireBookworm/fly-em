/* Canvas 3D projection uses requestAnimationFrame for gentle auto-orbit and pointer drag. */
/* oxlint-disable react/react-compiler, jsx-a11y/prefer-tag-over-role */
'use client';
import { useEffect, useRef, useState } from 'react';
import type { Atlas, CircuitKey } from '@/lib/simulation';

const circuitMeta: {
  key: CircuitKey;
  label: string;
  color: string;
  detail: string;
}[] = [
  {
    key: 'heading',
    label: 'Internal compass',
    color: '#c5e88e',
    detail: '130 cells · E-PG, P-EN1/2, Δ7',
  },
  {
    key: 'escape',
    label: 'Looming escape',
    color: '#f0b17a',
    detail: '82 cells · LC4, LPLC2 → Giant Fiber',
  },
  {
    key: 'motion',
    label: 'Visual motion',
    color: '#7ed5d1',
    detail: '84 cells · Medulla → T4a / T5a',
  },
];

export function HeroBrain({ atlas }: { atlas: Atlas | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<CircuitKey>('heading');
  const [dragging, setDragging] = useState(false);
  const camera = useRef({ yaw: 0.22, pitch: -0.14 });
  const dragRef = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  const meta =
    circuitMeta.find((c) => c.key === active) ?? circuitMeta[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragRef.current) {
        camera.current.yaw += dt * 0.16;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 560;
      const h = canvas.clientHeight || 430;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!atlas) {
        // Subtle anatomical ring guide before atlas JSON arrives
        ctx.strokeStyle = 'rgba(197, 232, 142, 0.15)';
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 175, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(197, 232, 142, 0.7)';
        ctx.font = '13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Loading 13,965 reconstructed MaleCNS somas…', w / 2, h / 2);
        raf = requestAnimationFrame(draw);
        return;
      }

      const cx = 390;
      const cy = 280;
      const cz = 280;
      const scale = Math.min(w / 830, h / 420) * 1.08;
      const cyaw = Math.cos(camera.current.yaw);
      const syaw = Math.sin(camera.current.yaw);
      const cp = Math.cos(camera.current.pitch);
      const sp = Math.sin(camera.current.pitch);

      const proj = (px: number, py: number, pz: number) => {
        const x = px - cx;
        let y = py - cy;
        let z = pz - cz;
        const xx = x * cyaw + y * syaw;
        y = y * cyaw - x * syaw;
        z = z * cp + y * sp;
        return [w * 0.5 + xx * scale, h * 0.5 + z * scale];
      };

      // Background brain somas (skip nerve cord tail below z > 540 for clean brain framing)
      ctx.fillStyle = 'rgba(176, 204, 186, 0.24)';
      for (let i = 0; i < atlas.points.length; i++) {
        const pt = atlas.points[i];
        if (pt[2] > 540) continue;
        const [sx, sy] = proj(pt[0], pt[1], pt[2]);
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
        ctx.fillRect(sx, sy, 1.3, 1.3);
      }

      // Faint background exemplar arbors
      ctx.strokeStyle = 'rgba(164, 198, 178, 0.14)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (const id of atlas.backgroundIds) {
        const skel = atlas.skeletons[id];
        if (!skel) continue;
        for (let i = 0; i < skel.length; i++) {
          const seg = skel[i];
          const [ax, ay] = proj(seg[0], seg[1], seg[2]);
          const [bx, by] = proj(seg[3], seg[4], seg[5]);
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
      ctx.stroke();

      // Active circuit skeletons
      const circuit = atlas.circuits[active];
      ctx.strokeStyle = meta.color;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (const id of circuit.skeletonIds) {
        const skel = atlas.skeletons[id];
        if (!skel) continue;
        for (let i = 0; i < skel.length; i++) {
          const seg = skel[i];
          const [ax, ay] = proj(seg[0], seg[1], seg[2]);
          const [bx, by] = proj(seg[3], seg[4], seg[5]);
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
      ctx.stroke();

      // Active circuit somas with gentle living shimmer
      for (let i = 0; i < circuit.nodes.length; i++) {
        const n = circuit.nodes[i];
        if (!n.position) continue;
        const [sx, sy] = proj(n.position[0], n.position[1], n.position[2]);
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.0024 + i * 0.7);
        ctx.fillStyle = meta.color;
        ctx.globalAlpha = 0.58 + pulse * 0.42;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + pulse * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [atlas, active, meta.color]);

  return (
    <div className="hero-canvas-wrap">
      <div className="hero-canvas-bar">
        <span>MaleCNS v1.0 · drag to rotate</span>
        <div className="hero-circuit-pills" aria-label="Highlight fly circuit">
          {circuitMeta.map((c) => (
            <button
              key={c.key}
              type="button"
              className={active === c.key ? 'is-active' : undefined}
              style={{ '--pill-color': c.color } as React.CSSProperties}
              onClick={() => setActive(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="hero-brain-canvas"
        role="img"
        aria-label={`Interactive 3D Drosophila brain highlighting the ${meta.label} circuit`}
        onPointerDown={(e) => {
          setDragging(true);
          dragRef.current = {
            x: e.clientX,
            y: e.clientY,
            yaw: camera.current.yaw,
            pitch: camera.current.pitch,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          camera.current.yaw =
            dragRef.current.yaw + (e.clientX - dragRef.current.x) * 0.008;
          camera.current.pitch = Math.max(
            -1.1,
            Math.min(
              1.1,
              dragRef.current.pitch + (e.clientY - dragRef.current.y) * 0.008,
            ),
          );
        }}
        onPointerUp={() => {
          dragRef.current = null;
          setDragging(false);
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragging(false);
        }}
      />
      <div className="hero-canvas-foot">
        <span>
          Highlighted: <strong style={{ color: meta.color }}>{meta.label}</strong>{' '}
          ({meta.detail})
        </span>
        <span>{dragging ? 'Orbiting…' : 'Actual EM reconstructions'}</span>
      </div>
    </div>
  );
}
