import fs from 'node:fs/promises';
import path from 'node:path';

type Entry = {content: string; updatedAt: number};
const FRESH_FOR = 60 * 60 * 1000;
const RETAIN_FOR = 24 * FRESH_FOR;
const DOCUMENTS = ['privacy', 'terms', 'cookie'];
const IDS: Record<string, string> = {it: '20074969', en: '26236889'};

export function createLegalDocumentStore({
  fetchDocument = fetch,
  initialDocuments = {},
  cacheDirectory = path.join(process.cwd(), '.cache', 'iubenda'),
  now = Date.now,
}: {initialDocuments?: Record<string, Entry>; fetchDocument?: typeof fetch; cacheDirectory?: string; now?: () => number} = {}) {
  const cache = new Map<string, Entry>();
  const pending = new Map<string, Promise<Entry>>();
  const retryAfter = new Map<string, number>();

  async function get(language: string, document: string): Promise<Entry> {
    if (!Object.hasOwn(IDS, language) || !DOCUMENTS.includes(document)) throw new Error('Unknown legal document');
    const key = `${language}-${document}`;
    const file = path.join(cacheDirectory, `${key}.json`);
    let previous = cache.get(key);
    if (!previous) {
      try {
        const saved = JSON.parse(await fs.readFile(file, 'utf8'));
        if (valid(saved.content) && Number.isFinite(saved.updatedAt) && saved.updatedAt <= now()) {
          previous = saved;
          cache.set(key, saved);
        }
      } catch { /* The first request can start without a cached document. */ }
      // Prefer a newer persisted response to the official initial response shipped at deployment.
      const initial = initialDocuments[key];
      if (initial && valid(initial.content) && Number.isFinite(initial.updatedAt) && initial.updatedAt <= now()
        && (!previous || initial.updatedAt > previous.updatedAt)) previous = initial;
      if (previous) cache.set(key, previous);
    }
    if (previous && now() - previous.updatedAt < FRESH_FOR) return previous;
    if (now() < (retryAfter.get(key) ?? 0)) {
      if (previous && now() - previous.updatedAt < RETAIN_FOR) return previous;
      throw new Error('Legal document temporarily unavailable');
    }
    if (!pending.has(key)) {
      pending.set(key, (async () => {
        try {
          const type = document === 'terms' ? 'terms-and-conditions' : 'privacy-policy';
          const suffix = document === 'cookie' ? '/cookie-policy' : '';
          const load = async () => {
            const response = await fetchDocument(`https://www.iubenda.com/api/${type}/${IDS[language]}${suffix}/no-markup`, {
              signal: AbortSignal.timeout(10000), headers: {Accept: 'application/json'},
            });
            if (!response.ok) throw new Error(`Iubenda HTTP ${response.status}`);
            const result = await response.json();
            if (result.success !== true || !valid(result.content)) throw new Error('Invalid Iubenda document');
            return result.content as string;
          };
          let content: string | undefined;
          let lastError: unknown;
          for (let attempt = 0; attempt < 3; attempt++) {
            try { content = await load(); break; } catch (error) { lastError = error; }
          }
          if (!content) throw lastError;
          const entry = {content, updatedAt: now()};
          cache.set(key, entry);
          retryAfter.delete(key);
          // Keep the last valid response through application restarts, without changing its text.
          try {
            await fs.mkdir(cacheDirectory, {recursive: true});
            await fs.writeFile(file, JSON.stringify(entry), 'utf8');
          } catch { console.warn('[LEGAL DOCUMENT] Could not persist cache:', key); }
          return entry;
        } catch (error) {
          retryAfter.set(key, now() + 30000);
          if (previous && now() - previous.updatedAt < RETAIN_FOR) return previous;
          throw error;
        } finally { pending.delete(key); }
      })());
    }
    if (previous && now() - previous.updatedAt < RETAIN_FOR) {
      // Read the cached official document immediately while refreshing in the background.
      void pending.get(key)!.catch(() => {});
      return previous;
    }
    return pending.get(key)!;
  }

  return {get};
}

function valid(content: unknown): content is string {
  return typeof content === 'string' && content.length > 1000 && content.length < 1_000_000
    && /id=["'](?:iub-legalDoc|iubenda_policy)["']/.test(content) && /<h1[\s>]/i.test(content) && /daily22\.it/i.test(content);
}
