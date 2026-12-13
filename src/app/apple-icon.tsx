import { buatIkon } from '@/lib/ikon-situs'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  // iOS membulatkan sudut sendiri, jadi ikon dibuat persegi penuh.
  return buatIkon(180, 0)
}
