'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useI18n } from '@/lib/i18n'
import { jumlahTp, pertemuanUntuk, useKurikulum, type JenisKaitan } from '@/lib/kurikulum'
import { DaftarTp } from '@/components/TujuanPembelajaran'

interface Konten { jenis: JenisKaitan; id: string; judul: string; href: string; pertemuan: number[] }

const LABEL_JENIS: Record<JenisKaitan, string> = { materi: 'Materi', lkpd: 'E-LKPD', kuis: 'Kuis' }
const WARNA_JENIS: Record<JenisKaitan, string> = {
  materi: 'bg-blue-50 text-blue-700 border-blue-200',
  lkpd: 'bg-violet-50 text-violet-700 border-violet-200',
  kuis: 'bg-amber-50 text-amber-800 border-amber-200',
}

const SOLO_INFO = [
  { level: 'Unistructural', arti: 'Menguasai satu aspek yang relevan.' },
  { level: 'Multistructural', arti: 'Menguasai beberapa aspek, tetapi belum saling dihubungkan.' },
  { level: 'Relational', arti: 'Menghubungkan berbagai aspek menjadi pemahaman yang utuh.' },
  { level: 'Extended Abstract', arti: 'Menggeneralisasi dan menerapkan pemahaman ke situasi baru.' },
]

const ASESMEN = [
  { nama: 'Asesmen Diagnostik', isi: 'Pre-test dan jurnal singkat “Apa yang saya tahu tentang bencana?” untuk memetakan pengetahuan awal.' },
  { nama: 'Asesmen Formatif', isi: 'Lembar observasi interaksi peserta didik dengan fitur Web-GIS serta pengerjaan E-LKPD selama pembelajaran.' },
  { nama: 'Asesmen Sumatif', isi: 'Post-test literasi bencana (kognitif, kesiapsiagaan, respons, pemulihan) dan angket respons penggunaan Web-GIS.' },
]

function Kartu({ judul, children, id }: { judul: string; children: React.ReactNode; id?: string }) {
  return <section id={id} className="scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
    <h2 className="mb-4 text-lg font-extrabold text-[#19385e]">{judul}</h2>
    {children}
  </section>
}

