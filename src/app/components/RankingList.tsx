import { pickImage } from "../lib/lastfm";
import { buildSpotifySearchUrl } from "../lib/spotify";
import type { LastfmArtist, LastfmTrack, Tab } from "../lib/types";
import { Thumbnail } from "./Thumbnail";

function formatPlayCount(playcount: string): string {
  return parseInt(playcount).toLocaleString();
}

export function RankingList({
  tab,
  tracks,
  artists,
}: {
  tab: Tab;
  tracks: LastfmTrack[];
  artists: LastfmArtist[];
}) {
  const hasItems = tab === "tracks" ? tracks.length > 0 : artists.length > 0;

  return (
    <div className="bg-neutral-900/20 border border-neutral-900 rounded-2xl p-2 sm:p-4 shadow-xl">
      {tab === "tracks" &&
        tracks.map((track, idx) => {
          const imageUrl = pickImage(track.image);
          const spotifySearchUrl = buildSpotifySearchUrl(
            track.name,
            track.artist?.name,
          );
          return (
            <a
              href={spotifySearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              key={track.mbid || track.name + idx}
              className="flex items-center gap-4 py-3 hover:bg-neutral-900/60 px-2 rounded-xl transition-all group"
            >
              <div className="w-5 text-center font-mono text-xs font-bold text-neutral-600 group-hover:text-[#20D05D]">
                {String(idx + 1).padStart(2, "0")}
              </div>
              <div className="w-10 h-10 bg-neutral-800 rounded-lg overflow-hidden shrink-0">
                <Thumbnail src={imageUrl} label={track.name} shape="square" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs sm:text-sm truncate group-hover:text-[#20D05D]">
                  {track.name}
                </p>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                  {track.artist.name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs sm:text-sm font-bold text-neutral-200">
                  {formatPlayCount(track.playcount)}
                </span>
                <span className="text-[9px] text-neutral-500 block uppercase tracking-wider font-semibold">
                  plays
                </span>
              </div>
            </a>
          );
        })}

      {tab === "artists" &&
        artists.map((artist, idx) => {
          const imageUrl = pickImage(artist.image);
          const spotifySearchUrl = buildSpotifySearchUrl(artist.name);
          return (
            <a
              href={spotifySearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              key={artist.mbid || artist.name + idx}
              className="flex items-center gap-4 py-3 hover:bg-neutral-900/60 px-2 rounded-xl transition-all group"
            >
              <div className="w-5 text-center font-mono text-xs font-bold text-neutral-600 group-hover:text-[#20D05D]">
                {String(idx + 1).padStart(2, "0")}
              </div>
              <div className="w-10 h-10 bg-neutral-800 rounded-full overflow-hidden shrink-0">
                <Thumbnail src={imageUrl} label={artist.name} shape="circle" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs sm:text-sm truncate group-hover:text-[#20D05D]">
                  {artist.name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs sm:text-sm font-bold text-neutral-200">
                  {formatPlayCount(artist.playcount)}
                </span>
                <span className="text-[9px] text-neutral-500 block uppercase tracking-wider font-semibold">
                  plays
                </span>
              </div>
            </a>
          );
        })}

      {!hasItems && (
        <div className="text-center py-16 text-neutral-500 text-xs font-medium">
          No listening statistics found for this profile.
        </div>
      )}
    </div>
  );
}
