'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react'
import { EN } from './en'

// Dua bahasa: teks sumber ditulis dalam Bahasa Indonesia dan dipakai sebagai kunci.
// Bila bahasa Inggris dipilih, teks dicari di kamus EN; bila tidak ada, teks Indonesia ditampilkan.
// Konten dari database (materi, E-LKPD, soal kuis, petunjuk) tetap tampil sesuai isian admin.

export type Lang = 'id' | 'en'
type Params = Record<string, string | number>

const STORAGE_KEY = 'leg-lang'

function format(text: string, params?: Params) {
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m))
}

export function translate(lang: Lang, text: string, params?: Params) {
  return format(lang === 'en' ? (EN[text] ?? text) : text, params)
}

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (text: string, params?: Params) => string }

const LanguageContext = createContext<Ctx>({
  lang: 'id',
  setLang: () => {},
  t: (text, params) => format(text, params),
})

// Pilihan bahasa disimpan di browser (localStorage) dan dibagikan ke semua komponen.
const listeners = new Set<() => void>()
let memLang: Lang = 'id' // cadangan bila localStorage diblokir
function readLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'id') return saved
  } catch {}
  return memLang
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) cb() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage) }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => 'id' as Lang)

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  const setLang = useCallback((l: Lang) => {
    memLang = l
    try { localStorage.setItem(STORAGE_KEY, l) } catch {}
    listeners.forEach(cb => cb())
  }, [])

  const t = useCallback((text: string, params?: Params) => translate(lang, text, params), [lang])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() { return useContext(LanguageContext) }

/** Untuk Server Component: <T>Teks Indonesia</T> atau <T k="Teks {n}" p={{ n: 3 }} /> */
export function T({ children, k, p }: { children?: string; k?: string; p?: Params }) {
  const { t } = useI18n()
  return <>{t(k ?? children ?? '', p)}</>
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div className={`lang-toggle ${className}`} role="group" aria-label={t('Pilih bahasa')}>
      {(['id', 'en'] as Lang[]).map(l => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={lang === l ? 'is-active' : ''} title={l === 'id' ? 'Bahasa Indonesia' : 'English'}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
