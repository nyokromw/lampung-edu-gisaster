'use client'

import dynamic from 'next/dynamic'
import TujuanPeta from '@/components/TujuanPeta'

const Map = dynamic(() => import('@/components/Map'), { ssr: false })

export default function PetaPage() {
  return <>
    <Map />
    <TujuanPeta />
  </>
}
