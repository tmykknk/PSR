"use client";

import { FormEvent, useEffect, useState } from "react";
import { ConfigPanel } from "./components/ConfigPanel";
import { PeriodSelector } from "./components/PeriodSelector";
import { RankingList } from "./components/RankingList";
import {
  enrichArtistsWithImages,
  enrichTracksWithAlbumImages,
  isRecord,
  normalizeArtists,
  normalizeTracks,
} from "./lib/lastfm";
import type { LastfmArtist, LastfmTrack, Period, Tab } from "./lib/types";

export default function App() {
  const [tab, setTab] = useState<Tab>("tracks");
  const [period, setPeriod] = useState<Period>("7day");
  const [tracks, setTracks] = useState<LastfmTrack[]>([]);
  const [artists, setArtists] = useState<LastfmArtist[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [apiKey, setApiKey] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [showConfig, setShowConfig] = useState<boolean>(false);

  useEffect(() => {
    const savedKey =
      localStorage.getItem("LASTFM_API_KEY") ||
      process.env.NEXT_PUBLIC_LASTFM_API_KEY ||
      "";
    const savedUser =
      localStorage.getItem("LASTFM_USER") ||
      process.env.NEXT_PUBLIC_LASTFM_USER ||
      "";

    if (savedKey && savedUser) {
      setApiKey(savedKey);
      setUsername(savedUser);
      setIsConfigured(true);
    }
  }, []);

  useEffect(() => {
    if (!isConfigured || !apiKey || !username) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const method =
          tab === "tracks" ? "user.gettoptracks" : "user.gettopartists";
        const url = `https://ws.audioscrobbler.com/2.0/?method=${method}&user=${encodeURIComponent(username)}&api_key=${encodeURIComponent(apiKey)}&period=${period}&limit=15&format=json`;

        const response = await fetch(url);
        if (!response.ok)
          throw new Error("API接続エラー。設定が正しいか確認してください。");

        const data: unknown = await response.json();
        if (isRecord(data) && data.error)
          throw new Error(
            typeof data.message === "string"
              ? data.message
              : "APIエラーが発生しました。",
          );

        if (tab === "tracks") {
          const normalizedTracks = normalizeTracks(
            isRecord(data) && isRecord(data.toptracks)
              ? data.toptracks.track
              : [],
          );
          setTracks(
            await enrichTracksWithAlbumImages(normalizedTracks, apiKey),
          );
        } else {
          const normalizedArtists = normalizeArtists(
            isRecord(data) && isRecord(data.topartists)
              ? data.topartists.artist
              : [],
          );
          setArtists(await enrichArtistsWithImages(normalizedArtists, apiKey));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "接続に失敗しました。");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tab, period, apiKey, username, isConfigured]);

  const handleSaveConfig = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!apiKey.trim() || !username.trim()) return;
    localStorage.setItem("LASTFM_API_KEY", apiKey.trim());
    localStorage.setItem("LASTFM_USER", username.trim());
    setIsConfigured(true);
    setShowConfig(false);
  };

  const handleResetConfig = () => {
    localStorage.removeItem("LASTFM_API_KEY");
    localStorage.removeItem("LASTFM_USER");
    setApiKey("");
    setUsername("");
    setIsConfigured(false);
    setTracks([]);
    setArtists([]);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans antialiased">
      <header className="border-b border-neutral-800 bg-neutral-900/40 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#20D05D] flex items-center justify-center shrink-0 font-black text-neutral-950 text-xs tracking-tighter">
              fm
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#20D05D]">
                Personal Spotify Ranking
              </h1>
              <p className="text-[11px] leading-4 text-neutral-300">
                Spotify を Last.fm
                にコネクトして自分の再生数ランキングをチェックしよう！
              </p>
              <p className="text-[10px] text-neutral-400">
                User: {isConfigured ? username : "Unconfigured"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-neutral-900 border border-neutral-800 p-1 rounded-full text-xs">
              <button
                onClick={() => setTab("tracks")}
                className={`px-4 py-1.5 rounded-full font-bold transition-all ${tab === "tracks" ? "bg-[#20D05D] text-neutral-950" : "text-neutral-400 hover:text-white"}`}
              >
                Tracks
              </button>
              <button
                onClick={() => setTab("artists")}
                className={`px-4 py-1.5 rounded-full font-bold transition-all ${tab === "artists" ? "bg-[#20D05D] text-neutral-950" : "text-neutral-400 hover:text-white"}`}
              >
                Artists
              </button>
            </div>
            {isConfigured && (
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                className="px-3 py-1.5 rounded-lg text-xs bg-[#d92323] hover:bg-[#f71414] text-white transition-colors"
              >
                Setup
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {(!isConfigured || showConfig) && (
          <ConfigPanel
            apiKey={apiKey}
            username={username}
            isConfigured={isConfigured}
            onApiKeyChange={setApiKey}
            onUsernameChange={setUsername}
            onSave={handleSaveConfig}
            onReset={handleResetConfig}
            onClose={() => setShowConfig(false)}
          />
        )}

        {isConfigured && (
          <>
            <PeriodSelector period={period} onChange={setPeriod} />

            {error && (
              <div className="bg-[#20D05D]/15 border border-[#20D05D]/40 text-[#20D05D] p-4 rounded-xl text-xs mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, index) => (
                  <div
                    key={index}
                    className="h-16 bg-neutral-900/40 border border-neutral-900 animate-pulse rounded-xl"
                  />
                ))}
              </div>
            ) : (
              <RankingList tab={tab} tracks={tracks} artists={artists} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
