"use client";

import { useEffect, useRef, useState } from "react";

const villaIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/></svg>';
const activityIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 2.8 6.2L21 11l-6.2 2.8L12 20l-2.8-6.2L3 11l6.2-2.8Z"/></svg>';

const routeEndpoint = "https://routing.openstreetmap.de/routed-car/route/v1/driving/";
const routeInterval = 1100;
let lastRouteRequest = 0;

function drivingRouteUrl(origin, destination) {
  const points = [origin, destination].map(([lat, lng]) => `${lng},${lat}`).join(";");
  return `${routeEndpoint}${points}?overview=simplified&geometries=geojson&generate_hints=false`;
}

function routePopup(name, message, directions, approximate) {
  const popup = document.createElement("div");
  popup.className = "trip-route-popup";
  const title = document.createElement("strong");
  title.textContent = name;
  const details = document.createElement("p");
  details.setAttribute("role", "status");
  details.textContent = message;
  popup.append(title, details);

  if (approximate) {
    const note = document.createElement("small");
    note.textContent = "Starts from the approximate villa location.";
    popup.append(note);
  }
  if (directions) {
    const link = document.createElement("a");
    link.href = directions;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "Open directions";
    popup.append(link);
  }
  return popup;
}

export function LifestyleMap({ points, active, onSelect, approximate, location }) {
  const canvas = useRef(null);
  const map = useRef(null);
  const routes = useRef(new Map());
  const origin = points.find((point) => point.id === "property");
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
        map.current = { instance, markers, L };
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
    const state = map.current;
    const marker = state?.markers.get(active);
    if (!ready || !marker) return;

    const destination = points.find((point) => point.id === active);
    marker.openPopup();
    state.instance.panTo(marker.getLatLng(), { animate: false });
    if (active === "property") return;

    if (!origin) {
      marker.setPopupContent(routePopup(destination.name, "Villa location is needed to calculate the route."));
      return;
    }

    const params = new URLSearchParams({
      api: "1", origin: origin.position.join(","), destination: destination.position.join(","), travelmode: "driving",
    });
    const directions = `https://www.google.com/maps/dir/?${params}`;
    const url = drivingRouteUrl(origin.position, destination.position);
    const controller = new AbortController();
    let line;
    let timeout;

    function showRoute(route) {
      const minutes = Math.max(1, Math.round(route.duration / 60));
      const distance = route.distance < 1000 ? `${Math.round(route.distance)} m` : `${(route.distance / 1000).toFixed(1)} km`;
      marker.setPopupContent(routePopup(destination.name, `About ${minutes} min by car · ${distance}`, directions, approximate));
      line = state.L.geoJSON(route.geometry, {
        interactive: false,
        style: { color: "#9a6b06", weight: 4, opacity: .88, dashArray: "6 5" },
      }).addTo(state.instance);
      const bounds = line.getBounds().extend(origin.position).extend(destination.position);
      state.instance.fitBounds(bounds, { paddingTopLeft: [26, 52], paddingBottomRight: [26, 26], maxZoom: 16, animate: false });
    }

    async function loadRoute() {
      const delay = routeInterval - (Date.now() - lastRouteRequest);
      if (delay > 0) {
        timeout = setTimeout(loadRoute, delay);
        return;
      }
      lastRouteRequest = Date.now();
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(7000)]);
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error("Route request failed");
        const { routes: results } = await response.json();
        const route = results?.[0];
        if (controller.signal.aborted) return;
        if (!Number.isFinite(route?.distance) || !Number.isFinite(route?.duration) ||
          route?.geometry?.type !== "LineString" || route.geometry.coordinates?.length < 2) {
          throw new Error("Route unavailable");
        }
        routes.current.set(url, route);
        showRoute(route);
      } catch {
        if (!controller.signal.aborted) {
          marker.setPopupContent(routePopup(destination.name, "Driving estimate is unavailable.", directions, approximate));
        }
      }
    }

    const cached = routes.current.get(url);
    if (cached) showRoute(cached);
    else {
      marker.setPopupContent(routePopup(destination.name, "Calculating driving distance…", directions, approximate));
      loadRoute();
    }
    return () => {
      controller.abort();
      clearTimeout(timeout);
      line?.remove();
    };
  }, [active, approximate, origin, points, ready]);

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
      {active && active !== "property" && origin && !failed && <span>
        <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noreferrer">Routing by FOSSGIS / OSRM</a>
        <span aria-hidden="true">·</span>
        <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Fix the map</a>
      </span>}
      {mapLink && <a href={mapLink} target="_blank" rel="noreferrer">Open area map</a>}
    </div>
  </div>;
}
