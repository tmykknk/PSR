"use client";

import { useEffect, useState } from "react";

function buildFallbackImage(label: string): string {
  const initial = (label.trim().charAt(0) || "?").toUpperCase();
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
    '<rect width="96" height="96" rx="48" fill="#1f2937"/>' +
    '<circle cx="48" cy="48" r="45" fill="none" stroke="#20D05D" stroke-width="6"/>' +
    '<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#e5e7eb" font-family="Arial, sans-serif" font-size="40" font-weight="700">' +
    initial +
    "</text></svg>";
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

export function Thumbnail({
  src,
  label,
  shape,
}: {
  src: string | null;
  label: string;
  shape: "square" | "circle";
}) {
  const [hasImageError, setHasImageError] = useState(false);
  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-lg";
  const imageSrc = src && !hasImageError ? src : buildFallbackImage(label);

  useEffect(() => {
    setHasImageError(false);
  }, [src, label]);

  return (
    <img
      src={imageSrc}
      alt=""
      className={["w-full h-full object-cover", shapeClass].join(" ")}
      loading="lazy"
      onError={() => setHasImageError(true)}
    />
  );
}
