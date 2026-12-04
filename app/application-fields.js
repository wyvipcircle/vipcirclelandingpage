import { propertyOtaOptions } from "./property-application-options";

export function ApplicationFields({ intent }) {
  const business = intent === "partner" || intent === "vendor";
  const nameLabel = intent === "partner" ? "Property name" : business ? "Business name" : "Name";

  return (
    <>
      <label>{nameLabel}<input name="name" autoComplete={business ? "organization" : "name"} maxLength={120} required /></label>
      {business && <label>Contact name<input name="contact_name" autoComplete="name" maxLength={120} required /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      {business && <label>Location<input name="location" maxLength={120} required /></label>}
      {intent === "partner" && (
        <>
          <label>
            Property type
            <select name="property_type" defaultValue="" required>
              <option value="">Select property type</option><option>Villa</option><option>Hotel</option><option>Resort</option>
            </select>
          </label>
          <label>Booking website (optional)<input name="booking_url" type="url" maxLength={500} /></label>
          <label>
            Which OTA do you primarily use? (optional)
            <select name="primary_ota" defaultValue="">
              <option value="">Select a booking platform</option>
              {propertyOtaOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Which property management company do you use? (optional)
            <input name="property_management_company" maxLength={160} placeholder="Company name or Self-managed" />
          </label>
        </>
      )}
      {intent === "vendor" && <label>Service offered<input name="service" maxLength={120} required /></label>}
      {intent === "creator" && (
        <>
          <label>Social handle<input name="handle" placeholder="@yourhandle" maxLength={51} required /></label>
          <label>Niche<input name="niche" maxLength={120} required /></label>
          <label>
            Primary platform
            <select name="platform" defaultValue="" required>
              <option value="">Select platform</option>
              <option value="instagram">Instagram</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option>
            </select>
          </label>
          <label>Social profile link<input name="social_url" type="url" placeholder="https://" maxLength={500} required /></label>
          <label>Link to your profile photo<input name="photo_url" type="url" placeholder="https://" maxLength={500} required /></label>
        </>
      )}
      {intent !== "partner" && (
        <label>
          {intent === "creator" ? "Introduce yourself" : "Additional details (optional)"}
          <textarea name="description" rows={3} maxLength={800} required={intent === "creator"} />
        </label>
      )}
    </>
  );
}
