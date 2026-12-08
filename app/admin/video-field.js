export function VideoField({ name, label, source }) {
  return (
    <div className="cms-image-field">
      {source && <video src={source} width="128" height="72" muted playsInline controls preload="none" />}
      <div>
        <label>{label}
          <input type="file" name={name} accept="video/mp4,.mp4" />
          <small>MP4 up to 6 MB. The site loops the first 15 seconds without sound.</small>
        </label>
        {source && (
          <label className="cms-check"><input type="checkbox" name={`${name}-remove`} /> Remove current video</label>
        )}
      </div>
    </div>
  );
}
