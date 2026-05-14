export async function getTracksFromYoutube(url: string): Promise<any[]> {
  const urlObj = new URL(url);
  const playlistId = urlObj.searchParams.get("list");
  if (!playlistId) throw new Error("ID da playlist do YouTube não encontrado.");

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("Chave da API do YouTube não configurada.");

  let tracks: any[] = [];
  let nextPageToken = "";
  let itemCount = 0;

  do {
    const apiUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}&key=${apiKey}&pageToken=${nextPageToken}`;
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error("Erro ao buscar playlist do YouTube.");

    const data = await res.json();
    const items = data.items || [];
    for (const item of items) {
      tracks.push({
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
      });
      itemCount++;
      if (itemCount >= 50) break; // para após 50 músicas
    }
    nextPageToken = data.nextPageToken || "";
    if (itemCount >= 50) break; // sai do while
  } while (nextPageToken);

  return tracks;
}