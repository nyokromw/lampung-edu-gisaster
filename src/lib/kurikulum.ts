'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Data kurikulum: identitas modul ajar, Capaian Pembelajaran (CP), dimensi profil lulusan,
// Tujuan Pembelajaran (TP) per pertemuan, serta keterkaitan TP dengan konten web.
// Sumber: Modul Ajar Deep Learning IPS (Geografi) Bab 4 – Mitigasi Bencana, Kelas XI / Fase F.
// Admin dapat mengubah seluruh isi lewat /admin/kurikulum (tabel Supabase "kurikulum").
// Bila tabel kosong atau gagal dibaca, web memakai KURIKULUM_BAWAAN di bawah.

export const LEVEL_SOLO = ['Unistructural', 'Multistructural', 'Relational', 'Extended Abstract'] as const
export type LevelSolo = typeof LEVEL_SOLO[number]

export interface Tujuan { teks: string; solo: LevelSolo | '' }
export interface Pertemuan { no: number; judul: string; topik: string; tp: Tujuan[] }
export interface ItemDeskripsi { nama: string; deskripsi: string }
export type JenisKaitan = 'materi' | 'lkpd' | 'kuis'

export interface Kurikulum {
  identitas: {
    mapel: string; bab: string; kelas: string; fase: string; alokasi: string
    tahun: string; penyusun: string; sekolah: string
  }
  cp: { rujukan: string; rumusan: string; elemen: ItemDeskripsi[] }
  profil: ItemDeskripsi[]
  lintasDisiplin: ItemDeskripsi[]
  pertemuan: Pertemuan[]
  /** Pertemuan yang TP-nya ditampilkan di halaman Peta. */
  petaPertemuan: number[]
  /** Pemetaan manual id konten → nomor pertemuan. Bila id tidak ada, dipakai aturan otomatis. */
  kaitan: Record<JenisKaitan, Record<string, number[]>>
}

