export function buildSpotifySearchUrl(name: string, artist?: string): string {
  const query = artist
    ? (name.trim() + " " + artist.trim()).trim()
    : name.trim();
  const safeQuery = query || "music";
  return "https://open.spotify.com/search/" + encodeURIComponent(safeQuery);
}
