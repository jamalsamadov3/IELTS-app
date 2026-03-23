'use client'

import { useRef } from 'react'
import { useWaveform } from '@/hooks/useWaveform'

/**
 * Ovoz to'lqini vizualizatsiyasi
 * AI gapirayotganda yoki foydalanuvchi yozayotganda ko'rsatiladi
 */
export default function WaveformVisualizer({ analyserNode, isActive }) {
  const canvasRef = useRef(null)

  useWaveform(canvasRef, analyserNode, isActive)

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      <canvas
        ref={canvasRef}
        className="w-full h-32 md:h-40"
        style={{ width: '100%', height: '160px' }}
      />
      {/* Chetlardagi gradient fade */}
      <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-dark-bg to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-dark-bg to-transparent pointer-events-none" />
    </div>
  )
}
