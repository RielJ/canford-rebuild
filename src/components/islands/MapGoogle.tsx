import { AdvancedMarker, APIProvider, Map as GMap, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import { pad2 } from "@/lib/format";
import { type MapSite, OFF_MARKET_RADIUS_KM, siteLabel } from "@/lib/sites";
import "@/styles/map.css";

/**
 * Google base for MapView. Loaded only when PUBLIC_GOOGLE_MAPS_API_KEY and
 * PUBLIC_GOOGLE_MAPS_MAP_ID are both set, and only once the map is visible. Markers reuse the
 * static map's parts (map.css), so the four states look the same on either base. Off-market
 * sites draw a 1.5 km circle at an approximate centre, never a point.
 */
type Props = {
  apiKey: string;
  mapId: string;
  sites: MapSite[];
  selectedId: string | null;
  onSelect?: ((id: string) => void) | undefined;
  onHover?: ((id: string | null) => void) | undefined;
  onOpen?: ((id: string) => void) | undefined;
  onReady?: () => void;
};

/** Pans to the selected site and reports when the map is idle for the first time. */
function Follow({ sites, selectedId, onReady }: Pick<Props, "sites" | "selectedId" | "onReady">) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    const l = map.addListener("idle", () => {
      onReady?.();
      l.remove();
    });
    return () => l.remove();
  }, [map, onReady]);
  useEffect(() => {
    const s = sites.find((x) => x.id === selectedId);
    if (map && s) map.panTo({ lat: s.lat, lng: s.lng });
  }, [map, sites, selectedId]);
  return null;
}

/** The approximate-area circle of an off-market site. */
function Area({ site }: { site: MapSite }) {
  const map = useMap();
  const maps = useMapsLibrary("maps");
  useEffect(() => {
    if (!map || !maps) return;
    const brass = getComputedStyle(document.documentElement).getPropertyValue("--color-brass-100").trim();
    const circle = new maps.Circle({
      map,
      center: { lat: site.lat, lng: site.lng },
      radius: OFF_MARKET_RADIUS_KM * 1000,
      strokeColor: brass,
      strokeOpacity: 0.55,
      strokeWeight: 1,
      fillColor: brass,
      fillOpacity: 0.07,
      clickable: false,
    });
    return () => circle.setMap(null);
  }, [map, maps, site.lat, site.lng]);
  return null;
}

export default function MapGoogle({
  apiKey,
  mapId,
  sites,
  selectedId,
  onSelect,
  onHover,
  onOpen,
  onReady,
}: Props) {
  const lat = sites.reduce((a, s) => a + s.lat, 0) / Math.max(1, sites.length);
  const lng = sites.reduce((a, s) => a + s.lng, 0) / Math.max(1, sites.length);
  return (
    <APIProvider apiKey={apiKey}>
      <GMap
        mapId={mapId}
        defaultCenter={{ lat, lng }}
        defaultZoom={11}
        disableDefaultUI
        gestureHandling="cooperative"
        className="absolute inset-0"
      >
        <Follow sites={sites} selectedId={selectedId} onReady={onReady} />
        {sites.map((s) => (
          <div key={s.id}>
            {s.status === "off" && <Area site={s} />}
            <AdvancedMarker position={{ lat: s.lat, lng: s.lng }} zIndex={s.id === selectedId ? 4 : 1}>
              <div
                className="map-site"
                data-status={s.status}
                data-active={s.id === selectedId ? "" : undefined}
                data-site-id={s.id}
              >
                <button
                  type="button"
                  className="map-pin"
                  aria-label={siteLabel(s)}
                  aria-pressed={s.id === selectedId}
                  onClick={() => onSelect?.(s.id)}
                  onKeyDown={(e) => e.key === "Enter" && onOpen?.(s.id)}
                  onPointerEnter={() => onHover?.(s.id)}
                  onPointerLeave={() => onHover?.(null)}
                >
                  <span className="map-pin-num">{pad2(s.number)}</span>
                  <span className="map-pin-name">{s.shortName}</span>
                  <span className="map-pin-status" aria-hidden="true" />
                </button>
              </div>
            </AdvancedMarker>
          </div>
        ))}
      </GMap>
    </APIProvider>
  );
}