export const KURIKULUM_BAWAAN: Kurikulum = {
  identitas: {
    mapel: 'IPS (Geografi)',
    bab: 'Bab 4 – Mitigasi Bencana',
    kelas: 'XI',
    fase: 'F',
    alokasi: '4 pertemuan (4 × 90 menit)',
    tahun: '2026/2027',
    penyusun: 'Siti Kharimah',
    sekolah: '',
  },
  cp: {
    rujukan: 'Keputusan Kepala BSKAP Nomor 032/H/KR/2024',
    rumusan: 'Pada akhir Fase F, peserta didik mampu mengidentifikasi, memahami, mengolah, menganalisis, serta mengevaluasi secara keruangan tentang keuntungan posisi strategis wilayah Indonesia dan sumber daya alam, pola keanekaragaman hayati Indonesia dan dunia, kependudukan dan lingkungan hidup, kebencanaan, dan perubahan iklim. Peserta didik memahami kewilayahan dan pembangunan serta kerja sama antarwilayah.',
    elemen: [
      {
        nama: 'Pemahaman Konsep',
        deskripsi: 'Peserta didik memahami secara keruangan tentang keuntungan posisi strategis wilayah Indonesia dan sumber daya alam, pola keanekaragaman hayati Indonesia dan dunia, kependudukan, lingkungan hidup, kebencanaan, serta perubahan iklim. Peserta didik memahami kewilayahan dan pembangunan serta kerja sama antarwilayah yang terjadi.',
      },
      {
        nama: 'Keterampilan Proses',
        deskripsi: 'Peserta didik mampu mengamati fenomena geosfer di Indonesia dan dunia, membuat pertanyaan untuk menggali informasi secara mendalam tentang fenomena geosfer fisik atau sosial. Selain itu, peserta didik mampu mengumpulkan informasi yang diperoleh serta mengomunikasikannya dalam bentuk peta sederhana atau menggunakan aplikasi digital, grafik, infografis, dan tabel. Peserta didik mampu merefleksikan informasi, hasil observasi, dan hasil dokumentasi yang diperoleh serta mengomunikasikannya ke media yang tersedia. Peserta didik merencanakan projek lanjutan secara kolaboratif dalam rangka meningkatkan pemahaman terhadap kerja sama antarwilayah di Indonesia.',
      },
    ],
  },
  profil: [
    { nama: 'Keimanan dan Ketakwaan terhadap Tuhan YME', deskripsi: 'Menyadari kebesaran Tuhan YME dengan memahami fenomena bencana sebagai bagian dari sistem ciptaan-Nya, serta menunjukkan rasa syukur dan kepedulian terhadap kelestarian lingkungan hidup sekitar.' },
    { nama: 'Kewargaan', deskripsi: 'Membangun rasa tanggung jawab sebagai warga negara dalam menjaga keselamatan lingkungan serta berpartisipasi aktif dalam upaya mitigasi risiko bencana.' },
    { nama: 'Kreativitas', deskripsi: 'Mengembangkan gagasan inovatif dan solusi dalam memecahkan masalah kebencanaan.' },
    { nama: 'Kemandirian', deskripsi: 'Menunjukkan inisiatif dan tanggung jawab dalam proses belajar dan menyelesaikan tugas secara mandiri.' },
    { nama: 'Komunikasi', deskripsi: 'Mampu menyampaikan gagasan, hasil analisis, dan argumentasi terkait kebencanaan secara efektif, baik lisan maupun tertulis.' },
    { nama: 'Kesehatan (Lingkungan)', deskripsi: 'Memahami keselamatan fisik dan lingkungan, membangun kesiapsiagaan dalam merespons situasi darurat bencana, serta memiliki kesadaran untuk menjaga kesehatan Bumi.' },
    { nama: 'Kolaborasi', deskripsi: 'Berinteraksi dan bekerja sama secara aktif dalam kelompok untuk menganalisis dan menyelesaikan tugas demi mencapai tujuan bersama.' },
    { nama: 'Penalaran Kritis', deskripsi: 'Mampu menganalisis data spasial risiko bencana, mengidentifikasi hubungan sebab-akibat, dan menyimpulkan informasi data spasial secara logis.' },
  ],
  lintasDisiplin: [
    { nama: 'Biologi', deskripsi: 'Hubungan vegetasi dengan kerawanan longsor dan peran tutupan lahan dalam mitigasi bencana.' },
    { nama: 'Matematika', deskripsi: 'Pengukuran, skala, grafik, dan analisis data dalam pemetaan serta interpretasi fenomena bencana.' },
    { nama: 'Sosiologi', deskripsi: 'Interaksi manusia dengan lingkungan, dampak bencana terhadap masyarakat, dan perubahan sosial akibat bencana.' },
    { nama: 'Ekonomi', deskripsi: 'Pemanfaatan sumber daya alam, dampak ekonomi bencana, dan pembangunan berkelanjutan.' },
    { nama: 'Teknologi Informasi dan Komunikasi', deskripsi: 'Penggunaan Web-GIS dan analisis data geospasial.' },
  ],
  pertemuan: [
    {
      no: 1,
      judul: 'Memahami Konsep Dasar Kebencanaan',
      topik: 'Memahami konsep dasar kebencanaan dan membedah pola sebaran risiko bencana di Indonesia.',
      tp: [
        { teks: 'Peserta didik mampu memahami definisi bencana dan komponen risiko bencana (hazard, exposure, vulnerability, capacity) dengan tepat.', solo: 'Relational' },
        { teks: 'Peserta didik mampu mengidentifikasi jenis-jenis dan faktor penyebab bencana alam, nonalam, dan sosial berdasarkan karakteristiknya dengan benar.', solo: 'Multistructural' },
        { teks: 'Peserta didik mampu menganalisis dampak fenomena bencana alam, nonalam, dan sosial terhadap kehidupan dilihat dari kondisi sosial dan ekonominya.', solo: 'Relational' },
        { teks: 'Peserta didik mampu mengidentifikasi pola sebaran dan potensi bencana di Indonesia secara terstruktur.', solo: 'Multistructural' },
      ],
    },
    {
      no: 2,
      judul: 'Analisis Mendalam Bencana Banjir Kota Bandar Lampung',
      topik: 'Analisis mendalam tingkat kerawanan dan mitigasi bencana banjir di Kota Bandar Lampung.',
      tp: [
        { teks: 'Peserta didik mampu memahami pengertian, jenis, faktor, dan manajemen bencana banjir secara terstruktur dan benar.', solo: 'Relational' },
        { teks: 'Peserta didik mampu menganalisis tingkat kerawanan bencana banjir di Kota Bandar Lampung dengan memanfaatkan platform Web-GIS secara akurat.', solo: 'Relational' },
        { teks: 'Peserta didik mampu membandingkan zona rawan banjir dan zona aman banjir beserta faktor-faktor penyebabnya dengan benar.', solo: 'Relational' },
        { teks: 'Peserta didik mampu memprediksi dampak aktivitas antropogenik terhadap tingkat kerawanan bencana banjir di lingkungan sekitar.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu menyusun rencana kesiapsiagaan dalam menghadapi bencana banjir di Kota Bandar Lampung.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu memberikan solusi penanganan bencana banjir pada fase tanggap darurat berdasarkan analisis kondisi lapangan, tingkat risiko, dan kebutuhan masyarakat.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu merefleksikan kesiapsiagaan diri berdasarkan hasil analisis pembelajaran menggunakan media Web-GIS dengan tepat.', solo: 'Extended Abstract' },
      ],
    },
    {
      no: 3,
      judul: 'Analisis Mendalam Bencana Tanah Longsor Kota Bandar Lampung',
      topik: 'Analisis mendalam tingkat kerawanan dan mitigasi bencana tanah longsor di Kota Bandar Lampung.',
      tp: [
        { teks: 'Peserta didik mampu memahami pengertian, jenis, faktor, dan manajemen bencana tanah longsor secara terstruktur dan benar.', solo: 'Relational' },
        { teks: 'Peserta didik mampu menganalisis tingkat kerawanan bencana tanah longsor di Kota Bandar Lampung dengan memanfaatkan platform Web-GIS secara akurat.', solo: 'Relational' },
        { teks: 'Peserta didik mampu membandingkan zona rawan tanah longsor dan zona aman tanah longsor beserta faktor-faktor penyebabnya dengan benar.', solo: 'Relational' },
        { teks: 'Peserta didik mampu memprediksi dampak aktivitas antropogenik terhadap tingkat kerawanan bencana tanah longsor di lingkungan sekitar.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu menyusun rencana kesiapsiagaan dalam menghadapi bencana tanah longsor di Kota Bandar Lampung.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu memberikan solusi penanganan bencana tanah longsor pada fase tanggap darurat berdasarkan analisis kondisi lapangan, tingkat risiko, dan kebutuhan masyarakat.', solo: 'Extended Abstract' },
        { teks: 'Peserta didik mampu merefleksikan kesiapsiagaan diri berdasarkan hasil analisis pembelajaran menggunakan media Web-GIS dengan tepat.', solo: 'Extended Abstract' },
      ],
    },
    {
      no: 4,
      judul: 'Analisis Spasial Berbasis Data',
      topik: 'Analisis spasial keterpaparan risiko bencana serta evaluasi literasi kebencanaan.',
      tp: [
        { teks: 'Peserta didik mampu menganalisis korelasi spasial antara kerawanan bencana dengan keterpaparan untuk menentukan prioritas mitigasi dengan benar.', solo: 'Unistructural' },
        { teks: 'Peserta didik mampu mengomunikasikan hasil analisis spasial melalui presentasi secara terstruktur dan logis.', solo: 'Multistructural' },
        { teks: 'Peserta didik mampu membandingkan dan memberi solusi mitigasi bencana melalui diskusi dan tanya jawab.', solo: 'Relational' },
      ],
    },
  ],
  petaPertemuan: [2, 3, 4],
  kaitan: { materi: {}, lkpd: {}, kuis: {} },
}

