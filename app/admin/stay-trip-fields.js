import { stayTrip, tripGroups } from "../vip-stay/trip";

export function StayTripFields({ card }) {
  const trip = card ? stayTrip(card) : {};
  return <details className="cms-fields">
    <summary>Property detail &amp; booking</summary>
    <div className="cms-form">
      <input type="hidden" name="trip-edit" value="1" />
      <label>About the property
        <textarea name="trip-description" rows={4} maxLength={1600} defaultValue={trip.description} />
      </label>
      <label>Property map pin (latitude, longitude)
        <input name="trip-coordinates" placeholder="-8.8109, 115.1606" maxLength={40} defaultValue={trip.coordinates} />
      </label>
      {tripGroups.map(({ key, label, slots, photo, fields }) => <details className="cms-fields" key={key}>
        <summary>{label}</summary>
        <div className="cms-form">
          {key === "gallery" && <small>The main property photo is shown first. Add genuine property photos here.</small>}
          {key === "units" && <small>Leave empty to offer one reservation for the entire property.</small>}
          {key === "activities" && <small>Enter a pin to show the activity on the map. Leave blank for services that come to the villa.</small>}
          {Array.from({ length: slots }, (_, index) => {
            const item = trip[key]?.[index];
            const prefix = `trip-${key}-${index}`;
            return <details className="cms-fields" key={prefix}>
              <summary>{item?.name || `Slot ${index + 1}`}</summary>
              <div className="cms-form">
                {fields.map(([field, title, maxLength]) => <label key={field}>{title}
                  <input name={`${prefix}-${field}`} maxLength={maxLength} defaultValue={item?.[field]} />
                </label>)}
                {photo && <label>Photo
                  {item?.photo && <img className="cms-card-thumb" width="70" height="51" src={item.photo} alt="" />}
                  <input type="file" name={`${prefix}-photo`} accept="image/jpeg,image/png,image/webp,image/avif" />
                </label>}
                {item && <label className="cms-check"><input type="checkbox" name={`${prefix}-remove`} /> Clear this slot</label>}
              </div>
            </details>;
          })}
        </div>
      </details>)}
      <small>Save up to 8 MB of images at a time.</small>
    </div>
  </details>;
}