export default function KurikulumContent() {
  const { t } = useI18n()
  const k = useKurikulum()
  const [konten, setKonten] = useState<Konten[] | null>(null)

  useEffect(() => {
    if (!k) return
    let aktif = true
    void (async () => {
      const [m, l, q] = await Promise.all([
        supabase.from('materi_bencana').select('id,judul,is_konsep_dasar,jenis_bencana(nama)').eq('published', true).abortSignal(AbortSignal.timeout(10000)),
        supabase.from('e_lkpd').select('id,judul,jenis_bencana(nama)').eq('published', true).abortSignal(AbortSignal.timeout(10000)),
        supabase.from('quiz_pakets').select('id,nama,deskripsi,urutan').eq('published', true).order('urutan').abortSignal(AbortSignal.timeout(10000)),
      ])
      const nama = (j: unknown) => (Array.isArray(j) ? j[0]?.nama : (j as { nama?: string } | null)?.nama) ?? null
      const hasil: Konten[] = [
        ...(m.data || []).map(x => ({ jenis: 'materi' as const, id: x.id, judul: x.judul, href: `/materi/${x.id}`,
          pertemuan: pertemuanUntuk(k, 'materi', x.id, { judul: x.judul, jenisBencana: nama(x.jenis_bencana), konsepDasar: !!x.is_konsep_dasar }) })),
        ...(l.data || []).map(x => ({ jenis: 'lkpd' as const, id: x.id, judul: x.judul, href: `/lkpd/${x.id}`,
          pertemuan: pertemuanUntuk(k, 'lkpd', x.id, { judul: x.judul, jenisBencana: nama(x.jenis_bencana) }) })),
        ...(q.data || []).map(x => ({ jenis: 'kuis' as const, id: x.id, judul: x.nama, href: '/kuis-bencana',
          pertemuan: pertemuanUntuk(k, 'kuis', x.id, { judul: x.nama, deskripsi: x.deskripsi }) })),
      ]
      hasil.sort((a, b) => a.judul.localeCompare(b.judul, 'id', { numeric: true }))
      if (aktif) setKonten(hasil)
    })()
    return () => { aktif = false }
  }, [k])

  if (!k) return <main className="mx-auto max-w-5xl p-8 text-sm text-gray-500">{t('Memuat kurikulum...')}</main>

  const id = k.identitas
  const identitas = [
    ['Mata Pelajaran', id.mapel], ['Bab', id.bab], ['Kelas / Fase', `${id.kelas} / ${id.fase}`],
    ['Alokasi Waktu', id.alokasi], ['Tahun Pelajaran', id.tahun], ['Penyusun', id.penyusun], ['Sekolah', id.sekolah],
  ].filter(([, v]) => v)

  return <main className="min-h-screen bg-slate-50">
    <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-teal-900 px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-teal-200">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />{t('Kurikulum Merdeka · Pembelajaran Mendalam')}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">{t('Capaian & Tujuan Pembelajaran')}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/80">
          {t('Lampung Edu-GISaster dirancang untuk mencapai Capaian Pembelajaran Geografi Fase F pada materi kebencanaan. Halaman ini memuat CP, Tujuan Pembelajaran tiap pertemuan, dan fitur web yang mendukung setiap tujuan.')}
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          {[t('Kelas {k} / Fase {f}', { k: id.kelas, f: id.fase }), t(id.mapel), t('{n} pertemuan', { n: k.pertemuan.length }), t('{n} TP', { n: jumlahTp(k) })].map(x =>
            <span key={x} className="rounded-full bg-white/10 px-3 py-1.5 font-semibold">{x}</span>)}
        </div>
        <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-teal-200" aria-label={t('Daftar isi')}>
          <a href="#identitas" className="hover:underline">{t('Identitas Modul')}</a>
          <a href="#cp" className="hover:underline">{t('Capaian Pembelajaran')}</a>
          <a href="#tp" className="hover:underline">{t('Tujuan Pembelajaran')}</a>
          <a href="#profil" className="hover:underline">{t('Profil Lulusan')}</a>
          <a href="#asesmen" className="hover:underline">{t('Asesmen')}</a>
        </nav>
      </div>
    </header>

    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <Kartu judul={t('Identitas Modul')} id="identitas">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {identitas.map(([label, nilai]) => <div key={label} className="rounded-xl bg-slate-50 px-4 py-3">
            <dt className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{t(label)}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-gray-800">{t(nilai)}</dd>
          </div>)}
        </dl>
      </Kartu>

      <Kartu judul={t('Capaian Pembelajaran (CP)')} id="cp">
        {k.cp.rujukan && <p className="mb-3 text-xs font-semibold text-teal-700">{t('Rujukan:')} {k.cp.rujukan}</p>}
        <blockquote className="rounded-xl border-l-4 border-teal-500 bg-teal-50/60 px-4 py-3 text-sm leading-7 text-gray-700">{t(k.cp.rumusan)}</blockquote>
        {k.cp.elemen.length > 0 && <>
          <h3 className="mb-3 mt-5 text-sm font-bold text-gray-800">{t('Elemen Capaian Pembelajaran')}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {k.cp.elemen.map(e => <article key={e.nama} className="rounded-xl border border-gray-200 p-4">
              <h4 className="text-sm font-bold text-[#1d67c8]">{t(e.nama)}</h4>
              <p className="mt-2 text-[13px] leading-6 text-gray-600">{t(e.deskripsi)}</p>
            </article>)}
          </div>
        </>}
        <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-[13px] leading-6 text-blue-900">
          <strong>{t('Peran Web-GIS:')}</strong> {t('peta interaktif, overlay layer faktor bencana, dan E-LKPD di web ini memfasilitasi elemen Keterampilan Proses, yaitu mengamati fenomena geosfer, mengolah informasi, dan mengomunikasikannya melalui peta serta aplikasi digital.')}
        </p>
      </Kartu>

      <Kartu judul={t('Tujuan Pembelajaran (TP) per Pertemuan')} id="tp">
        <div className="space-y-5">
          {k.pertemuan.map(p => {
            const terkait = (konten || []).filter(x => x.pertemuan.includes(p.no))
            const pakaiPeta = k.petaPertemuan.includes(p.no)
            return <article key={p.no} className="overflow-hidden rounded-2xl border border-gray-200">
              <div className="flex items-start gap-3 bg-slate-50 px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#19385e] text-sm font-extrabold text-white">{p.no}</span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{t('Pertemuan {n}', { n: p.no })} · {t('{n} TP', { n: p.tp.length })}</p>
                  <h3 className="text-base font-bold text-gray-900">{t(p.judul)}</h3>
                  {p.topik && <p className="mt-0.5 text-[12px] text-gray-500">{t(p.topik)}</p>}
                </div>
              </div>
              <div className="px-4 py-4"><DaftarTp p={p} /></div>
              <div className="border-t border-gray-100 bg-white px-4 py-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-400">{t('Didukung oleh fitur web')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {pakaiPeta && <Link href="/peta" className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-100">{t('Peta Bencana')}</Link>}
                  {konten === null ? <span className="text-[11px] text-gray-400">{t('Memuat...')}</span>
                    : terkait.map(x => <Link key={x.jenis + x.id} href={x.href}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold hover:opacity-80 ${WARNA_JENIS[x.jenis]}`}>
                      {t(LABEL_JENIS[x.jenis])}: {x.judul}
                    </Link>)}
                  {konten !== null && !terkait.length && !pakaiPeta && <span className="text-[11px] text-gray-400">{t('Belum ada konten yang dikaitkan.')}</span>}
                </div>
              </div>
            </article>
          })}
        </div>
        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <h3 className="mb-2 text-sm font-bold text-gray-800">{t('Keterangan Level Taksonomi SOLO')}</h3>
          <dl className="grid gap-2 sm:grid-cols-2">
            {SOLO_INFO.map(s => <div key={s.level} className="text-[12px] leading-5"><dt className="inline font-bold text-gray-800">{s.level}:</dt> <dd className="inline text-gray-600">{t(s.arti)}</dd></div>)}
          </dl>
        </div>
      </Kartu>

      <Kartu judul={t('Dimensi Profil Lulusan')} id="profil">
        <div className="grid gap-3 sm:grid-cols-2">
          {k.profil.map((p, i) => <article key={p.nama} className="flex gap-3 rounded-xl border border-gray-200 p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xs font-extrabold text-amber-800">{i + 1}</span>
            <div><h3 className="text-sm font-bold text-gray-800">{t(p.nama)}</h3><p className="mt-1 text-[12px] leading-5 text-gray-600">{t(p.deskripsi)}</p></div>
          </article>)}
        </div>
      </Kartu>

      {k.lintasDisiplin.length > 0 && <Kartu judul={t('Keterkaitan Lintas Disiplin Ilmu')}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {k.lintasDisiplin.map(d => <article key={d.nama} className="rounded-xl bg-slate-50 p-4">
            <h3 className="text-sm font-bold text-gray-800">{t(d.nama)}</h3>
            <p className="mt-1 text-[12px] leading-5 text-gray-600">{t(d.deskripsi)}</p>
          </article>)}
        </div>
      </Kartu>}

      <Kartu judul={t('Asesmen Pembelajaran')} id="asesmen">
        <div className="grid gap-3 md:grid-cols-3">
          {ASESMEN.map(a => <article key={a.nama} className="rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-bold text-gray-800">{t(a.nama)}</h3>
            <p className="mt-1 text-[12px] leading-5 text-gray-600">{t(a.isi)}</p>
          </article>)}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/lkpd" className="rounded-xl bg-[#19385e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#10284a]">{t('Kerjakan E-LKPD')} →</Link>
          <Link href="/kuis-bencana" className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50">{t('Kuis Bencana')} →</Link>
        </div>
      </Kartu>
    </div>
  </main>
}
