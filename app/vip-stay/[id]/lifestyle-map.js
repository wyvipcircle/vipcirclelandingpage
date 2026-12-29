"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { drivingLink, roadEstimate } from "../map-locations";
import { useDrivingRoute } from "../use-driving-route";

const villaIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/></svg>';
const activityIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 2.8 6.2L21 11l-6.2 2.8L12 20l-2.8-6.2L3 11l6.2-2.8Z"/></svg>';
const style = "https://tiles.openfreemap.org/styles/liberty";
const lngLat = ([lat,lng]) => [lng,lat];
const emptyLine = {type:"FeatureCollection",features:[]};
const markerPadding = {top:35,bottom:60,left:35,right:60};

function popupContent(point,message,directions,onChoose) {
  const body=document.createElement("div");
  body.className="trip-route-popup";
  const name=document.createElement("strong");
  name.textContent=point.name;
  body.append(name);
  if (message) {
    const details=document.createElement("p");
    details.textContent=message;
    body.append(details);
  }
  if (directions) {
    const link=document.createElement("a");
    Object.assign(link,{href:directions,target:"_blank",rel:"noreferrer",textContent:"Open directions"});
    body.append(link);
  }
  if (point.bookable && onChoose) {
    const button = document.createElement("button");
    Object.assign(button,{type:"button",className:"button",textContent:"View packages"});
    button.addEventListener("click",()=>onChoose(point.id));
    body.append(button);
  }
  return body;
}

