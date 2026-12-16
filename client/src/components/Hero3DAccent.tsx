import { useEffect, useRef } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

const PHI = (1 + Math.sqrt(5)) / 2;

const ICOSA_VERTICES: Point3D[] = [
  { x: -1, y: PHI, z: 0 },
  { x: 1, y: PHI, z: 0 },
  { x: -1, y: -PHI, z: 0 },
  { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI },
  { x: 0, y: 1, z: PHI },
  { x: 0, y: -1, z: -PHI },
  { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 },
  { x: PHI, y: 0, z: 1 },
  { x: -PHI, y: 0, z: -1 },
  { x: -PHI, y: 0, z: 1 },
].map((v) => {
  const len = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / len, y: v.y / len, z: v.z / len };
});

const ICOSA_EDGES: Array<[number, number]> = [
  [0, 1], [0, 5], [0, 7], [0, 10], [0, 11],
  [1, 5], [1, 7], [1, 8], [1, 9],
  [2, 3], [2, 4], [2, 6], [2, 10], [2, 11],
  [3, 4], [3, 6], [3, 8], [3, 9],
  [4, 5], [4, 9], [4, 11],
  [5, 9], [5, 11],
  [6, 7], [6, 8], [6, 10],
  [7, 8], [7, 10],
  [8, 9],
  [10, 11],
];

function rotatePoint(p: Point3D, ax: number, ay: number): Point3D {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

interface Hero3DAccentProps {
  pointerX: number;
  pointerY: number;
}

export default function Hero3DAccent({ pointerX, pointerY }: Hero3DAccentProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: pointerX, y: pointerY });

  useEffect(() => {
    pointerRef.current = { x: pointerX, y: pointerY };
  }, [pointerX, pointerY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let angleX = 0.35;
    let angleY = 0.5;
    let smoothTiltX = 0;
    let smoothTiltY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      if (!prefersReduced) {
        angleY += 0.0042;
        angleX += 0.0021;
      }

      smoothTiltX += (pointerRef.current.y * 0.35 - smoothTiltX) * 0.06;
      smoothTiltY += (pointerRef.current.x * 0.45 - smoothTiltY) * 0.06;

      const totalAx = angleX + smoothTiltX;
      const totalAy = angleY + smoothTiltY;

      const radius = Math.min(w, h) * 0.34;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 3.2;

      const projected = ICOSA_VERTICES.map((v) => {
        const r = rotatePoint(v, totalAx, totalAy);
        const scale = fov / (fov - r.z);
        return {
          x: cx + r.x * radius * scale,
          y: cy + r.y * radius * scale,
          z: r.z,
          scale,
        };
      });

      // Outer subtle orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(totalAy * 0.35);
      ctx.scale(1, 0.36);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.42, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(150, 112, 68, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();

      // Secondary tilted ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-totalAx * 0.45 + 0.65);
      ctx.scale(1, 0.42);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.26, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(26, 26, 26, 0.14)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Depth-sorted wireframe edges
      const sortedEdges = ICOSA_EDGES.map(([i, j]) => ({
        i,
        j,
        depth: (projected[i].z + projected[j].z) * 0.5,
      })).sort((a, b) => a.depth - b.depth);

      for (const edge of sortedEdges) {
        const p1 = projected[edge.i];
        const p2 = projected[edge.j];
        const alpha = 0.16 + ((edge.depth + 1) * 0.5) * 0.44;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle =
          edge.depth > 0.1
            ? `rgba(150, 112, 68, ${alpha.toFixed(3)})`
            : `rgba(26, 26, 26, ${(alpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = edge.depth > 0.1 ? 1.6 : 1.05;
        ctx.stroke();
      }

      // Vertices nodes
      for (const p of projected) {
        const nodeAlpha = 0.25 + ((p.z + 1) * 0.5) * 0.65;
        const r = 2.4 * p.scale;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle =
          p.z > 0
            ? `rgba(200, 162, 117, ${nodeAlpha.toFixed(3)})`
            : `rgba(26, 26, 26, ${(nodeAlpha * 0.6).toFixed(3)})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener("resize", resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  );
}
