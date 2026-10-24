import type { Document, FeedResponse, Graph, ChatRequest, ChatResponse, Flashcards, Quiz } from "../types/contracts";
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

export async function askQuestion(body: ChatRequest, signal: AbortSignal): Promise<ChatResponse> {
  const session = await fetch(`${base}/api/session`, { method: 'POST', credentials: 'include', signal });
  if (!session.ok) throw new Error('Could not establish a private session. Please try again.');
  const response = await fetch(`${base}/api/chat`, { method: 'POST', credentials: 'include', signal,
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(response.status === 503 ? 'The AI model is unavailable. Please try again later.' : response.status === 429 ? 'Too many questions at once. Please wait a minute and retry.' : response.status === 404 ? 'This document is unavailable in your session.' : 'An answer could not be verified. Try a more specific question.');
  return response.json();
}

export async function fetchRevision(id: string, signal: AbortSignal): Promise<[Flashcards, Quiz]> {
  return Promise.all(['flashcards', 'quiz'].map(async kind => {
    const response = await fetch(`${base}/api/documents/${encodeURIComponent(id)}/${kind}`, { signal, credentials: 'include' });
    if (!response.ok) throw new Error('Revision unavailable');
    return response.json();
  })) as Promise<[Flashcards, Quiz]>;
}
