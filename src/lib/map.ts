/**
 * Static map projection. `map-goldcoast.jpg` is 1440 × 960 at 1x (the file is 2880 × 1920).
 * Web Mercator at display zoom 12.1; the left edge is longitude 153.158 and latitude -27.993
 * sits at y = 170 px (the build prompt's projection note).
 */
export const MAP_ZOOM = 12.1;
export const MAP_WIDTH = 1440;
export const MAP_HEIGHT = 960;
const LEFT_LON = 153.158;
const ANCHOR = { lat: -27.993, y: 170 };

const world = (lat: number, lon: number) => {
  const s = 256 * 2 ** MAP_ZOOM;
  const r = (lat * Math.PI) / 180;
  return {
    x: ((lon + 180) / 360) * s,
    y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * s,
  };
};
const x0 = world(0, LEFT_LON).x;
const y0 = world(ANCHOR.lat, 0).y - ANCHOR.y;

/** Pixel position on the 1x static map. */
export const toPx = (lat: number, lon: number) => {
  const w = world(lat, lon);
  return { x: w.x - x0, y: w.y - y0 };
};

/** Position as a percentage of the 1440 × 960 map, so markers follow any rendered size. */
export function toPercent(lat: number, lon: number): { x: number; y: number } {
  const p = toPx(lat, lon);
  return { x: (p.x / MAP_WIDTH) * 100, y: (p.y / MAP_HEIGHT) * 100 };
}

/** True when the point falls on the static map (with `pad` px of margin). */
export function onMap(lat: number, lon: number, pad = 0): boolean {
  const p = toPx(lat, lon);
  return p.x >= -pad && p.x <= MAP_WIDTH + pad && p.y >= -pad && p.y <= MAP_HEIGHT + pad;
}

/** Inverse of `toPx`, for checking a frame position against coordinates. */
export function fromPx(x: number, y: number): { lat: number; lng: number } {
  const s = 256 * 2 ** MAP_ZOOM;
  const wx = x + x0;
  const wy = y + y0;
  const lng = (wx / s) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * wy) / s))) * 180) / Math.PI;
  return { lat, lng };
}

/**
 * panTo for the static plane: the offset (px) that centres a site (x, y in % of the plane) in
 * the frame, limited so the plane's edge never shows.
 */
export function panOffset(
  site: { x: number; y: number },
  plane: { w: number; h: number },
  stage: { w: number; h: number },
): { x: number; y: number } {
  const axis = (frac: number, p: number, s: number) => {
    const limit = Math.max(0, (p - s) / 2);
    return Math.min(limit, Math.max(-limit, (0.5 - frac / 100) * p));
  };
  return { x: axis(site.x, plane.w, stage.w), y: axis(site.y, plane.h, stage.h) };
}

/**
 * Roving-focus step for arrow keys: the index to move to, or `null` for any other key.
 * Right and Down go forward, Left and Up go back, Home and End jump; no wrap.
 */
export function stepIndex(key: string, current: number, count: number): number | null {
  const last = count - 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return Math.min(current + 1, last);
    case "ArrowLeft":
    case "ArrowUp":
      return Math.max(current - 1, 0);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

/** Metres per 1x pixel at a latitude and zoom (256 px tiles). */
export function metersPerPixel(latitude: number, zoom: number): number {
  return (156543.03392 * Math.cos((latitude * Math.PI) / 180)) / 2 ** zoom;
}

/** Kilometres a circle covers on the static map, in 1x pixels of radius. */
export function kmToPx(km: number, latitude: number, zoom = MAP_ZOOM): number {
  return (km * 1000) / metersPerPixel(latitude, zoom);
}

export type ScaleInput = {
  /** Zoom of the map at `mapWidthPx` wide (the static map is 12.1). */
  zoom: number;
  latitude: number;
  /** Rendered width of the map in px. */
  widthPx: number;
  /** Width at which `zoom` is true. Defaults to the static map's 1440. */
  mapWidthPx?: number;
};

export type ScaleBar = { km: number; px: number; label: string };

const BAR_MIN = 60;
const BAR_MAX = 100;

/**
 * A round 1, 2 or 5 (× 10ⁿ) km value whose bar is about 60–100 px long at the rendered size.
 * The static map at zoom 12.1 comes out at 2 km; one zoom level in, 1 km.
 */
export function scaleBar({ zoom, latitude, widthPx, mapWidthPx = MAP_WIDTH }: ScaleInput): ScaleBar {
  const ratio = widthPx / mapWidthPx;
  const pxPerKm = (1000 / metersPerPixel(latitude, zoom)) * ratio;
  const candidates = [-3, -2, -1, 0, 1, 2, 3].flatMap((n) => [1, 2, 5].map((m) => m * 10 ** n));
  const px = (km: number) => km * pxPerKm;
  const inRange = candidates.filter((km) => px(km) >= BAR_MIN && px(km) <= BAR_MAX);
  const middle = (BAR_MIN + BAR_MAX) / 2;
  const pool = inRange.length ? inRange : candidates;
  const km = pool.reduce((best, c) => (Math.abs(px(c) - middle) < Math.abs(px(best) - middle) ? c : best));
  return { km, px: Math.round(px(km)), label: km >= 1 ? `${km} km` : `${Math.round(km * 1000)} m` };
}
