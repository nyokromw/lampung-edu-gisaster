'use client'

import Link from 'next/link'
import { useI18n } from '@/lib/i18n'
import { pertemuanUntuk, useKurikulum, type JenisKaitan, type Kurikulum, type Pertemuan } from '@/lib/kurikulum'

const WARNA_SOLO: Record<string, string> = {
  Unistructural: 'bg-sky-50 text-sky-700 border-sky-200',
  Multistructural: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Relational: 'bg-amber-50 text-amber-800 border-amber-200',
  'Extended Abstract': 'bg-violet-50 text-violet-700 border-violet-200',
}

export function BadgeSolo({ level }: { level: string }) {
  const { t } = useI18n()
  if (!level) return null
  return <span title={t('Level taksonomi SOLO')}
    className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${WARNA_SOLO[level] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
    SOLO: {level}
  </span>
}

export function DaftarTp({ p, mulai = 1 }: { p: Pertemuan; mulai?: number }) {
  const { t } = useI18n()
  return <ol className="space-y-2">
    {p.tp.map((tp, i) => <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-gray-700">
      <span className="mt-0.5 flex h-6 min-w-[2.5rem] shrink-0 items-center justify-center rounded-md bg-teal-50 px-1 text-[10px] font-bold text-teal-800">
        TP {p.no}.{i + mulai}
      </span>
      <span className="flex-1">{t(tp.teks)} <BadgeSolo level={tp.solo} /></span>
    </li>)}
  </ol>
}

function pilihPertemuan(k: Kurikulum, nomor: number[]) {
  return nomor.map(n => k.pertemuan.find(p => p.no === n)).filter((p): p is Pertemuan => !!p && p.tp.length > 0)
}

/**
 * Kotak "Tujuan Pembelajaran" untuk halaman materi, E-LKPD, kuis, dan peta.
 * Menampilkan TP dari pertemuan yang dipilih; dapat dibuka-tutup.
 */
export default function TujuanPembelajaran({ pertemuan, terbuka = true, className = '', judul }: {
  pertemuan: number[]; terbuka?: boolean; className?: string; judul?: string
}) {
  const { t } = useI18n()
  const k = useKurikulum()
  if (!k) return null
  const daftar = pilihPertemuan(k, pertemuan)
  if (!daftar.length) return null
  const total = daftar.reduce((n, p) => n + p.tp.length, 0)

  return <details open={terbuka} className={`group rounded-2xl border border-teal-200 bg-white shadow-sm ${className}`}>
    <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 hover:bg-teal-50/60 [&::-webkit-details-marker]:hidden">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white" aria-hidden="true">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-gray-800">{t(judul || 'Tujuan Pembelajaran')}</span>
        <span className="block text-[11px] text-gray-500">
          {daftar.map(p => t('Pertemuan {n}', { n: p.no })).join(' · ')} · {t('{n} TP', { n: total })} · {t('Kelas {k} / Fase {f}', { k: k.identitas.kelas, f: k.identitas.fase })}
        </span>
      </span>
      <svg className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" /></svg>
    </summary>
    <div className="space-y-4 border-t border-teal-100 px-4 pb-4 pt-3">
      {daftar.map(p => <section key={p.no}>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-teal-800">{t('Pertemuan {n}', { n: p.no })}: {t(p.judul)}</h3>
        <p className="mb-2 text-[12px] font-medium text-gray-600">{t('Setelah kegiatan ini, peserta didik diharapkan:')}</p>
        <DaftarTp p={p} />
      </section>)}
      <Link href="/kurikulum" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline">
        {t('Lihat Capaian Pembelajaran (CP) & kurikulum lengkap')} →
      </Link>
    </div>
  </details>
}

/** Kotak TP untuk satu konten (materi / E-LKPD / paket kuis): pertemuan dipilih dari pemetaan admin atau aturan otomatis. */
export function TujuanUntuk({ jenis, id, info, terbuka, className }: {
  jenis: JenisKaitan; id: string; info: Parameters<typeof pertemuanUntuk>[3]; terbuka?: boolean; className?: string
}) {
  const k = useKurikulum()
  if (!k) return null
  return <TujuanPembelajaran pertemuan={pertemuanUntuk(k, jenis, id, info)} terbuka={terbuka} className={className} />
}
