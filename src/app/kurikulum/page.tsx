import type { Metadata } from 'next'
import KurikulumContent from './KurikulumContent'

export const metadata: Metadata = {
  title: 'Kurikulum: CP & TP',
  description: 'Capaian Pembelajaran (CP) Geografi Fase F dan Tujuan Pembelajaran (TP) materi kebencanaan yang didukung Lampung Edu Gisaster.',
}

export default function KurikulumPage() {
  return <KurikulumContent />
}
