import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import map from "@/assets/canford/map-goldcoast.jpg";
import { pad2 } from "@/lib/format";
import { MAP_HEIGHT, MAP_WIDTH, MAP_ZOOM, panOffset, scaleBar, stepIndex } from "@/lib/map";
import { type MapSite, SITE_STATUS_LABEL, siteLabel } from "@/lib/sites";
import "@/styles/map.css";

/**
 * The browsable map as an island (P2 results, P4 sales map). Same interface whichever base is
 * used: `sites`, `selectedId`, `onSelect`, `onHover`.
 *
 * Without keys (the default demo) it draws the static basemap with absolutely placed markers,
 * the same parts and states as MapStage.astro. With PUBLIC_GOOGLE_MAPS_API_KEY and
 * PUBLIC_GOOGLE_MAPS_MAP_ID both set it loads Google Maps (@vis.gl/react-google-maps) once the
 * map scrolls into view, and keeps the static map under it until Google is ready.
 *
 * Keyboard: arrow keys, Home and End step through the sites (and select them); Enter opens one.
 */
export type MapViewProps = {
  sites: MapSite[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  /** Enter on a site. Defaults to following the site's `href`. */
  onOpen?: (id: string) => void;
  /** Show a scale bar (browsable maps). Rendered width is read from the frame. */
  scale?: boolean;
  className?: string;
  label?: string;
};

const GoogleBase = lazy(() => import("./MapGoogle"));

const apiKey = import.meta.env.PUBLIC_GOOGLE_MAPS_API_KEY as string | undefined;
const mapId = import.meta.env.PUBLIC_GOOGLE_MAPS_MAP_ID as string | undefined;
/** Google is used only when both are set. */
export const hasGoogle = Boolean(apiKey && mapId);

export default function MapView({
  sites,
  selectedId = null,
  onSelect,
  onHover,
  onOpen,
  scale = false,
  className,
  label = "Map of sites",
}: MapViewProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [size, setSize] = useState({ w: MAP_WIDTH, h: 640 });
  const pins = useRef(new Map<string, HTMLButtonElement>());

  // Load Google only when the map is visible.
  useEffect(() => {
    const el = frame.current;
    if (!el || !hasGoogle) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setVisible(true), {
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const planeW = Math.max(size.w, size.h * 1.5);
  const planeH = planeW / 1.5;
  const selected = sites.find((s) => s.id === selectedId);
  const pan = selected ? panOffset(selected, { w: planeW, h: planeH }, size) : { x: 0, y: 0 };
  const bar = scale ? scaleBar({ zoom: MAP_ZOOM, latitude: sites[0]?.lat ?? -28, widthPx: planeW }) : null;

  const select = (s: MapSite) => onSelect?.(s.id);
  const open = (s: MapSite) => {
    if (onOpen) onOpen(s.id);
    else window.location.assign(s.href);
  };

  const onKeyDown = (e: React.KeyboardEvent, s: MapSite) => {
    if (e.key === "Enter") {
      e.preventDefault();
      open(s);
      return;
    }
    const next = stepIndex(e.key, sites.indexOf(s), sites.length);
    if (next === null) return;
    e.preventDefault();
    const target = sites[next];
    if (!target) return;
    pins.current.get(target.id)?.focus();
    select(target);
  };

  const tabStop = selected?.id ?? sites[0]?.id;

  return (
    <section
      ref={frame}
      className={`map-stage ${className ?? ""}`}
      aria-label={`${label}. Arrow keys move between sites; Enter opens one.`}
    >
      {!(hasGoogle && googleReady) && (
        <div
          className="map-plane"
          data-map-plane
          style={{ "--pan-x": `${pan.x}px`, "--pan-y": `${pan.y}px` } as React.CSSProperties}
        >
          <img
            src={map.src}
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            alt=""
            draggable={false}
            className="pointer-events-none"
          />
          {sites.map((s) => (
            <div
              key={s.id}
              className="map-site"
              style={{ left: `${s.x.toFixed(3)}%`, top: `${s.y.toFixed(3)}%` }}
              data-site-id={s.id}
              data-status={s.status}
              data-active={s.id === selectedId ? "" : undefined}
              data-hover={hover === s.id ? "" : undefined}
            >
              {s.areaRadiusPx && (
                <span
                  className="map-area"
                  aria-hidden="true"
                  style={{ "--d": ((2 * s.areaRadiusPx) / MAP_WIDTH).toFixed(5) } as React.CSSProperties}
                />
              )}
              <button
                type="button"
                className="map-pin"
                ref={(el) => {
                  if (el) pins.current.set(s.id, el);
                  else pins.current.delete(s.id);
                }}
                aria-label={siteLabel(s)}
                aria-pressed={s.id === selectedId}
                tabIndex={s.id === tabStop ? 0 : -1}
                onClick={() => select(s)}
                onKeyDown={(e) => onKeyDown(e, s)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHover(s.id);
                  onHover?.(s.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHover(null);
                  onHover?.(null);
                }}
              >
                <span className="map-pin-num">{pad2(s.number)}</span>
                <span className="map-pin-name">{s.shortName}</span>
                <span className="map-pin-status" aria-hidden="true" />
                <svg className="map-pin-lock" width="12" height="12" viewBox="0 0 18 18" aria-hidden="true">
                  <rect
                    x="3.5"
                    y="8"
                    width="11"
                    height="8"
                    rx="1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path d="M6 8 V5.5 a3 3 0 0 1 6 0 V8" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
                {s.id === selectedId && (
                  <span key={`ring-${s.id}`} className="map-pin-ring map-pin-ring-once" aria-hidden="true" />
                )}
              </button>
              <span className="map-tip" aria-hidden="true">
                {s.thumb && (
                  <img className="map-tip-thumb" src={s.thumb} alt="" width={28} height={28} loading="lazy" />
                )}
                <span>{s.name}</span>
                <span className="map-tip-status">{SITE_STATUS_LABEL[s.status]}</span>
              </span>
            </div>
          ))}
        </div>
      )}

      {hasGoogle && visible && (
        <Suspense fallback={null}>
          <GoogleBase
            apiKey={apiKey as string}
            mapId={mapId as string}
            sites={sites}
            selectedId={selectedId}
            onSelect={onSelect}
            onHover={onHover}
            onOpen={(id) => {
              const s = sites.find((x) => x.id === id);
              if (s) open(s);
            }}
            onReady={() => setGoogleReady(true)}
          />
        </Suspense>
      )}

      <div className="pointer-events-none absolute right-4 bottom-3 z-10 flex items-end justify-end gap-3 font-sans text-caption leading-caption lg:right-12 lg:gap-4">
        {bar && (
          <div className="flex flex-col items-start gap-1" data-map-scale={bar.km}>
            <span className="text-text-on-photo-tertiary leading-3">{bar.label}</span>
            <span
              aria-hidden="true"
              className="block h-1 border-x border-b border-limestone-50/60"
              style={{ width: bar.px }}
            />
          </div>
        )}
        <p className="text-right text-limestone-50/45">Esri, HERE, Garmin, © OpenStreetMap contributors</p>
      </div>
    </section>
  );
}
