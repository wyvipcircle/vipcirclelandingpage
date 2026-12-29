"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";
import { ExperienceGallery } from "../experience-gallery";
import { activityGallery } from "../activity-gallery";
import { activityPackages } from "../activity-packages";
import { ActivityCalendar } from "../activity-calendar";
import { ActivityVendorPicker } from "./activity-vendor-picker";
import { activityDateInTrip, bookingDate, bookingDateFormat } from "../booking-selection";

export function ActivityDialog({ activity: initialActivity, today, checkIn, checkOut, initial, categories, category, villa, selectedVendorId, onClose, onAdd }) {
  const chooseVendor = Boolean(categories?.length);
  const [activeCategory, setActiveCategory] = useState(category);
  const [selected, setSelected] = useState(selectedVendorId ?? (initial ? initialActivity?.id : null));
  const [step, setStep] = useState(chooseVendor ? "vendor" : "package");
  const options = categories?.find(([key]) => key === activeCategory)?.[1] ?? [];
  const selectVendor = useCallback((id) => { if (id !== "property") setSelected(id); }, []);
  const activity = chooseVendor ? options.find(({ id }) => id === selected) : initialActivity;
  const dialog = useRef(null);
  const firstDate = checkIn > today ? checkIn : today;
  const [date, setDate] = useState(initial?.date ?? "");
  const [packageId, setPackageId] = useState(initial?.packageId ?? "");
  const packages = activity ? activityPackages(activity) : [];
  const gallery = activity && !chooseVendor ? activityGallery(activity, packages) : null;
  const categoryName = options[0]?.categoryName || options[0]?.name;

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => { if (modal.open) modal.close(); };
  }, []);

  useEffect(() => {
    dialog.current.scrollTop = 0;
  }, [step]);

  function continueToPackage() {
    const existing = initialActivity?.id === selected ? initial : null;
    setDate(existing?.date ?? "");
    setPackageId(existing?.packageId ?? "");
    setStep("package");
  }

  const validDate = date && activityDateInTrip(date, today, checkIn, checkOut);
  const selectedPackage = packages.find(({ id }) => id === packageId);
  const validPackage = Boolean(selectedPackage);
  const packagePhotos = selectedPackage && (chooseVendor || selectedPackage.gallery?.length)
    ? [...new Set([selectedPackage.image, ...(selectedPackage.gallery || [])].filter(Boolean))] : [];
  const dateHeading = <>
    <h3 id="activity-date-title">Choose a date</h3>
    {activity?.note && <p className="trip-body-copy">{activity.note}</p>}
  </>;

  return <dialog className={`activity-dialog${chooseVendor ? " activity-dialog-vendors" : ""}`} data-step={step} ref={dialog} aria-labelledby="activity-dialog-title" onCancel={(event) => {
    event.preventDefault();
    onClose();
  }}>
    <header>
      <div><p className="eyebrow">{chooseVendor
        ? step === "vendor" ? "Step 1 of 2 · Choose a vendor" : "Step 2 of 2 · Package and date"
        : activity.reviewOnly ? "Trip extras" : "VIP Lifestyle"}</p>
        <h2 id="activity-dialog-title">{step === "vendor" ? categoryName : activity.name}</h2></div>
      <button type="button" className="trip-icon-button" aria-label="Close add-on chooser" onClick={onClose}><StayIcon name="close" /></button>
    </header>
    {step === "vendor" ? <div className="activity-dialog-content">
      <ActivityVendorPicker key={activeCategory} options={options} villa={villa} selected={selected} onSelect={selectVendor}
        categoryControl={<label className="activity-option">Category
        <select aria-label="Activity category" value={activeCategory} onChange={(event) => {
          setActiveCategory(event.target.value);
          setSelected(null);
        }}>
          {categories.map(([key, entries]) => <option key={key} value={key}>{entries[0].categoryName || entries[0].name}</option>)}
        </select>
      </label>}/>
    </div> : <div className="activity-dialog-content">
      {!chooseVendor && <ExperienceGallery key={activity.id} name={activity.name} {...gallery} />}
      <fieldset className="activity-packages">
        <legend>{chooseVendor ? "Choose your experience" : packages.length > 1 ? "Compare packages" : "Choose a package"}</legend>
        <div className="activity-package-list">
        {packages.map((option, index) => {
          const photo = !chooseVendor && (option.image || gallery.photos[index % gallery.photos.length] ||
            (!activity.vendor ? "/media/lifestyle-excursions.webp" : null));
          const picked = packageId === option.id;
          const rate = option.rate?.match(/^([A-Z]{3})\s+(.+)$/);
          return <label className={`activity-package${chooseVendor ? "" : " photo-card"}`} data-no-photo={(!chooseVendor && !photo) || undefined} key={option.id}>
          <input type="radio" name="activity-package" value={option.id} checked={picked} onChange={() => setPackageId(option.id)} />
          {photo && <img src={photo} alt="" />}
          <span className="activity-package-copy">
            <span className="activity-package-choice">{packages.length > 1 ? "Package " + String.fromCharCode(65 + index) : "Package"}{!chooseVendor && picked && " · Selected"}</span>
            <strong>{option.name}</strong>
            {!chooseVendor && option.rate && <span>{option.rate}</span>}
            {option.optionDetails && <span>{option.optionDetails}</span>}
            {option.description && <span>{option.description}</span>}
            {chooseVendor && option.rate && <span className="activity-package-rate">{rate && <small>{rate[1]}</small>} {rate?.[2] || option.rate}</span>}
            {option.includes.length > 0 && <>
              <span className="activity-include-label">Includes</span>
              <span role="list">{option.includes.map((item) => <span role="listitem" key={item}>
                {chooseVendor ? <StayIcon name="check" /> : "• "}{item}
              </span>)}</span>
            </>}
            {chooseVendor && <span className="activity-package-action" aria-hidden="true">{picked && <StayIcon name="check" />}{picked ? "Selected" : "Select package"}</span>}
          </span>
          </label>;
        })}
        </div>
      </fieldset>
      <section className="activity-date-section" aria-labelledby="activity-date-title">
        {!chooseVendor && dateHeading}
        <ActivityCalendar key={activity.id} firstDate={firstDate} lastDate={checkOut} date={date} onChange={setDate}
          caption={chooseVendor ? dateHeading : undefined} />
      </section>
      {packagePhotos.length > 0 && (chooseVendor ? <details className="activity-gallery-details" key={selectedPackage.id}>
        <summary>Package photos</summary>
        <ExperienceGallery name={selectedPackage.name} photos={packagePhotos} />
      </details> : <ExperienceGallery key={selectedPackage.id} name={selectedPackage.name} photos={packagePhotos} />)}
    </div>}
    <footer>
      {step === "vendor" ? <>
        <div className="activity-selection-summary" aria-live="polite">
          {activity && <><p className="eyebrow">Selected vendor</p>
            <p>{[activity.name, activity.mapPin?.location || activity.location].filter(Boolean).join(" · ")}</p></>}
        </div>
        <button type="button" className="button button-primary" disabled={!packages.length} onClick={continueToPackage}>
          Choose package <StayIcon name="arrow" />
        </button>
      </> : <>
        {chooseVendor && <button type="button" className="button activity-back" onClick={() => setStep("vendor")}>
          <StayIcon name="left" /> Back to vendors
        </button>}
        {chooseVendor && <div className="activity-selection-summary" aria-live="polite">
          {selectedPackage && <>
            <p>{selectedPackage.name}{validDate && ` · ${bookingDateFormat.format(bookingDate(date))}`}</p>
            {selectedPackage.rate && <strong>{selectedPackage.rate}</strong>}
          </>}
        </div>}
        <button type="button" className="button button-primary" disabled={!validDate || !validPackage} onClick={() => onAdd({ date, packageId }, activity.id)}>
          {initial && activity.id === initialActivity?.id ? "Save package" : "Add to trip"} <StayIcon name="arrow" />
        </button>
      </>}
    </footer>
  </dialog>;
}
