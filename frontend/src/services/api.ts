import type { Document, FeedResponse, Graph, ChatRequest, ChatResponse, Flashcards, Quiz } from "../types/contracts";
import type { Job, RelatedResponse, MetricsResponse } from '../types/contracts';
import type { SourceCatalogResponse, SourcePreviewResponse } from '../types/contracts';
const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

async function request<T>(path: string, signal: AbortSignal, init: RequestInit = {}): Promise<T> {
  const response = await fetch(base + path, { ...init, signal, credentials: 'include' });
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: 'The admin token was not accepted.', 403: 'This app origin is not allowed by the server.',
      404: 'This item is unavailable or your private session has expired.',
      413: 'Choose a PDF smaller than 10 MiB.', 415: 'Choose a valid PDF file.',
      422: 'The request could not be processed. Check the file or search text.',
      429: 'The session processing limit was reached. Please try again later.',
      503: 'This service is not configured or is temporarily unavailable.',
    };
    throw new Error(messages[response.status] ?? 'The request failed. Please try again.');
  }
  return response.json() as Promise<T>;
}

export async function startSession(signal: AbortSignal) {
  await request('/api/session', signal, { method: 'POST' });
}
export async function uploadPdf(file: File, signal: AbortSignal): Promise<Job> {
  await startSession(signal);
  const body = new FormData(); body.append('file', file);
  return request('/api/documents/upload', signal, { method: 'POST', body });
}
export async function importResearch(topic: string, signal: AbortSignal): Promise<Job> {
  await startSession(signal);
  return request('/api/topics/generate', signal, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic }) });
}
export async function generateLearning(id: string, level: string, signal: AbortSignal): Promise<Job> {
  await startSession(signal);
  return request(`/api/documents/${encodeURIComponent(id)}/generate?level=${encodeURIComponent(level)}`, signal, { method: 'POST' });
}
export const fetchJob = (id: string, signal: AbortSignal) => request<Job>('/api/jobs/' + encodeURIComponent(id), signal);
export const fetchRelated = (id: string, signal: AbortSignal) => request<RelatedResponse>(`/api/documents/${encodeURIComponent(id)}/related`, signal);
export const fetchMetrics = (token: string, signal: AbortSignal) => request<MetricsResponse>('/api/admin/metrics', signal, { headers: { Authorization: 'Bearer ' + token } });
export const fetchSourceCatalog = (signal: AbortSignal) => request<SourceCatalogResponse>('/api/source-catalog', signal);
export const fetchSourcePreviews = (signal: AbortSignal) => request<SourcePreviewResponse>('/api/source-previews', signal);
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
