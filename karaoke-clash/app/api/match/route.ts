import { NextRequest, NextResponse } from "next/server";
import { getTracksFromSpotify } from "@/lib/spotify";
import { getTracksFromYoutube } from "@/lib/youtube";
import { normalizeTrack, findMatches } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { playlist1, playlist2 } = await req.json();

    const [tracks1, tracks2] = await Promise.all([
      fetchTracks(playlist1),
      fetchTracks(playlist2),
    ]);

    const normalized1 = tracks1.map(normalizeTrack);
    const normalized2 = tracks2.map(normalizeTrack);

    const matches = findMatches(normalized1, normalized2);
    return NextResponse.json({ matches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function fetchTracks(url: string) {
  if (url.includes("spotify.com")) return getTracksFromSpotify(url);
  if (url.includes("youtube.com") || url.includes("youtu.be"))
    return getTracksFromYoutube(url);
  throw new Error("Link inválido. Use Spotify ou YouTube.");
}