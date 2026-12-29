"use client";

import { useMemo, useState } from "react";
import { StayIcon } from "../../stay-icon";
import { activityGallery } from "../activity-gallery";
import { activityPackages } from "../activity-packages";
import { ExperienceGallery } from "../experience-gallery";
import { baliBounds, baliPin, crowDistance, drivingLink, journeyDestinations, roadEstimate, roughDriveRange } from "../map-locations";
import { useDrivingRoute } from "../use-driving-route";
import { LifestyleMap } from "./lifestyle-map";

const nearbyLimit = 15;
const noDestinations = [];

export function ActivityVendorPicker({ options, villa, selected, onSelect, categoryControl }) {
  const [view,setView]=useState("near");
  const [discovery,setDiscovery]=useState(null);
  const vendors=useMemo(()=>options.map(item=>{
    const position=item.mapMode==="fixed" && !item.illustrative ? baliPin(item.coordinates) : null;
    return {...item,position,distance:crowDistance(villa?.position,position)};
  }).sort((a,b)=>(a.distance ?? Infinity)-(b.distance ?? Infinity) || a.name.localeCompare(b.name)),[options,villa]);
  const {near,other}=useMemo(()=>{
    const nearby=vendors.filter(item=>item.distance!==null && item.distance<=nearbyLimit);
    return {near:nearby,other:vendors.filter(item=>!nearby.includes(item))};
  },[vendors]);
  const ideas=options[0]?.category==="nightlife" ? journeyDestinations : noDestinations;
  const featured=useMemo(()=>{
    const verified=vendors.filter(item=>item.worthJourney && item.position);
    return verified.length ? verified : vendors.filter(item=>item.mapPin?.preview && item.mapPin.featured).slice(0,1);
  },[vendors]);
  const destination=[...vendors,...ideas].find(item=>item.id===(discovery || selected));
  const drive=useDrivingRoute(villa?.position,destination?.position);
  const distance=destination && crowDistance(villa?.position,destination.position);
  const gallery=destination && !discovery ? activityGallery(destination,activityPackages(destination)) : null;
  const directions=drivingLink(villa?.position,destination?.position);
  const visibleVendors=useMemo(()=>(view==="near" ? [...near,...other] : [...featured,...ideas])
    .map((item,index)=>({...item,number:index+1})),[view,near,other,featured,ideas]);
  const points=useMemo(()=>[
    ...(villa?.position ? [{...villa,id:"property"}] : []),
    ...visibleVendors.map(item=>({...(item.mapPin || item),number:item.number})).filter(({position})=>position),
  ],[villa,visibleVendors]);

  function choose(id) {
    if (id==="property") return;
    const idea=ideas.some(item=>item.id===id);
    setDiscovery(idea ? id : null);
    onSelect(idea ? null : id);
  }
  function button(item) {
    return <button type="button" className="activity-vendor-option" key={item.id}
      aria-pressed={destination?.id===item.id} onClick={()=>choose(item.id)}>
      <span className="activity-vendor-number" aria-hidden="true">{item.number}</span>
      <span className="activity-vendor-copy"><strong>{item.name}</strong><small>{item.mapMode==="mobile" ? "Mobile service · confirm meeting point" :
        item.mapPin?.preview ? `Preview area · ${item.mapPin.location}` : item.location || "Confirm meeting point"}</small></span>
      {item.distance!=null && <small>{item.distance<0.1 ? "<0.1" : item.distance.toFixed(1)} km away</small>}
      <span className="activity-vendor-indicator" aria-hidden="true">{destination?.id===item.id && <StayIcon name="check"/>}</span>
    </button>;
  }

  return <>
    <div className="activity-vendor-filters">
    <div className="activity-discovery-tabs" role="group" aria-label="Find experiences">
      {[[ "near","Near Your Villa" ],[ "journey","Worth the Journey" ]].map(([value,label])=>
        <button key={value} className="button" type="button" aria-pressed={view===value} onClick={()=>{
          if (view!==value) { setView(value); setDiscovery(null); onSelect(null); }
        }}>{label}</button>)}
    </div>
    {categoryControl}
    </div>
    <div className="activity-vendor-layout">
      <section className="activity-vendor-map" aria-label="Vendor map">
        {villa && <div className="activity-villa-label">
          <div><p className="eyebrow">Your villa</p><strong>{villa.name}</strong>
            <p>{[villa.location, villa.approximate && villa.position ? "Approximate villa location" :
              !villa.position ? "Villa pin unavailable" : null].filter(Boolean).join(" · ")}</p>
          </div>
        </div>}
        <LifestyleMap points={points} active={destination?.id} onSelect={choose} approximate={villa?.approximate}
          location={villa?.location} overviewBounds={points.length ? undefined : baliBounds} mapId="activity-vendor-map" eager driving={drive} numbered/>
      </section>
      <section className="activity-vendor-list" aria-label="Experiences in this category">
        {view==="near" ? <>
          {near.length ? <>
            <h3>Near your villa</h3><p className="activity-distance-note">Ordered by straight-line distance, within {nearbyLimit} km.</p>
            {visibleVendors.slice(0,near.length).map(button)}
          </> : !other.length && <p className="activity-distance-note">{villa?.position ?
            "No verified nearby venues in this category." : "A villa pin is needed to compare distances."}</p>}
          {other.length>0 && <><h3>Other available experiences</h3>{visibleVendors.slice(near.length).map(button)}</>}
        </> : <>
          <h3>Worth the journey</h3>
          {visibleVendors.map(item=>button({...item,distance:crowDistance(villa?.position,item.position)}))}
          {!featured.length && !ideas.length && <p className="activity-distance-note">No featured destinations in this category yet.</p>}
        </>}
      </section>
      {destination && <details className="activity-vendor-profile" key={destination.id}>
        <summary>About {destination.name}</summary>
        <div className="activity-vendor-details">
        {destination.location && <p>{destination.location}</p>}
        {(drive.pending || drive.route || distance!==null) && <p role="status">{drive.route ? roadEstimate(drive.route) :
          drive.pending ? "Checking driving distance…" : roughDriveRange(distance)}</p>}
        {!drive.route && !drive.pending && distance!==null && <p>Based on straight-line distance and assumes a road-only trip. Open directions for the route and current traffic.</p>}
        {villa?.approximate && distance!==null && <p>From the approximate villa location.</p>}
        {directions && <a className="activity-directions" href={directions} target="_blank" rel="noreferrer">Open driving directions</a>}
        {discovery ? <><p>{destination.description} Visit the venue’s website for details.</p>
          <a className="activity-directions" href={destination.website} target="_blank" rel="noreferrer">Visit venue website</a></> : <>
          {!destination.position && <p>Confirm the meeting point with the provider before travelling.</p>}
          {gallery?.photos.length>0 && <ExperienceGallery key={destination.id} name={destination.name} {...gallery}/>}
        </>}
        </div>
      </details>}
      {destination && !discovery && activityPackages(destination).length===0 &&
        <p className="activity-vendor-unavailable">This vendor has no bookable packages yet.</p>}
    </div>
  </>;
}
