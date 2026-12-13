import { ImageResponse } from 'next/og'

// Favicon & ikon aplikasi dibuat dari logo Lampung Edu Gisaster (sama dengan logo di navbar).
// Logo diambil saat build. Bila gagal (misalnya jaringan build menolak),
// dipakai ikon cadangan: penanda lokasi di atas gelombang, warna khas web.
export const LOGO_URL = 'https://pgptvvqfagpbdbjrtrqt.supabase.co/storage/v1/object/public/about-assets/LOGO%20(1).jpg'

async function logoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch(LOGO_URL, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return null
    const tipe = res.headers.get('content-type') || 'image/jpeg'
    if (!tipe.startsWith('image/')) return null
    const buf = Buffer.from(await res.arrayBuffer())
    return `data:${tipe};base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

export async function buatIkon(ukuran: number, sudut: number) {
  const logo = await logoDataUrl()
  const isi = logo
    ? <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff', borderRadius: sudut, overflow: 'hidden' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse hanya mendukung <img> biasa */}
        <img src={logo} alt="" width={ukuran} height={ukuran} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: sudut, background: 'linear-gradient(135deg, #0f766e 0%, #19385e 100%)' }}>
        <svg width={ukuran * 0.72} height={ukuran * 0.72} viewBox="0 0 24 24" fill="none">
          <path d="M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 6.5 10.6 6.5 10.6s6.5-6 6.5-10.6c0-3.6-2.9-6.4-6.5-6.4Z" fill="#ffffff" />
          <circle cx="12" cy="8.9" r="2.4" fill="#0f766e" />
          <path d="M2.5 20.5c1.6-1.2 3.2-1.2 4.8 0s3.2 1.2 4.7 0 3.2-1.2 4.8 0 3.1 1.2 4.7 0" stroke="#5eead4" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
  return new ImageResponse(isi, { width: ukuran, height: ukuran })
}
