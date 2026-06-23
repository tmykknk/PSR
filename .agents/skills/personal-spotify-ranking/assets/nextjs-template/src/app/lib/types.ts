export interface LastfmImage {
  "#text": string;
  size: "small" | "medium" | "large";
}

export interface LastfmTrack {
  name: string;
  playcount: string;
  mbid: string;
  url: string;
  artist: {
    name: string;
    mbid: string;
    url: string;
  };
  image: LastfmImage[];
}

export interface LastfmArtist {
  name: string;
  playcount: string;
  mbid: string;
  url: string;
  image: LastfmImage[];
}
