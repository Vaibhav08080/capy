/**
 * Island geometry (pure math, no React) — shared by the scene, Decorate and the store.
 * Coordinates are 0..1 of the island frame (viewBox 360 x 400).
 */
const VB_H = 400;
const ONSEN_Y = 192 / VB_H;

/** How big the island is at each story stage. */
export function islandScale(stage: number) {
  if (stage >= 5) return 1.06;
  if (stage >= 3) return 1;
  if (stage >= 2) return 0.94;
  return 0.88;
}

/** Keep a point (0..1) on the island. Used to clamp drags in Decorate. */
export function clampToIsland(x: number, y: number, stage = 6) {
  const s = islandScale(stage);
  const cx = 0.5;
  const cy = 0.56;
  const rx = 0.38 * s;
  const ry = 0.25 * s;
  let dx = (x - cx) / rx;
  let dy = (y - cy) / ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d > 1) {
    dx /= d;
    dy /= d;
  }
  let px = cx + dx * rx;
  let py = cy + dy * ry;
  // keep out of the hot spring (Mochi's spot)
  const ox = 0.5, oy = ONSEN_Y + 0.04, orx = 0.23, ory = 0.13;
  const ex = (px - ox) / orx;
  const ey = (py - oy) / ory;
  const e = Math.sqrt(ex * ex + ey * ey);
  if (e < 1) {
    const k = e === 0 ? 1 : 1 / e;
    px = ox + (e === 0 ? 0 : ex * k) * orx;
    py = oy + (e === 0 ? 1 : ey * k) * ory;
  }
  return { x: px, y: py };
}

