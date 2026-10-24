import type { Document, FeedResponse, Graph } from "../types/contracts";
const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
export async function fetchFeed(
  mode: "latest" | "timeless",
  signal: AbortSignal,
): Promise<FeedResponse> {
  const response = await fetch(
    `${base}/api/feed?mode=${mode}&limit=50&offset=0`,
    { signal },
  );
  if (!response.ok)
    throw new Error(`Feed request failed (${response.status}).`);
  return response.json() as Promise<FeedResponse>;
}

export async function fetchDocument(id: string, signal: AbortSignal): Promise<Document> {
  const response = await fetch(`${base}/api/documents/${encodeURIComponent(id)}`, { signal, credentials: 'include' });
  if (!response.ok) throw new Error("Article unavailable");
  return response.json() as Promise<Document>;
}

export async function fetchGraph(id: string, signal: AbortSignal): Promise<Graph> {
  const response = await fetch(`${base}/api/documents/${encodeURIComponent(id)}/graph`, { signal, credentials: 'include' });
  if (!response.ok) throw new Error('Knowledge map unavailable');
  return response.json();
}
