let accessToken: string | null = null;
let tokenExpires = 0;

async function getAccessToken(): Promise<string> {
    if (accessToken && Date.now() < tokenExpires) return accessToken;

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error("Credenciais do Spotify não configuradas.");
    }

    const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization:
                "Basic " +
                Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
        },
        body: "grant_type=client_credentials",
    });

    if (!response.ok) throw new Error("Falha ao autenticar no Spotify.");

    const data = await response.json();
    const token: string = data.access_token;

    // Atualiza o cache
    accessToken = token;
    tokenExpires = Date.now() + data.expires_in * 1000;

    return token; // tipo string garantido
}

export async function getTracksFromSpotify(url: string): Promise<any[]> {
    const playlistId = url.split("/playlist/")[1]?.split("?")[0];
    if (!playlistId) throw new Error("ID da playlist não encontrado.");

    const token = await getAccessToken();
    const tracks: any[] = [];
    let next: string | null = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=50&market=BR`;
    let itemCount = 0;

    while (next) {
        const res: Response = await fetch(next, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
            const errorBody = await res.text();
            console.error(`Spotify API error ${res.status}: ${errorBody}`);
            throw new Error(`Spotify API error ${res.status}: ${errorBody}`);
        }

        const data: any = await res.json();
        tracks.push(...data.items.map((item: any) => item.track));
        next = data.next;
        itemCount += data.items.length;
        if (itemCount >= 10) break;
    }

    return tracks;
}