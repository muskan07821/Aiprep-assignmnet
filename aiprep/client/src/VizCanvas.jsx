import { useEffect, useRef } from "react";

// helper: linear interpolation
function lerp(a, b, t) {
  return a + (b - a) * t;
}

export default function VizCanvas({ answer, playing }) {
  const canvasRef = useRef(null);
  const timeRef = useRef(0);
  const rafRef = useRef(null);
  const lastTick = useRef(null);

  const vis = answer?.visualization;
  const duration = vis?.duration ?? 0;
  const fps = vis?.fps ?? 30;

  useEffect(() => {
    if (!canvasRef.current || !vis) return;

    const ctx = canvasRef.current.getContext("2d");

    function draw(now) {
      if (!lastTick.current) lastTick.current = now;
      const delta = now - lastTick.current;

      if (playing) {
        timeRef.current += delta;
        if (duration > 0 && timeRef.current > duration) {
          timeRef.current = 0; // loop back
        }
      }

      lastTick.current = now;

      // clear canvas
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // render each layer at time t
      const t = timeRef.current;
      for (const layer of vis.layers || []) {
        renderLayer(ctx, layer, t);
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      lastTick.current = null;
    };
  }, [vis, playing, duration, fps]);

  // reset animation when answer changes
  useEffect(() => {
    timeRef.current = 0;
  }, [answer?.id]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={400}
      style={{
        width: "100%",
        height: "100%",
        background: "#fafafa",
        borderRadius: 8,
      }}
    />
  );
}

// draw shapes
function renderLayer(ctx, layer, t) {
  const { type, props, animations = [] } = layer;
  const p = { ...props };

  for (const anim of animations) {
    if (anim.property === "orbit") {
      const { centerX, centerY, radius, duration } = anim;
      const theta = (2 * Math.PI * (t % duration)) / duration;
      p.x = centerX + radius * Math.cos(theta);
      p.y = centerY + radius * Math.sin(theta);
    } else {
      const { property, from, to, start, end } = anim;
      const tt = Math.min(Math.max((t - start) / (end - start), 0), 1);
      p[property] = lerp(from, to, tt);
    }
  }

  ctx.save();
  if (type === "circle") {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.fill || "#333";
    ctx.fill();
  } else if (type === "rect") {
    ctx.fillStyle = p.fill || "#333";
    ctx.fillRect(p.x, p.y, p.w, p.h);
  } else if (type === "arrow") {
    drawArrow(ctx, p);
  }
  ctx.restore();
}

function drawArrow(ctx, { x, y, dx, dy, color = "#333" }) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();

  const angle = Math.atan2(dy, dx);
  const size = 10;
  ctx.beginPath();
  ctx.moveTo(x + dx, y + dy);
  ctx.lineTo(
    x + dx - size * Math.cos(angle - Math.PI / 6),
    y + dy - size * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x + dx - size * Math.cos(angle + Math.PI / 6),
    y + dy - size * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
