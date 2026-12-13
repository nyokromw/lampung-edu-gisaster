'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { useKurikulum } from '@/lib/kurikulum'
import { DaftarTp } from '@/components/TujuanPembelajaran'

/** Tombol mengambang di halaman Peta: menampilkan TP yang dicapai lewat analisis peta. */
export default function TujuanPeta() {
  const { t } = useI18n()
  const k = useKurikulum()
  const [buka, setBuka] = useState(false)
  const [aktif, setAktif] = useState<number | null>(null)
  if (!k) return null
  const daftar = k.pertemuan.filter(p => k.petaPertemuan.includes(p.no) && p.tp.length)
  if (!daftar.length) return null
  const pilih = daftar.find(p => p.no === aktif) || daftar[0]

  return <div className="tujuan-peta">
    {buka && <section id="tujuan-peta-panel" aria-label={t('Tujuan Pembelajaran')}
      className="mb-2 flex max-h-[min(70vh,560px)] w-[min(92vw,400px)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <header className="flex items-start gap-2 border-b border-gray-100 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-800">{t('Tujuan Pembelajaran')}</p>
          <p className="text-[11px] text-gray-500">{t('Capai tujuan ini dengan menganalisis layer di peta.')}</p>
        </div>
        <button type="button" onClick={() => setBuka(false)} aria-label={t('Tutup')} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
        </button>
      </header>
      {daftar.length > 1 && <div className="flex gap-1 border-b border-gray-100 px-3 py-2" role="tablist">
        {daftar.map(p => <button key={p.no} type="button" role="tab" aria-selected={pilih.no === p.no} onClick={() => setAktif(p.no)}
          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${pilih.no === p.no ? 'bg-teal-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
          {t('Pertemuan {n}', { n: p.no })}
        </button>)}
      </div>}
      <div className="overflow-y-auto px-4 py-3">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-teal-800">{t(pilih.judul)}</h3>
        <DaftarTp p={pilih} />
      </div>
      <footer className="border-t border-gray-100 px-4 py-2.5">
        <Link href="/kurikulum" className="text-xs font-semibold text-teal-700 hover:underline">{t('Lihat Capaian Pembelajaran (CP) & kurikulum lengkap')} →</Link>
      </footer>
    </section>}
    <button type="button" onClick={() => setBuka(b => !b)} aria-expanded={buka} aria-controls="tujuan-peta-panel"
      className="flex items-center gap-2 rounded-full border border-teal-700 bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg hover:bg-teal-700">
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
      {t('Tujuan Pembelajaran')}
    </button>
  </div>
}