/** Lengkapi data dari database dengan nilai bawaan agar field yang hilang tidak membuat halaman error. */
export function normalisasi(raw: unknown): Kurikulum {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Partial<Kurikulum>
  const b = KURIKULUM_BAWAAN
  const arr = <T,>(v: unknown, def: T[]): T[] => (Array.isArray(v) ? (v as T[]) : def)
  return {
    identitas: { ...b.identitas, ...(d.identitas || {}) },
    cp: {
      rujukan: d.cp?.rujukan ?? b.cp.rujukan,
      rumusan: d.cp?.rumusan ?? b.cp.rumusan,
      elemen: arr(d.cp?.elemen, b.cp.elemen),
    },
    profil: arr(d.profil, b.profil),
    lintasDisiplin: arr(d.lintasDisiplin, b.lintasDisiplin),
    pertemuan: arr<Pertemuan>(d.pertemuan, b.pertemuan).map((p, i) => ({
      no: Number(p?.no) || i + 1, judul: p?.judul || '', topik: p?.topik || '',
      tp: arr<Tujuan>(p?.tp, []).map(t => ({ teks: t?.teks || '', solo: (t?.solo || '') as Tujuan['solo'] })),
    })),
    petaPertemuan: arr<number>(d.petaPertemuan, b.petaPertemuan),
    kaitan: {
      materi: { ...(d.kaitan?.materi || {}) },
      lkpd: { ...(d.kaitan?.lkpd || {}) },
      kuis: { ...(d.kaitan?.kuis || {}) },
    },
  }
}

