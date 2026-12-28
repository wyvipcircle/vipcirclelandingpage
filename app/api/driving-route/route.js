import { loadManagedCatalog } from "../../cms/managed-catalog";
import { baliPin, journeyDestinations } from "../../vip-stay/map-locations";

const matches = (left,right) => left?.every((coordinate,index)=>coordinate===right[index]);

export async function GET(request) {
  const key=process.env.VIP_OPENROUTESERVICE_API_KEY;
  if (!key) return Response.json(null,{status:503});
  const {searchParams}=new URL(request.url);
  const origin=baliPin(searchParams.get("from")), destination=baliPin(searchParams.get("to"));
  if (!origin || !destination || matches(origin,destination)) return Response.json(null,{status:422});
  const catalog=await loadManagedCatalog();
  const property=Object.values(catalog?.properties || {}).some(item=>matches(baliPin(item?.coordinates),origin));
  const vendor=Object.values(catalog?.providers || {}).flat().some(item=>item.mapMode==="fixed" &&
    matches(baliPin([item.latitude,item.longitude]),destination));
  if (!property || (!vendor && !journeyDestinations.some(item=>matches(item.position,destination)))) {
    return Response.json(null,{status:404});
  }
  const routeUrl=new URL("https://api.heigit.org/openrouteservice/v2/directions/driving-car");
  routeUrl.search=new URLSearchParams({start:[...origin].reverse().join(","),end:[...destination].reverse().join(",")});
  try {
    const response=await fetch(routeUrl,{headers:{Authorization:key},next:{revalidate:21600},signal:AbortSignal.timeout(4500)});
    if (!response.ok) return Response.json(null,{status:503});
    const {features}=await response.json();
    const {geometry,properties}=features?.[0] || {};
    const {distance,duration}=properties?.summary || {};
    if (!Number.isFinite(distance) || !Number.isFinite(duration) || distance<=0 || duration<=0 ||
        geometry?.type!=="LineString" || geometry.coordinates?.length<2) return Response.json(null,{status:503});
    return Response.json({distance,duration,geometry});
  } catch {
    return Response.json(null,{status:503});
  }
}
