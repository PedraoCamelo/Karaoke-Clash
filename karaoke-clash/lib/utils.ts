import stringSimilarity from "string-similarity";

export interface NormalizedTrack {
  title: string;
  artist: string;
}

// Limpeza de títulos do YouTube
function cleanYoutubeTitle(title: string): string {
  return title
    .replace(/\s*\((official\s*)?(music\s*)?video\)/gi, '')
    .replace(/\s*\[(official\s*)?(music\s*)?video\]/gi, '')
    .replace(/\s*\(audio\)/gi, '')
    .replace(/\s*\(lyric(s)?\s*video\)/gi, '')
    .replace(/\s*(HD|4K|HQ|1080p|720p)\s*/gi, ' ')
    .replace(/\s*\(.*?remaster(ed)?.*?\)/gi, '') // versões remasterizadas
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Separa artista e título de strings do YouTube
function parseTrackFromYoutube(rawTitle: string, channelTitle?: string): NormalizedTrack {
  const cleaned = cleanYoutubeTitle(rawTitle);
  // Tenta separador comum
  const separators = [' - ', ' – '];
  for (const sep of separators) {
    const idx = cleaned.indexOf(sep);
    if (idx !== -1) {
      return {
        artist: cleaned.substring(0, idx).trim(),
        title: cleaned.substring(idx + sep.length).trim(),
      };
    }
  }
  // Fallback: o título completo como título e o canal como artista, se disponível
  return {
    artist: channelTitle ? channelTitle.toLowerCase() : '',
    title: cleaned,
  };
}

// Normaliza faixa vinda do Spotify ou YouTube
export function normalizeTrack(track: any): NormalizedTrack {
  if (track.name && track.artists) {
    return {
      title: track.name.toLowerCase(),
      artist: track.artists[0].name.toLowerCase(),
    };
  }
  // YouTube
  return parseTrackFromYoutube(track.title, track.channelTitle);
}

// Cruza duas listas e retorna matches com score > threshold
export function findMatches(
  listA: NormalizedTrack[],
  listB: NormalizedTrack[]
): { matchTitle: string; matchArtist: string; score: number }[] {
  const matches: { matchTitle: string; matchArtist: string; score: number }[] = [];

  for (const a of listA) {
    const candidates = listB.map((b) => ({
      track: b,
      scoreTitle: stringSimilarity.compareTwoStrings(a.title, b.title),
      scoreArtist:
        a.artist && b.artist
          ? stringSimilarity.compareTwoStrings(a.artist, b.artist)
          : 0,
    }));

    candidates.sort(
      (x, y) =>
        y.scoreTitle * 0.6 + y.scoreArtist * 0.4 -
        (x.scoreTitle * 0.6 + x.scoreArtist * 0.4)
    );

    const best = candidates[0];
    const combined = best.scoreTitle * 0.6 + best.scoreArtist * 0.4;
    if (combined > 0.65){
      matches.push({
        matchTitle: a.title,
        matchArtist: a.artist,
        score: combined,
      });
    }
  }

  // Remove duplicatas (mesmo título e artista)
  return matches.filter(
    (m, i, self) =>
      self.findIndex(
        (t) =>
          t.matchTitle === m.matchTitle && t.matchArtist === m.matchArtist
      ) === i
  );
}