export async function muatKurikulum(batasMs = 0): Promise<{ data: Kurikulum; dariDatabase: boolean; galat?: string }> {
  let query = supabase.from('kurikulum').select('data').eq('id', 'utama')
  if (batasMs > 0) query = query.abortSignal(AbortSignal.timeout(batasMs))
  const { data, error } = await query.maybeSingle()
  if (error) return { data: KURIKULUM_BAWAAN, dariDatabase: false, galat: error.message }
  if (!data) return { data: KURIKULUM_BAWAAN, dariDatabase: false }
  return { data: normalisasi(data.data), dariDatabase: true }
}

let cache: Promise<Kurikulum> | null = null
/** Hapus cache setelah admin menyimpan, agar halaman lain memuat ulang. */
export function resetCacheKurikulum() { cache = null }

/** Hook untuk halaman publik. Mengembalikan null selama memuat. */
export function useKurikulum(): Kurikulum | null {
  const [k, setK] = useState<Kurikulum | null>(null)
  useEffect(() => {
    let aktif = true
    // Bila database lambat (>6 detik), halaman tetap tampil dengan data bawaan.
    cache ??= muatKurikulum(6000).then(r => r.data).catch(() => KURIKULUM_BAWAAN)
    cache.then(d => { if (aktif) setK(d) })
    return () => { aktif = false }
  }, [])
  return k
}

/** Tebak pertemuan dari teks (nama jenis bencana, judul, deskripsi). */
export function tebakPertemuan(teks: string, cadangan: number[] = [1]): number[] {
  const s = teks.toLowerCase()
  const hasil: number[] = []
  if (s.includes('banjir')) hasil.push(2)
  if (s.includes('longsor')) hasil.push(3)
  return hasil.length ? hasil : cadangan
}

/** Aturan otomatis bila admin belum menetapkan pemetaan manual. */
export function pertemuanOtomatis(jenis: JenisKaitan, info: { judul?: string; jenisBencana?: string | null; konsepDasar?: boolean; deskripsi?: string | null }): number[] {
  if (jenis === 'materi') {
    if (info.konsepDasar) return [1]
    return tebakPertemuan(info.jenisBencana || info.judul || '', [1])
  }
  if (jenis === 'lkpd') return tebakPertemuan(`${info.jenisBencana || ''} ${info.judul || ''}`, [])
  return tebakPertemuan(`${info.judul || ''} ${info.deskripsi || ''}`, [1])
}

export function pertemuanUntuk(k: Kurikulum, jenis: JenisKaitan, id: string, info: Parameters<typeof pertemuanOtomatis>[1]): number[] {
  const manual = k.kaitan[jenis]?.[id]
  return Array.isArray(manual) ? manual : pertemuanOtomatis(jenis, info)
}

export function jumlahTp(k: Kurikulum) { return k.pertemuan.reduce((n, p) => n + p.tp.length, 0) }