export function LifestyleMap({ points, active, onSelect, approximate, location, vendors = false,
  overviewBounds, mapId, eager = false, driving, onChoose, numbered = false }) {
  const canvas=useRef(null);
  const map=useRef(null);
  const select=useRef(onSelect);
  const choose = useRef(onChoose);
  useEffect(()=>{select.current=onSelect;choose.current=onChoose;},[onSelect,onChoose]);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const origin=points.find(point=>point.id==="property");
  const destination=points.find(point=>point.id===active && point!==origin);
  const local=useDrivingRoute(origin?.position,destination?.position,!driving && !vendors && !destination?.preview);
  const {route,pending}=driving || local;
  const showMap=Boolean(points.length || overviewBounds);

  useEffect(()=>{
    if (!showMap) return;
    let disposed=false, instance, observer, timer;
    setReady(false);
    setFailed(false);
    async function initialize() {
      try {
        const {Map,Marker,Popup,LngLatBounds,NavigationControl,AttributionControl}=await import("maplibre-gl");
        if (disposed) return;
        const bounds=new LngLatBounds();
        for (const point of points.length ? points.map(item=>item.position) : overviewBounds) bounds.extend(lngLat(point));
        instance=new Map({container:canvas.current,style,attributionControl:false,
          bounds,fitBoundsOptions:{padding:markerPadding,maxZoom:points.length===1?14:15},maxZoom:19,scrollZoom:false});
        instance.addControl(new NavigationControl({showCompass:false}),"top-right");
        instance.addControl(new AttributionControl(),"bottom-right");
        const markers=new globalThis.Map();
        for (const point of points) {
          const button=document.createElement("button");
          button.type="button";
          button.className=`trip-pin ${point.id==="property" ? "trip-pin-villa" : ""}`;
          if (point.preview) button.classList.add("trip-pin-preview");
          button.setAttribute("aria-label",point.preview ? point.name+" · Preview pin" : point.name);
          if (point.number) {
            button.classList.add("trip-pin-numbered");
            button.textContent=String(point.number);
            button.setAttribute("aria-pressed","false");
          } else {
            button.innerHTML=point.id==="property" ? villaIcon : activityIcon;
          }
          button.addEventListener("click",()=>select.current(point.id));
          const marker=new Marker({element:button}).setLngLat(lngLat(point.position)).addTo(instance);
          markers.set(point.id,marker);
        }
        const popup=new Popup({offset:20,maxWidth:"255px",closeOnClick:false});
        map.current={instance,bounds,markers,popup};
        timer=setTimeout(()=>{ if (!disposed) setFailed(true); },9000);
        instance.once("load",()=>{
          if (disposed) return;
          clearTimeout(timer);
          instance.addSource("vip-drive",{type:"geojson",data:emptyLine});
          instance.addLayer({id:"vip-drive",type:"line",source:"vip-drive",paint:{
            "line-color":"#956700","line-width":5,"line-dasharray":[2,1],
          }});
          setFailed(false);
          setReady(true);
        });
      } catch {
        if (!disposed) setFailed(true);
      }
    }
    if (eager) void initialize();
    else {
      observer=new IntersectionObserver(([entry])=>{
        if (entry.isIntersecting) { observer.disconnect(); void initialize(); }
      },{rootMargin:"160px"});
      observer.observe(canvas.current);
    }
    return ()=>{
      disposed=true;
      clearTimeout(timer);
      observer?.disconnect();
      instance?.remove();
      map.current=null;
    };
  },[points,overviewBounds,showMap,eager]);

  useEffect(()=>{
    const state=map.current;
    if (!state || !ready) return;
    const point=points.find(item=>item.id===active);
    const source=state.instance.getSource("vip-drive");
    const routeVisible=point && point===destination && route;
    source?.setData(routeVisible ? {type:"Feature",geometry:route.geometry,properties:{}} : emptyLine);
    if (numbered) {
      for (const [id,marker] of state.markers) {
        const button=marker.getElement();
        if (button.classList.contains("trip-pin-numbered")) button.setAttribute("aria-pressed",String(id===active));
      }
      return;
    }
    if (!point) {state.popup.remove(); return;}
    const directions=point===destination && !point.illustrative && !point.preview ? drivingLink(origin?.position,point.position) : null;
    const message=point===origin ? (approximate ? "Approximate villa location" : point.location)
      : point.preview ? `Preview area · ${point.location}. Location unverified.`
      : point.illustrative ? "Illustrative location" : routeVisible ? roadEstimate(route)
        : pending ? "Checking driving estimate…" : point.location;
    const position=lngLat(point.position);
    state.popup.setLngLat(position).setDOMContent(popupContent(point,message,directions,onChoose ? id => choose.current?.(id) : null)).addTo(state.instance);
    state.instance.easeTo({center:position,duration:0});
  },[active,approximate,origin,destination,points,ready,route,pending,Boolean(onChoose),numbered]);

  const mapLink=location && "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(location);
  return <div className="lifestyle-map" id={mapId || (vendors ? "vendor-map" : "experience-map")}>
    {showMap && <div className="lifestyle-map-stage" hidden={failed}>
      <div ref={canvas} className="lifestyle-map-canvas" role="region" aria-label={vendors ? "Map of vendor locations" : "Map of the property and nearby activities"}/>
    </div>}
    <div className="lifestyle-map-legend" role={failed ? "status" : undefined}>
      {!showMap || failed ? <><span>{failed ? "Map unavailable. You can still open directions." : "Exact map pins are unavailable."}</span>
        {mapLink && <a href={mapLink} target="_blank" rel="noreferrer">Open area map</a>}</> : <>
        {origin && <span className="map-dot villa">{approximate ? "Approximate villa" : "Villa"}</span>}
        {points.some(point=>point.id!=="property" && !point.preview) && <span className="map-dot activity">Experiences</span>}
        {points.some(point=>point.preview) && <span className="map-dot preview">Vendor preview pins</span>}
      </>}
      {route && <a href="https://openrouteservice.org/" target="_blank" rel="noreferrer">Routing © openrouteservice</a>}
      {ready && points.length>1 && <button type="button" className="trip-map-reset" aria-label="Reset map view" onClick={()=>{
        map.current?.instance.fitBounds(map.current.bounds,{padding:markerPadding,maxZoom:15,duration:0}); onSelect(null);
      }}>{numbered ? "↺ Reset view" : "↺"}</button>}
    </div>
  </div>;
}
