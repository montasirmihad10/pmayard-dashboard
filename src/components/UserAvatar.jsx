import { useEffect, useState } from "react";
import { getImageUrl, isDefaultAvatar } from "../utils/utils";

// The backend's default picture (`.../profile.png`) is a placeholder that
// every user without an upload gets, and the server also returns it for any
// missing image file. Treat it as "no picture" and show initials instead.
// Secondary guard for the exact placeholder file (a 720x1600 phone
// screenshot), in case it is ever served from an unexpected path the name
// check would miss. Kept exact so real portrait photos are never hidden.
const isScreenshotShape = (img) =>
  img.naturalWidth === 720 && img.naturalHeight === 1600;

const COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
  "bg-cyan-100 text-cyan-700",
  "bg-orange-100 text-orange-700",
  "bg-indigo-100 text-indigo-700",
];

const getInitials = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
};

const colorFor = (name) => {
  const s = String(name || "");
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
  return COLORS[Math.abs(hash) % COLORS.length];
};

/**
 * Profile picture with an initials fallback.
 * `image` can be a full URL, a relative path or a `{ url, path }` object.
 */
export default function UserAvatar({ image, name, size = 40, className = "" }) {
  const url = getImageUrl(image);
  const usable = url && !isDefaultAvatar(image);
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [url]);

  const px = typeof size === "number" ? `${size}px` : size;
  const style = { width: px, height: px };

  if (usable && !failed) {
    return (
      <img
        src={url}
        alt={name || "User"}
        style={style}
        className={`flex-shrink-0 rounded-full object-cover bg-gray-100 ${className}`}
        onError={() => setFailed(true)}
        onLoad={(e) => isScreenshotShape(e.currentTarget) && setFailed(true)}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name || "User"}
      title={name || undefined}
      style={{ ...style, fontSize: `calc(${px} * 0.38)` }}
      className={`inline-flex flex-shrink-0 select-none items-center justify-center rounded-full font-semibold leading-none ${colorFor(
        name
      )} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
