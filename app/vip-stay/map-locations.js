import { mapPoint } from "./trip";

export const baliBounds = [[-8.96,114.4],[-7.99,115.8]];

export function baliPin(value) {
  const pin = Array.isArray(value) ? value : mapPoint(value);
  if (!pin || pin.length !== 2 || !pin.every(Number.isFinite)) return null;
  const [lat,lng] = pin;
  const [[south,west],[north,east]] = baliBounds;
  return lat >= south && lat <= north && lng >= west && lng <= east ? pin : null;
}

export const journeyDestinations = [{
  id:"finns-beach-club", name:"FINNS Beach Club", category:"nightlife",
  location:"Jalan Pantai Berawa, Canggu", position:[-8.6667652,115.1393984],
  description:"A beachfront stop at Berawa Beach.",
  website:"https://finnsbeachclub.com/location/",
}];

const radians = value => value*Math.PI/180;
export function crowDistance(origin,destination) {
  if (!origin || !destination) return null;
  const [a,b]=origin.map(radians);
  const [c,d]=destination.map(radians);
  const value=Math.sin((a-c)/2)**2+Math.cos(a)*Math.cos(c)*Math.sin((b-d)/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(value)));
}

export function drivingLink(origin,destination) {
  if (!destination) return null;
  return "https://www.google.com/maps/dir/?" + new URLSearchParams({
    api:"1",destination:destination.join(","),travelmode:"driving",
    ...(origin && {origin:origin.join(",")}),
  });
}

export function roadEstimate(route) {
  const km = route.distance/1000;
  return `About ${Math.max(1,Math.round(route.duration/60))} min by car · ${km < 1 ? Math.round(route.distance)+" m" : km.toFixed(1)+" km by road"}`;
}

export function roughDriveRange(km) {
  if (km == null) return null;
  const faster = Math.max(5,Math.floor((km*1.2/35)*12)*5);
  const slower = Math.max(faster+5,Math.ceil((km*1.65/20)*12)*5);
  return `Rough planning estimate: ${faster}–${slower} min by car`;
}
