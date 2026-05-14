"use client";

import { useState, FormEvent } from "react";

type Match = {
  matchTitle: string;
  matchArtist: string;
  score: number;
};

export default function Home() {
  const [link1, setLink1] = useState("");
  const [link2, setLink2] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playlist1: link1, playlist2: link2 }),
      });
      const data = await res.json();

      if (res.ok) {
        setMatches(data.matches);
      } else {
        setError(data.error || "Erro desconhecido");
      }
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 dark:bg-black font-sans px-4">
      <main className="w-full max-w-xl bg-white dark:bg-black rounded-2xl p-8 shadow-md border border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl font-bold text-center text-black dark:text-zinc-50 mb-6">
          🎤 Karaokê Clash
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="url"
            placeholder="Link da playlist 1 (Spotify ou YouTube)"
            value={link1}
            onChange={(e) => setLink1(e.target.value)}
            required
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2 text-black dark:text-zinc-50 placeholder:text-zinc-500"
          />
          <input
            type="url"
            placeholder="Link da playlist 2 (Spotify ou YouTube)"
            value={link2}
            onChange={(e) => setLink2(e.target.value)}
            required
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2 text-black dark:text-zinc-50 placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full bg-foreground text-background font-medium transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] disabled:opacity-60"
          >
            {loading ? "Procurando matches..." : "🔍 Achar músicas em comum"}
          </button>
        </form>

        {error && (
          <p className="mt-4 text-red-500 dark:text-red-400 text-center text-sm">
            {error}
          </p>
        )}

        {matches.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-black dark:text-zinc-50 mb-3">
              🎵 Músicas que os dois conhecem ({matches.length})
            </h2>
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {matches.map((m, i) => (
                <li
                  key={i}
                  className="text-sm text-zinc-800 dark:text-zinc-200 border-b border-zinc-100 dark:border-zinc-800 pb-1"
                >
                  <strong>{m.matchTitle}</strong> – {m.matchArtist}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}