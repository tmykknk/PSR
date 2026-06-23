import type { LastfmImage } from "./types";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeImageUrl(value: string): string {
  return value.startsWith("http://") ? "https://" + value.slice(7) : value;
}

export function normalizeImages(value: unknown): LastfmImage[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((image) => {
    if (!isRecord(image)) return [];

    const text = asString(image["#text"]);
    const size = image.size;

    if (!text || (size !== "small" && size !== "medium" && size !== "large")) {
      return [];
    }

    return [{ "#text": normalizeImageUrl(text), size }];
  });
}

export async function fetchJson<T = unknown>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, init);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}
