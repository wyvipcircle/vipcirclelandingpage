"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";
import { ExperienceGallery } from "../experience-gallery";
import { activityGallery } from "../activity-gallery";
import { activityPackages } from "../activity-packages";
import { ActivityCalendar } from "../activity-calendar";
import { ActivityVendorPicker } from "./activity-vendor-picker";
import { activityDateInTrip } from "../booking-selection";

export function ActivityDialog({ activity: initialActivity, today, checkIn, checkOut, initial, categories, category, villa, onClose, onAdd }) {
  const chooseVendor = Boolean(categories?.length);
  const [activeCategory, setActiveCategory] = useState(category);
  const [selected, setSelected] = useState(initial ? initialActivity?.id : null);
  const [step, setStep] = useState(chooseVendor ? "vendor" : "package");
  const [farthest, setFarthest] = useState(false);
  const options = categories?.find(([key]) => key === activeCategory)?.[1] ?? [];
  const selectVendor = useCallback((id) => { if (id !== "property") setSelected(id); }, []);
  const activity = chooseVendor ? options.find(({ id }) => id === selected) : initialActivity;
  const dialog = useRef(null);
  const firstDate = checkIn > today ? checkIn : today;
  const [date, setDate] = useState(initial?.date ?? "");
  const [packageId, setPackageId] = useState(initial?.packageId ?? "");
  const packages = activity ? activityPackages(activity) : [];
  const gallery = activity ? activityGallery(activity, packages) : null;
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

  return <dialog className={`activity-dialog${chooseVendor ? " activity-dialog-vendors" : ""}`} ref={dialog} aria-labelledby="activity-dialog-title" onCancel={(event) => {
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
      <label className="activity-option">
        Activity category
        <select value={activeCategory} onChange={(event) => {
          setActiveCategory(event.target.value);
          setSelected(null);
        }}>
          {categories.map(([key, entries]) => <option key={key} value={key}>{entries[0].categoryName || entries[0].name}</option>)}
        </select>
      </label>
      <ActivityVendorPicker options={options} villa={villa} selected={selected} onSelect={selectVendor}
        farthest={farthest} onDistanceOrder={setFarthest} />
    </div> : <div className="activity-dialog-content">
      {!chooseVendor && <ExperienceGallery key={activity.id} name={activity.name} {...gallery} />}
      <fieldset className="activity-packages">
        <legend>{packages.length > 1 ? "Compare packages" : "Choose a package"}</legend>
        <div className="activity-package-list">
        {packages.map((option, index) => {
          const photo = option.image || gallery.photos[index % gallery.photos.length] ||
            (!activity.vendor ? "/media/lifestyle-excursions.webp" : null);
          return <label className="activity-package photo-card" data-no-photo={!photo || undefined} key={option.id}>
          <input type="radio" name="activity-package" value={option.id} checked={packageId === option.id} onChange={() => setPackageId(option.id)} />
          {photo && <img src={photo} alt="" />}
          <span className="activity-package-copy">
            <span className="activity-package-choice">{packages.length > 1 ? "Package " + String.fromCharCode(65 + index) : "Package"}{packageId === option.id && " · Selected"}</span>
            <strong>{option.name}</strong>{option.rate && <span>{option.rate}</span>}
            {option.optionDetails && <span>{option.optionDetails}</span>}
            {option.description && <span>{option.description}</span>}
            <span className="activity-include-label">Includes</span>
            <span role="list">{option.includes.map((item) => <span role="listitem" key={item}>• {item}</span>)}</span>
          </span>
          </label>;
        })}
        </div>
      </fieldset>
            <section className="activity-date-section" aria-labelledby="activity-date-title">
        <h3 id="activity-date-title">Choose a date</h3>
        {activity.note && <p className="trip-body-copy">{activity.note}</p>}
        <ActivityCalendar key={activity.id} firstDate={firstDate} lastDate={checkOut} date={date} onChange={setDate} />
      </section>
      {selectedPackage?.gallery?.length > 0 &&
        <ExperienceGallery key={selectedPackage.id} name={selectedPackage.name}
          photos={[...new Set([selectedPackage.image, ...selectedPackage.gallery].filter(Boolean))]}/>}

    </div>}
    <footer>
      {step === "vendor" ? <button type="button" className="button button-primary" disabled={!packages.length} onClick={continueToPackage}>
        Continue <StayIcon name="arrow" />
      </button> : <>
        {chooseVendor && <button type="button" className="button activity-back" onClick={() => setStep("vendor")}>
          <StayIcon name="left" /> Back to vendors
        </button>}
        <button type="button" className="button button-primary" disabled={!validDate || !validPackage} onClick={() => onAdd({ date, packageId }, activity.id)}>
          {initial && activity.id === initialActivity?.id ? "Save package" : "Add to trip"} <StayIcon name="arrow" />
        </button>
      </>}
    </footer>
  </dialog>;
}
