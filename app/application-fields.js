import { baliAreas, otherBaliArea } from "./application-areas";
import { creatorApplicationPlatforms } from "./creator-application-platforms";
import { lifestyleEditorial } from "./vip-lifestyle/categories";
import { useState } from "react";
import { noPropertyOta, otherPropertyOta, otherPropertyPms, propertyOtaOptions, propertyPmsOptions } from "./property-application-options";

function HostPlatformFields() {
  const [otas, setOtas] = useState([]);
  const [pms, setPms] = useState("");

  function toggleOta(option, checked) {
    setOtas((selected) => {
      if (!checked) return selected.filter((item) => item !== option);
      if (option === noPropertyOta) return [option];
      return [...selected.filter((item) => item !== noPropertyOta), option];
    });
  }

  return <>
    <fieldset className="host-ota">
      <legend>Which OTAs do you use? (optional)</legend>
      <p className="form-note">Select all that apply.</p>
      <div className="host-ota-options">
        {propertyOtaOptions.map((option) => (
          <div key={option} className={option === otherPropertyOta || option === noPropertyOta ? "host-ota-wide" : undefined}>
            <label>
              <input type="checkbox" name="otas" value={option} checked={otas.includes(option)}
                onChange={(event) => toggleOta(option, event.target.checked)} />
              {option}
            </label>
            {option === otherPropertyOta && otas.includes(otherPropertyOta) && (
              <label className="host-ota-custom">
                Other OTA name<input name="other_ota" maxLength={120} required />
              </label>
            )}
          </div>
        ))}
      </div>
    </fieldset>
    <label>
      Which property management system (PMS) do you use? (optional)
      <select name="pms" value={pms} onChange={(event) => setPms(event.target.value)}>
        <option value="">Select a PMS</option>
        {propertyPmsOptions.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
    {pms === otherPropertyPms && <label>
      PMS name<input name="other_pms" maxLength={160} required />
    </label>}
  </>;
}

function BaliAreaFields({ label }) {
  const [area, setArea] = useState("");
  return (
    <>
      <label>{label}
        <select name="location" value={area} onChange={(event) => setArea(event.target.value)} required>
          <option value="">Select an area in Bali</option>
          {baliAreas.map((name) => <option key={name}>{name}</option>)}
          <option value={otherBaliArea}>Other area</option>
        </select>
      </label>
      {area === otherBaliArea && <label>Area name<input name="other_location" maxLength={120} required /></label>}
    </>
  );
}

function VendorCategoryFields() {
  const [category, setCategory] = useState("");
  return (
    <>
      <label>Vendor category
        <select name="vendor_category" value={category} onChange={(event) => setCategory(event.target.value)} required>
          <option value="">Select a category</option>
          {Object.entries(lifestyleEditorial).map(([id, { title }]) => <option key={id} value={id}>{title}</option>)}
          <option value="other">Other</option>
        </select>
      </label>
      {category === "other" && <label>Business category<input name="vendor_other_category" maxLength={60} required /></label>}
    </>
  );
}

function CreatorPlatformFields() {
  const [selected, setSelected] = useState({});

  return <>
    <fieldset className="host-ota creator-platforms">
      <legend>Which platforms do you use?</legend>
      <p className="form-note">Select at least one.</p>
      <div className="host-ota-options">
        {creatorApplicationPlatforms.map(({ key, label }) => (
          <label key={key}>
            <input type="checkbox" name="platforms" value={key} checked={Boolean(selected[key])}
              onChange={(event) => setSelected({ ...selected, [key]: event.target.checked })} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
    {creatorApplicationPlatforms.map(({ key, label, example }) => (
      <label key={key} hidden={!selected[key]}>{label} profile link
        <input name={key + "_url"} type="url" placeholder={example} maxLength={500}
          disabled={!selected[key]} required={Boolean(selected[key])} />
      </label>
    ))}
  </>;
}

export function ApplicationFields({ intent }) {
  const business = intent === "partner" || intent === "vendor";
  const nameLabel = intent === "partner" ? "Property name" : business ? "Business name" : "Name";

  return (
    <>
      <label>{nameLabel}<input name="name" autoComplete={business ? "organization" : "name"} maxLength={120} required /></label>
      {business && <label>Contact name<input name="contact_name" autoComplete="name" maxLength={120} required /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      {(business || intent === "creator") && <label>{intent === "creator" ? "WhatsApp number" : "WhatsApp or phone (optional)"}
        <input name="contact_whatsapp" type="tel" autoComplete="tel" maxLength={25} placeholder="+62" required={intent === "creator"} />
      </label>}
      {intent === "partner" && <BaliAreaFields label="Property area" />}
      {intent === "creator" && <label>Where are you based?<input name="location" maxLength={120} placeholder="City or region" required /></label>}
      {intent === "vendor" && <BaliAreaFields label="Location" />}
      {intent === "partner" && (
        <>
          <label>
            Property type
            <select name="property_type" defaultValue="" required>
              <option value="">Select property type</option><option>Villa</option><option>Hotel</option><option>Resort</option>
            </select>
          </label>
          <label>Booking website (optional)<input name="booking_url" type="url" maxLength={500} /></label>
          <HostPlatformFields />
          <label>
            Which property management company do you use? (optional)
            <input name="property_management_company" maxLength={160} placeholder="Company name or Self-managed" />
          </label>
        </>
      )}
      {intent === "vendor" && <>
        <VendorCategoryFields />
        <label>Service offered<input name="service" maxLength={120} required /></label>
      </>}
      {intent === "creator" && <CreatorPlatformFields />}
      {intent !== "partner" && (
        <label>
          {intent === "creator" ? "Tell us briefly about yourself" : "Additional details (optional)"}
          <textarea name="description" rows={3} maxLength={800} required={intent === "creator"} />
        </label>
      )}
    </>
  );
}
