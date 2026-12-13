'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  KURIKULUM_BAWAAN, LEVEL_SOLO, muatKurikulum, normalisasi, pertemuanOtomatis, resetCacheKurikulum,
  type ItemDeskripsi, type JenisKaitan, type Kurikulum, type Pertemuan,
} from '@/lib/kurikulum'

const inp = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100'
const lbl = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-gray-500'
const btnKecil = 'rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40'
const btnHapus = 'rounded-lg border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100'

interface KontenAdmin {
  jenis: JenisKaitan; id: string; judul: string; published: boolean
  info: Parameters<typeof pertemuanOtomatis>[1]
}

const salin = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
function pindah<T>(arr: T[], i: number, arah: -1 | 1): T[] {
  const j = i + arah
  if (j < 0 || j >= arr.length) return arr
  const b = [...arr];[b[i], b[j]] = [b[j], b[i]]
  return b
}

function Kotak({ judul, keterangan, children }: { judul: string; keterangan?: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-gray-200 bg-white p-5">
    <h2 className="text-sm font-bold text-gray-800">{judul}</h2>
    {keterangan && <p className="mb-4 mt-0.5 text-xs text-gray-400">{keterangan}</p>}
    {!keterangan && <div className="mb-4" />}
    {children}
  </section>
}

function EditorDaftar({ items, onChange, labelNama, labelDeskripsi, tambahLabel }: {
  items: ItemDeskripsi[]; onChange: (v: ItemDeskripsi[]) => void; labelNama: string; labelDeskripsi: string; tambahLabel: string
}) {
  return <div className="space-y-3">
    {items.map((it, i) => <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-gray-400">#{i + 1}</span>
        <div className="ml-auto flex gap-1">
          <button type="button" className={btnKecil} disabled={i === 0} onClick={() => onChange(pindah(items, i, -1))} aria-label="Naikkan">↑</button>
          <button type="button" className={btnKecil} disabled={i === items.length - 1} onClick={() => onChange(pindah(items, i, 1))} aria-label="Turunkan">↓</button>
          <button type="button" className={btnHapus} onClick={() => onChange(items.filter((_, j) => j !== i))}>Hapus</button>
        </div>
      </div>
      <label className={lbl}>{labelNama}</label>
      <input className={inp} value={it.nama} onChange={e => onChange(items.map((x, j) => j === i ? { ...x, nama: e.target.value } : x))} />
      <label className={`${lbl} mt-2`}>{labelDeskripsi}</label>
      <textarea className={inp} rows={3} value={it.deskripsi} onChange={e => onChange(items.map((x, j) => j === i ? { ...x, deskripsi: e.target.value } : x))} />
    </div>)}
    <button type="button" className={btnKecil} onClick={() => onChange([...items, { nama: '', deskripsi: '' }])}>+ {tambahLabel}</button>
  </div>
}

export default function AdminKurikulumPage() {
  const [k, setK] = useState<Kurikulum | null>(null)
  const [dariDb, setDariDb] = useState(false)
  const [konten, setKonten] = useState<KontenAdmin[]>([])
  const [saving, setSaving] = useState(false)
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null)
  const [berubah, setBerubah] = useState(false)
  const [filterJenis, setFilterJenis] = useState<JenisKaitan>('materi')

  useEffect(() => {
    void (async () => {
      const r = await muatKurikulum(10000)
      setK(salin(r.data)); setDariDb(r.dariDatabase)
      if (r.galat) setPesan({ ok: false, teks: `Data kurikulum di database gagal dibaca (${r.galat}). Yang tampil adalah data bawaan. Hati-hati: menyimpan sekarang akan menimpa data di database.` })
      const nama = (j: unknown) => (Array.isArray(j) ? j[0]?.nama : (j as { nama?: string } | null)?.nama) ?? null
      const [m, l, q] = await Promise.all([
        supabase.from('materi_bencana').select('id,judul,published,is_konsep_dasar,jenis_bencana(nama)').abortSignal(AbortSignal.timeout(10000)),
        supabase.from('e_lkpd').select('id,judul,published,jenis_bencana(nama)').abortSignal(AbortSignal.timeout(10000)),
        supabase.from('quiz_pakets').select('id,nama,deskripsi,published,urutan').order('urutan').abortSignal(AbortSignal.timeout(10000)),
      ])
      const urut = (a: KontenAdmin, b: KontenAdmin) => a.judul.localeCompare(b.judul, 'id', { numeric: true })
      setKonten([
        ...(m.data || []).map(x => ({ jenis: 'materi' as const, id: x.id, judul: x.judul, published: !!x.published, info: { judul: x.judul, jenisBencana: nama(x.jenis_bencana), konsepDasar: !!x.is_konsep_dasar } })).sort(urut),
        ...(l.data || []).map(x => ({ jenis: 'lkpd' as const, id: x.id, judul: x.judul, published: !!x.published, info: { judul: x.judul, jenisBencana: nama(x.jenis_bencana) } })).sort(urut),
        ...(q.data || []).map(x => ({ jenis: 'kuis' as const, id: x.id, judul: x.nama, published: !!x.published, info: { judul: x.nama, deskripsi: x.deskripsi } })),
      ])
    })()
  }, [])

  useEffect(() => {
    if (!berubah) return
    const cegah = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', cegah)
    return () => window.removeEventListener('beforeunload', cegah)
  }, [berubah])

  const ubah = (f: (d: Kurikulum) => void) => setK(prev => {
    if (!prev) return prev
    const d = salin(prev); f(d); setBerubah(true); setPesan(null); return d
  })
  const ubahPertemuan = (i: number, f: (p: Pertemuan) => void) => ubah(d => f(d.pertemuan[i]))

  const daftarKonten = useMemo(() => konten.filter(x => x.jenis === filterJenis), [konten, filterJenis])

  if (!k) return <div className="p-6 text-sm text-gray-400">Memuat data kurikulum...</div>

  async function simpan() {
    if (!k) return
    setSaving(true); setPesan(null)
    const data = normalisasi(k)
    data.pertemuan = data.pertemuan.map(p => ({ ...p, judul: p.judul.trim(), topik: p.topik.trim(), tp: p.tp.filter(t => t.teks.trim()) }))
    const { error } = await supabase.from('kurikulum').upsert({ id: 'utama', data, updated_at: new Date().toISOString() })
    setSaving(false)
    if (error) {
      setPesan({ ok: false, teks: `Gagal menyimpan: ${error.message}. Pastikan Anda login dengan akun admin (Supabase Auth, role admin).` })
      return
    }
    resetCacheKurikulum()
    setK(salin(data)); setDariDb(true); setBerubah(false)
    setPesan({ ok: true, teks: 'Kurikulum berhasil disimpan dan langsung tampil di website.' })
  }

  function kembalikanBawaan() {
    if (!confirm('Kembalikan seluruh isi ke data bawaan dari modul ajar? Perubahan yang belum disimpan akan hilang. Klik Simpan setelahnya untuk menerapkan.')) return
    setK(salin(KURIKULUM_BAWAAN)); setBerubah(true); setPesan(null)
  }

  const nomorPertemuan = k.pertemuan.map(p => p.no)

  function kaitanKonten(x: KontenAdmin): { nilai: number[]; manual: boolean } {
    const manual = k!.kaitan[x.jenis][x.id]
    return Array.isArray(manual) ? { nilai: manual, manual: true } : { nilai: pertemuanOtomatis(x.jenis, x.info), manual: false }
  }
  function toggleKaitan(x: KontenAdmin, no: number) {
    const { nilai } = kaitanKonten(x)
    const baru = nilai.includes(no) ? nilai.filter(n => n !== no) : [...nilai, no].sort((a, b) => a - b)
    ubah(d => { d.kaitan[x.jenis][x.id] = baru })
  }
  function resetKaitan(x: KontenAdmin) { ubah(d => { delete d.kaitan[x.jenis][x.id] }) }

  return <div className="max-w-[1000px] p-6">
    <div className="mb-5 flex flex-wrap items-start gap-3">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-gray-800">Kurikulum (CP & TP)</h1>
        <p className="mt-0.5 text-sm text-gray-400">Capaian Pembelajaran, Tujuan Pembelajaran per pertemuan, dan kaitannya dengan materi, E-LKPD, kuis, serta peta.</p>
        <p className="mt-1 text-[11px] text-gray-400">Sumber data: {dariDb ? 'database (sudah pernah disimpan)' : 'bawaan dari modul ajar (belum pernah disimpan)'}</p>
      </div>
      <a href="/kurikulum" target="_blank" className={btnKecil}>Lihat halaman publik ↗</a>
    </div>

    <div className="flex flex-col gap-5">
      <Kotak judul="Identitas Modul">
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ['mapel', 'Mata Pelajaran'], ['bab', 'Bab / Topik'], ['kelas', 'Kelas'], ['fase', 'Fase'],
            ['alokasi', 'Alokasi Waktu'], ['tahun', 'Tahun Pelajaran'], ['penyusun', 'Penyusun'], ['sekolah', 'Nama Sekolah'],
          ] as const).map(([key, label]) => <div key={key}>
            <label className={lbl}>{label}</label>
            <input className={inp} value={k.identitas[key]} onChange={e => ubah(d => { d.identitas[key] = e.target.value })} />
          </div>)}
        </div>
      </Kotak>

      <Kotak judul="Capaian Pembelajaran (CP)" keterangan="Rumusan CP Fase F beserta elemen-elemennya.">
        <label className={lbl}>Rujukan Regulasi</label>
        <input className={inp} value={k.cp.rujukan} onChange={e => ubah(d => { d.cp.rujukan = e.target.value })} placeholder="mis. Keputusan Kepala BSKAP Nomor 032/H/KR/2024" />
        <label className={`${lbl} mt-3`}>Rumusan CP</label>
        <textarea className={inp} rows={5} value={k.cp.rumusan} onChange={e => ubah(d => { d.cp.rumusan = e.target.value })} />
        <p className="mb-2 mt-4 text-xs font-bold text-gray-700">Elemen CP</p>
        <EditorDaftar items={k.cp.elemen} onChange={v => ubah(d => { d.cp.elemen = v })} labelNama="Nama Elemen" labelDeskripsi="Deskripsi Elemen" tambahLabel="Tambah Elemen" />
      </Kotak>

      <Kotak judul="Tujuan Pembelajaran (TP) per Pertemuan" keterangan="TP tampil di halaman Kurikulum, di awal materi, E-LKPD (termasuk PDF), kuis, dan peta. Centang “Tampil di Peta” untuk pertemuan yang memakai analisis Web-GIS.">
        <div className="space-y-4">
          {k.pertemuan.map((p, i) => <div key={i} className="rounded-2xl border border-teal-100 bg-teal-50/30 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19385e] text-xs font-extrabold text-white">{p.no}</span>
              <label className="flex items-center gap-1.5 text-xs text-gray-600">No.
                <input type="number" min={1} className="w-16 rounded-lg border border-gray-200 px-2 py-1 text-sm" value={p.no}
                  onChange={e => ubahPertemuan(i, x => { x.no = Math.max(1, Number(e.target.value) || 1) })} />
              </label>
              <label className="flex items-center gap-1.5 text-xs text-gray-600">
                <input type="checkbox" checked={k.petaPertemuan.includes(p.no)}
                  onChange={e => ubah(d => { d.petaPertemuan = e.target.checked ? [...new Set([...d.petaPertemuan, p.no])].sort((a, b) => a - b) : d.petaPertemuan.filter(n => n !== p.no) })} />
                Tampil di Peta
              </label>
              <div className="ml-auto flex gap-1">
                <button type="button" className={btnKecil} disabled={i === 0} onClick={() => ubah(d => { d.pertemuan = pindah(d.pertemuan, i, -1) })}>↑</button>
                <button type="button" className={btnKecil} disabled={i === k.pertemuan.length - 1} onClick={() => ubah(d => { d.pertemuan = pindah(d.pertemuan, i, 1) })}>↓</button>
                <button type="button" className={btnHapus} onClick={() => { if (confirm(`Hapus Pertemuan ${p.no} beserta seluruh TP-nya?`)) ubah(d => { d.pertemuan.splice(i, 1) }) }}>Hapus Pertemuan</button>
              </div>
            </div>
            <label className={lbl}>Judul Pertemuan</label>
            <input className={inp} value={p.judul} onChange={e => ubahPertemuan(i, x => { x.judul = e.target.value })} />
            <label className={`${lbl} mt-2`}>Topik Pembelajaran Kontekstual</label>
            <input className={inp} value={p.topik} onChange={e => ubahPertemuan(i, x => { x.topik = e.target.value })} />
            <p className="mb-2 mt-4 text-xs font-bold text-gray-700">Tujuan Pembelajaran ({p.tp.length})</p>
            <div className="space-y-2">
              {p.tp.map((tp, j) => <div key={j} className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-2.5 sm:flex-row sm:items-start">
                <span className="mt-1.5 shrink-0 rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">TP {p.no}.{j + 1}</span>
                <textarea className={`${inp} flex-1`} rows={2} value={tp.teks} onChange={e => ubahPertemuan(i, x => { x.tp[j].teks = e.target.value })} />
                <div className="flex shrink-0 flex-wrap gap-1 sm:w-[190px] sm:flex-col">
                  <select className={`${inp} py-1.5 text-xs`} value={tp.solo} aria-label="Level SOLO" onChange={e => ubahPertemuan(i, x => { x.tp[j].solo = e.target.value as typeof tp.solo })}>
                    <option value="">— Level SOLO —</option>
                    {LEVEL_SOLO.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <div className="flex gap-1">
                    <button type="button" className={btnKecil} disabled={j === 0} onClick={() => ubahPertemuan(i, x => { x.tp = pindah(x.tp, j, -1) })}>↑</button>
                    <button type="button" className={btnKecil} disabled={j === p.tp.length - 1} onClick={() => ubahPertemuan(i, x => { x.tp = pindah(x.tp, j, 1) })}>↓</button>
                    <button type="button" className={btnHapus} onClick={() => ubahPertemuan(i, x => { x.tp.splice(j, 1) })}>Hapus</button>
                  </div>
                </div>
              </div>)}
            </div>
            <button type="button" className={`${btnKecil} mt-2`} onClick={() => ubahPertemuan(i, x => { x.tp.push({ teks: 'Peserta didik mampu ', solo: '' }) })}>+ Tambah TP</button>
          </div>)}
          <button type="button" className={btnKecil} onClick={() => ubah(d => {
            const no = Math.max(0, ...d.pertemuan.map(p => p.no)) + 1
            d.pertemuan.push({ no, judul: '', topik: '', tp: [] })
          })}>+ Tambah Pertemuan</button>
        </div>
      </Kotak>

      <Kotak judul="Keterkaitan TP dengan Konten" keterangan="Pilih pertemuan yang TP-nya ditampilkan pada tiap materi, E-LKPD, dan paket kuis. Bila belum diatur, web memakai aturan otomatis: Konsep Dasar → Pertemuan 1, Banjir → Pertemuan 2, Tanah Longsor → Pertemuan 3.">
        <div className="mb-3 flex gap-1" role="tablist">
          {(['materi', 'lkpd', 'kuis'] as JenisKaitan[]).map(j => <button key={j} type="button" role="tab" aria-selected={filterJenis === j} onClick={() => setFilterJenis(j)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${filterJenis === j ? 'bg-[#19385e] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {{ materi: 'Materi', lkpd: 'E-LKPD', kuis: 'Paket Kuis' }[j]} ({konten.filter(x => x.jenis === j).length})
          </button>)}
        </div>
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500">
              <tr><th className="px-3 py-2">Judul</th>{nomorPertemuan.map(n => <th key={n} className="px-2 py-2 text-center">P{n}</th>)}<th className="px-3 py-2">Status</th></tr>
            </thead>
            <tbody>
              {daftarKonten.map(x => { const { nilai, manual } = kaitanKonten(x); return <tr key={x.id} className="border-t border-gray-100">
                <td className="px-3 py-2 text-gray-700">{x.judul}{!x.published && <span className="ml-1.5 rounded bg-gray-100 px-1.5 py-0.5 text-[9px] text-gray-400">draft</span>}</td>
                {nomorPertemuan.map(n => <td key={n} className="px-2 py-2 text-center">
                  <input type="checkbox" aria-label={`${x.judul}: Pertemuan ${n}`} checked={nilai.includes(n)} onChange={() => toggleKaitan(x, n)} />
                </td>)}
                <td className="whitespace-nowrap px-3 py-2">{manual
                  ? <button type="button" onClick={() => resetKaitan(x)} className="text-[11px] font-semibold text-amber-700 hover:underline" title="Kembalikan ke aturan otomatis">Manual · reset</button>
                  : <span className="text-[11px] text-gray-400">Otomatis</span>}</td>
              </tr> })}
              {!daftarKonten.length && <tr><td colSpan={nomorPertemuan.length + 2} className="px-3 py-6 text-center text-gray-400">Belum ada konten.</td></tr>}
            </tbody>
          </table>
        </div>
      </Kotak>

      <Kotak judul="Dimensi Profil Lulusan">
        <EditorDaftar items={k.profil} onChange={v => ubah(d => { d.profil = v })} labelNama="Dimensi" labelDeskripsi="Deskripsi" tambahLabel="Tambah Dimensi" />
      </Kotak>

      <Kotak judul="Lintas Disiplin Ilmu">
        <EditorDaftar items={k.lintasDisiplin} onChange={v => ubah(d => { d.lintasDisiplin = v })} labelNama="Mata Pelajaran / Bidang" labelDeskripsi="Keterkaitan" tambahLabel="Tambah Disiplin" />
      </Kotak>
    </div>

    <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-lg backdrop-blur">
      <button type="button" onClick={simpan} disabled={saving} className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50">
        {saving ? 'Menyimpan...' : 'Simpan Kurikulum'}
      </button>
      <button type="button" onClick={kembalikanBawaan} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">Kembalikan ke Bawaan Modul</button>
      {berubah && !pesan && <span className="text-xs text-amber-700">Ada perubahan yang belum disimpan.</span>}
      {pesan && <span role="status" className={`text-xs font-medium ${pesan.ok ? 'text-emerald-700' : 'text-red-600'}`}>{pesan.teks}</span>}
    </div>
  </div>
}
