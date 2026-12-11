"use client";

import { useEffect, useRef, useState } from "react";

const villaIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/></svg>';
const activityIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 2.8 6.2L21 11l-6.2 2.8L12 20l-2.8-6.2L3 11l6.2-2.8Z"/></svg>';

export function LifestyleMap({ points, active, onSelect, approximate, location }) {
  const canvas = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!points.length) return;
    let disposed = false;
    let instance;
    let resize;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();

      import("leaflet").then((module) => {
        if (disposed) return;
        const L = module.default;
        instance = L.map(canvas.current, { scrollWheelZoom: false, maxZoom: 18 });
        instance.attributionControl.setPrefix(false);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(instance);
        const markers = new Map();
        for (const point of points) {
          const icon = L.divIcon({
            className: `trip-pin ${point.id === "property" ? "trip-pin-villa" : ""}`,
            html: point.id === "property" ? villaIcon : activityIcon,
            iconSize: [36, 36],
          });
          const marker = L.marker(point.position, { icon, title: point.name }).addTo(instance);
          const label = document.createElement("span");
          label.textContent = point.name;
          marker.bindPopup(label);
          marker.on("click", () => onSelect(point.id));
          markers.set(point.id, marker);
        }
        instance.fitBounds(points.map((point) => point.position), { padding: [32, 32], maxZoom: points.length === 1 ? 14 : 15 });
        resize = new ResizeObserver(() => instance.invalidateSize());
        resize.observe(canvas.current);
        map.current = { instance, markers };
        setReady(true);
      }).catch(() => { if (!disposed) setFailed(true); });
    }, { rootMargin: "160px" });
    observer.observe(canvas.current);
    return () => {
      disposed = true;
      observer.disconnect();
      resize?.disconnect();
      instance?.remove();
      map.current = null;
    };
  }, [points, onSelect]);

  useEffect(() => {
    const marker = map.current?.markers.get(active);
    if (marker) {
      marker.openPopup();
      map.current.instance.panTo(marker.getLatLng(), { animate: false });
    }
  }, [active, ready]);

  function resetView() {
    const instance = map.current?.instance;
    if (!instance) return;
    instance.closePopup();
    instance.fitBounds(points.map((point) => point.position), { padding: [32, 32], maxZoom: points.length === 1 ? 14 : 15 });
    onSelect(null);
  }

  const mapLink = location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : "";
  return <div className="lifestyle-map" id="experience-map">
    {points.length > 0 && <div ref={canvas} className="lifestyle-map-canvas" role="region" aria-label="Map of the property and nearby activities" />}
    <div className="lifestyle-map-legend">
      {points.length > 0 && !failed ? <>
        {points.some((point) => point.id === "property") && <span><i className="map-dot villa" /> {approximate ? "Approximate villa location" : "Property"}</span>}
        {points.some((point) => point.id !== "property") && <span><i className="map-dot activity" /> VIP Lifestyle</span>}
      </> : <span>{failed ? "The interactive map could not load." : "Map pins are coming soon for this property."}</span>}
      {ready && points.length > 1 && <button type="button" className="trip-map-reset" onClick={resetView}>Reset map view</button>}
      {mapLink && <a href={mapLink} target="_blank" rel="noreferrer">Open area map</a>}
    </div>
  </div>;
}
