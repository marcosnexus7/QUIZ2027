import { promises as fs } from 'node:fs'
import path from 'node:path'

import type { QuizSession } from './session-model'

/**
 * Camada de persistência das sessões do quiz.
 *
 * O driver é escolhido pelas variáveis de ambiente disponíveis:
 * - "supabase" (padrão quando NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
 *              estão definidos): tabela public.quiz_sessions, criada por supabase/schema.sql.
 * - "file":     grava em .data/quiz-sessions.json — usado sem Supabase fora do Vercel.
 * - "memory":   apenas em memória do processo — último recurso no Vercel sem Supabase.
 *
 * QUIZ_STORAGE_DRIVER pode forçar "supabase", "file" ou "memory" quando necessário.
 */
export interface QuizSessionStore {
  get(id: string): Promise<QuizSession | null>
  set(session: QuizSession): Promise<void>
}

// ─────────────────────────────── Arquivo local ───────────────────────────────

const DATA_DIR = path.join(process.cwd(), '.data')
const DATA_FILE = path.join(DATA_DIR, 'quiz-sessions.json')
const SESSION_EXPIRATION_MS = 1000 * 60 * 60 * 24 * 30

function pruneExpiredSessions(sessions: Map<string, QuizSession>) {
  const cutoff = Date.now() - SESSION_EXPIRATION_MS
  for (const [id, session] of sessions) {
    if (Date.parse(session.updatedAt) < cutoff) sessions.delete(id)
  }
}

interface FileStoreCache {
  sessions: Map<string, QuizSession> | null
  queue: Promise<void>
}

const globalStore = globalThis as typeof globalThis & {
  __quizFileStore?: FileStoreCache
  __quizMemoryStore?: Map<string, QuizSession>
}

function getFileCache(): FileStoreCache {
  if (!globalStore.__quizFileStore) {
    globalStore.__quizFileStore = { sessions: null, queue: Promise.resolve() }
  }
  return globalStore.__quizFileStore
}

async function loadFileSessions(): Promise<Map<string, QuizSession>> {
  const cache = getFileCache()
  if (cache.sessions) return cache.sessions

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    const parsed = JSON.parse(raw) as Record<string, QuizSession>
    cache.sessions = new Map(Object.entries(parsed))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error('[quiz-store] Não foi possível ler o armazenamento local:', error)
    }
    cache.sessions = new Map()
  }
  return cache.sessions
}

class FileSessionStore implements QuizSessionStore {
  async get(id: string): Promise<QuizSession | null> {
    const sessions = await loadFileSessions()
    return sessions.get(id) ?? null
  }

  async set(session: QuizSession): Promise<void> {
    const cache = getFileCache()
    const write = cache.queue.then(async () => {
      const sessions = await loadFileSessions()
      sessions.set(session.id, session)
      pruneExpiredSessions(sessions)
      await fs.mkdir(DATA_DIR, { recursive: true })
      const tempFile = `${DATA_FILE}.${process.pid}.tmp`
      await fs.writeFile(tempFile, JSON.stringify(Object.fromEntries(sessions)), 'utf8')
      await fs.rename(tempFile, DATA_FILE)
    })
    cache.queue = write.catch((error) => {
      console.error('[quiz-store] Falha ao gravar a sessão:', error)
    })
    await write
  }
}

// ─────────────────────────────── Memória ───────────────────────────────

class MemorySessionStore implements QuizSessionStore {
  async get(id: string): Promise<QuizSession | null> {
    if (!globalStore.__quizMemoryStore) globalStore.__quizMemoryStore = new Map()
    return globalStore.__quizMemoryStore.get(id) ?? null
  }

  async set(session: QuizSession): Promise<void> {
    if (!globalStore.__quizMemoryStore) globalStore.__quizMemoryStore = new Map()
    globalStore.__quizMemoryStore.set(session.id, session)
    pruneExpiredSessions(globalStore.__quizMemoryStore)
  }
}

// ─────────────────────────────── Supabase (REST) ───────────────────────────────

class SupabaseSessionStore implements QuizSessionStore {
  private readonly baseUrl: string
  private lastPrunedAt = 0

  constructor(
    url: string,
    private readonly serviceKey: string,
  ) {
    this.baseUrl = url.replace(/\/$/, '')
  }

  private headers(extra: Record<string, string> = {}): HeadersInit {
    return {
      apikey: this.serviceKey,
      Authorization: `Bearer ${this.serviceKey}`,
      'Content-Type': 'application/json',
      ...extra,
    }
  }

  private async pruneExpiredSessions(): Promise<void> {
    const now = Date.now()
    if (now - this.lastPrunedAt < 60 * 60 * 1000) return
    this.lastPrunedAt = now

    const endpoint = new URL(`${this.baseUrl}/rest/v1/quiz_sessions`)
    endpoint.searchParams.set('updated_at', `lt.${new Date(now - SESSION_EXPIRATION_MS).toISOString()}`)

    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: this.headers({ Prefer: 'return=minimal' }),
        cache: 'no-store',
      })
      if (!response.ok) throw new Error(`Supabase respondeu ${response.status}.`)
    } catch (error) {
      this.lastPrunedAt = 0
      console.error('[quiz-store] Falha ao remover sessões expiradas:', error)
    }
  }

  async get(id: string): Promise<QuizSession | null> {
    await this.pruneExpiredSessions()
    const endpoint = new URL(`${this.baseUrl}/rest/v1/quiz_sessions`)
    endpoint.searchParams.set('id', `eq.${id}`)
    endpoint.searchParams.set('select', 'payload')
    endpoint.searchParams.set('updated_at', `gt.${new Date(Date.now() - SESSION_EXPIRATION_MS).toISOString()}`)
    const response = await fetch(endpoint, {
      headers: this.headers({ Accept: 'application/json' }),
      cache: 'no-store',
    })
    if (!response.ok) {
      throw new Error(`[quiz-store] Supabase respondeu ${response.status} ao ler a sessão.`)
    }
    const rows = (await response.json()) as Array<{ payload: QuizSession }>
    return rows[0]?.payload ?? null
  }

  async set(session: QuizSession): Promise<void> {
    const response = await fetch(`${this.baseUrl}/rest/v1/quiz_sessions`, {
      method: 'POST',
      headers: this.headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({
        id: session.id,
        payload: session,
        updated_at: new Date().toISOString(),
      }),
    })
    if (!response.ok) {
      throw new Error(`[quiz-store] Supabase respondeu ${response.status} ao gravar a sessão.`)
    }
    await this.pruneExpiredSessions()
  }
}

// ─────────────────────────────── Seleção do driver ───────────────────────────────

let cachedStore: QuizSessionStore | null = null

export function getSessionStore(): QuizSessionStore {
  if (cachedStore) return cachedStore

  const driver = process.env.QUIZ_STORAGE_DRIVER?.trim().toLowerCase()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseReady = Boolean(supabaseUrl && supabaseKey)

  if (driver === 'file') {
    cachedStore = new FileSessionStore()
  } else if (driver === 'memory') {
    cachedStore = new MemorySessionStore()
  } else if (supabaseReady) {
    cachedStore = new SupabaseSessionStore(supabaseUrl as string, supabaseKey as string)
  } else if (process.env.VERCEL) {
    console.warn(
      '[quiz-store] Supabase indisponível: usando memória do processo (sem persistência durável entre instâncias).',
    )
    cachedStore = new MemorySessionStore()
  } else {
    cachedStore = new FileSessionStore()
  }

  return cachedStore
}
