import React from "react";
import UserAvatar from "../components/UserAvatar";

/**
 * Robust helper to resolve image URLs for relative paths, media objects, or full URLs.
 */
export const getImageUrl = (image) => {
  if (!image) return null;
  const path =
    typeof image === "string" ? image : image?.url || image?.path || null;
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (
    !trimmed ||
    trimmed === "null" ||
    trimmed === "undefined" ||
    trimmed === "/"
  ) {
    return null;
  }
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const base = (import.meta.env.VITE_IMAGE_URL || "").replace(/\/$/, "");
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${normalized}`;
};

/**
 * True when an image value points at the backend's placeholder picture
 * (`.../profile.png`, a phone screenshot). The server also returns it for any
 * missing file, so every "no real photo" case must be treated as empty and
 * shown as initials. Matches the file name in any folder and ignores query
 * strings, so it works for relative paths, `{ url, path }` objects and full URLs.
 */
export const isDefaultAvatar = (image) => {
  const url = getImageUrl(image);
  if (!url) return true;
  return /\/profile\.png$/i.test(url.split("?")[0]);
};

/** Resolved image URL only when it is a real upload; null for the placeholder. */
export const resolveRealImageUrl = (image) =>
  isDefaultAvatar(image) ? null : getImageUrl(image);

export const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="flex items-center gap-4 p-5 md:p-6 bg-white rounded-2xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
    <div
      className={`p-3.5 rounded-xl flex-shrink-0 ${
        colorClass || "bg-gray-100 text-gray-600"
      }`}
    >
      {Icon && <Icon className="w-7 h-7 md:w-8 md:h-8" aria-label={title} />}
    </div>
    <div className="min-w-0">
      <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
      <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mt-0.5">
        {value}
      </p>
    </div>
  </div>
);

export const NameCell = ({ name, avatar }) => (
  <div className="flex items-center gap-2">
    <UserAvatar image={avatar} name={name} size={32} />
    <span className="text-gray-800 font-medium truncate">{name}</span>
  </div>
);

export const InfoRow = ({ label, value, valueClass }) => {
  let displayValue = value;
  if (value && typeof value === "object" && !React.isValidElement(value)) {
    if (value.startTime && value.endTime) {
      displayValue = `${value.startTime} - ${value.endTime}`;
    } else if (value.start && value.end) {
      displayValue = `${value.start} - ${value.end}`;
    } else if (value.name) {
      displayValue = value.name;
    } else {
      displayValue = Object.values(value).filter(Boolean).join(" - ") || "—";
    }
  }

  return (
    <div className="flex items-start gap-2 py-1.5 border-b border-gray-50 last:border-0">
      <span className="w-28 text-xs font-semibold text-gray-500 uppercase tracking-wide flex-shrink-0 pt-0.5">
        {label}
      </span>
      <span
        className={`flex-1 font-medium text-gray-800 text-sm break-words ${
          valueClass || ""
        }`}
      >
        {displayValue || "—"}
      </span>
    </div>
  );
};
