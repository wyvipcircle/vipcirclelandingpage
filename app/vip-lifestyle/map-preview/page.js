import Link from "next/link";
import { connection } from "next/server";
import { loadVendorDemoPins } from "../../cms/managed-catalog";
import { getContent } from "../../cms/store";
import { Header } from "../../interactions";
import { PublicPage } from "../../site";
import { VendorMap } from "../vendor-map";
import { vendorPreviewLocations } from "./locations";
import "../../vip-stay/[id]/property.css";

export const metadata = {
  title:"Vendor Map Preview | VIPCIRCLE",
  robots:{index:false,follow:false},
};

export default async function VendorMapPreview() {
  await connection();
  const [{showcaseCards},demoPins] = await Promise.all([getContent("vip-lifestyle"),loadVendorDemoPins()]);
  const locations = vendorPreviewLocations(showcaseCards,demoPins);
  const examples = locations.filter(item=>item.preview).length;
  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-lifestyle"/></div>
    <section className="wide lifestyle-category-content" aria-labelledby="vendor-preview-title">
      <Link className="lifestyle-back" href="/vip-lifestyle">Back to VIP Lifestyle</Link>
      <h1 id="vendor-preview-title">Vendor map preview</h1>
      <p className="lifestyle-directory-note">{locations.length} published vendors · {examples} preview pins</p>
      <VendorMap locations={locations} overview wholeIslandPreview/>
    </section>
  </PublicPage>;
}
