import type { LastfmArtist, LastfmImage, LastfmTrack } from "./types";

const albumImageCache = new Map<string, LastfmImage[]>();
const artistImageCache = new Map<string, LastfmImage[]>();

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeImageUrl(value: string): string {
  return value.startsWith("http://") ? "https://" + value.slice(7) : value;
}

export function normalizeImages(value: unknown): LastfmImage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((image) => {
    if (!isRecord(image)) return [];
    const text = asString(image["#text"]);
    const size = image.size;
    if (size !== "small" && size !== "medium" && size !== "large") {
      return [];
    }
    return [{ "#text": normalizeImageUrl(text), size }];
  });
}

export function normalizeTracks(value: unknown): LastfmTrack[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((track) => {
    if (!isRecord(track) || !isRecord(track.artist)) return [];
    const name = asString(track.name);
    const artistName = asString(track.artist.name);
    const playcount = asString(track.playcount);
    if (!name || !artistName || !playcount) return [];
    return [
      {
        name,
        playcount,
        mbid: asString(track.mbid),
        url: asString(track.url),
        artist: {
          name: artistName,
          mbid: asString(track.artist.mbid),
          url: asString(track.artist.url),
        },
        image: normalizeImages(track.image),
      },
    ];
  });
}

export function normalizeArtists(value: unknown): LastfmArtist[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((artist) => {
    if (!isRecord(artist)) return [];
    const name = asString(artist.name);
    const playcount = asString(artist.playcount);
    if (!name || !playcount) return [];
    return [
      {
        name,
        playcount,
        mbid: asString(artist.mbid),
        url: asString(artist.url),
        image: normalizeImages(artist.image),
      },
    ];
  });
}

function albumCacheKey(artist: string, track: string): string {
  return artist.toLowerCase() + "::" + track.toLowerCase();
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  return response.json() as Promise<unknown>;
}

async function fetchAlbumImagesFromAlbumInfo({
  apiKey,
  artist,
  album,
}: {
  apiKey: string;
  artist: string;
  album: string;
}): Promise<LastfmImage[]> {
  const params = new URLSearchParams({
    method: "album.getinfo",
    api_key: apiKey,
    artist,
    album,
    format: "json",
  });
  const data = await fetchJson(
    "https://ws.audioscrobbler.com/2.0/?" + params.toString(),
  );
  if (!isRecord(data) || !isRecord(data.album)) {
    return [];
  }
  return normalizeImages(data.album.image);
}

async function fetchAlbumImagesForTrack({
  apiKey,
  artist,
  track,
}: {
  apiKey: string;
  artist: string;
  track: string;
}): Promise<LastfmImage[]> {
  const cacheKey = albumCacheKey(artist, track);
  const cached = albumImageCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    method: "track.getinfo",
    api_key: apiKey,
    artist,
    track,
    format: "json",
  });
  const data = await fetchJson(
    "https://ws.audioscrobbler.com/2.0/?" + params.toString(),
  );
  if (!isRecord(data) || !isRecord(data.track) || !isRecord(data.track.album)) {
    albumImageCache.set(cacheKey, []);
    return [];
  }

  const trackAlbumImages = normalizeImages(data.track.album.image);
  const albumTitle = asString(data.track.album.title);
  if (!albumTitle) {
    albumImageCache.set(cacheKey, trackAlbumImages);
    return trackAlbumImages;
  }

  const albumImages = await fetchAlbumImagesFromAlbumInfo({
    apiKey,
    artist,
    album: albumTitle,
  });
  const resolvedImages = pickImage(albumImages)
    ? albumImages
    : trackAlbumImages;
  albumImageCache.set(cacheKey, resolvedImages);
  return resolvedImages;
}

export async function enrichTracksWithAlbumImages(
  tracks: LastfmTrack[],
  apiKey: string,
): Promise<LastfmTrack[]> {
  return Promise.all(
    tracks.map(async (track) => {
      const albumImages = await fetchAlbumImagesForTrack({
        apiKey,
        artist: track.artist.name,
        track: track.name,
      });

      return albumImages.length > 0 ? { ...track, image: albumImages } : track;
    }),
  );
}

async function fetchArtistImagesByParams(
  params: URLSearchParams,
): Promise<LastfmImage[]> {
  const data = await fetchJson(
    "https://ws.audioscrobbler.com/2.0/?" + params.toString(),
  );

  if (!isRecord(data) || !isRecord(data.artist)) {
    return [];
  }

  return normalizeImages(data.artist.image);
}

async function fetchArtistImages({
  apiKey,
  artist,
  mbid,
}: {
  apiKey: string;
  artist: string;
  mbid: string;
}): Promise<LastfmImage[]> {
  const cacheKey = (mbid || artist).toLowerCase();
  const cached = artistImageCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const baseParams = new URLSearchParams({
    method: "artist.getInfo",
    api_key: apiKey,
    format: "json",
  });

  if (mbid) {
    const mbidParams = new URLSearchParams(baseParams);
    mbidParams.set("mbid", mbid);
    const mbidImages = await fetchArtistImagesByParams(mbidParams);
    if (pickImage(mbidImages)) {
      artistImageCache.set(cacheKey, mbidImages);
      return mbidImages;
    }
  }

  const artistParams = new URLSearchParams(baseParams);
  artistParams.set("artist", artist);
  artistParams.set("autocorrect", "1");
  const artistImages = await fetchArtistImagesByParams(artistParams);
  if (pickImage(artistImages)) {
    artistImageCache.set(cacheKey, artistImages);
  }
  return artistImages;
}

export async function enrichArtistsWithImages(
  artists: LastfmArtist[],
  apiKey: string,
): Promise<LastfmArtist[]> {
  return Promise.all(
    artists.map(async (artist) => {
      const images = await fetchArtistImages({
        apiKey,
        artist: artist.name,
        mbid: artist.mbid,
      });
      return pickImage(images) ? { ...artist, image: images } : artist;
    }),
  );
}

export function pickImage(images: LastfmImage[] | undefined): string | null {
  if (!Array.isArray(images)) return null;
  const order = ["large", "medium", "small"];
  for (const size of order) {
    const match = images.find((img) => img.size === size && img["#text"]);
    if (match) return match["#text"];
  }
  const any = images.find((img) => img["#text"]);
  return any ? any["#text"] : null;
}
