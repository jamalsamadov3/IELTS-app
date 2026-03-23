'use client'

import { useEffect, useRef, useCallback } from 'react'

/**
 * Canvas-based waveform visualizer hook
 * AnalyserNode dan ma'lumot o'qib, chiroyli ovoz to'lqinini chizadi
 */
export function useWaveform(canvasRef, analyserNode, isActive = false) {
  const animationRef = useRef(null)
  const smoothDataRef = useRef(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const analyser = analyserNode

    if (!canvas || !analyser) {
      animationRef.current = requestAnimationFrame(draw)
      return
    }

    const ctx = canvas.getContext('2d')
    const { width, height } = canvas

    // Canvas o'lchamini to'g'rilash (retina display uchun)
    const dpr = window.devicePixelRatio || 1
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = canvas.offsetWidth * dpr
      canvas.height = canvas.offsetHeight * dpr
      ctx.scale(dpr, dpr)
    }

    const displayWidth = canvas.offsetWidth
    const displayHeight = canvas.offsetHeight

    // Frequency ma'lumotlarini olish
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    analyser.getByteFrequencyData(dataArray)

    // Smoothing
    if (!smoothDataRef.current || smoothDataRef.current.length !== bufferLength) {
      smoothDataRef.current = new Float32Array(bufferLength)
    }

    for (let i = 0; i < bufferLength; i++) {
      smoothDataRef.current[i] += (dataArray[i] - smoothDataRef.current[i]) * 0.15
    }

    // Canvas tozalash
    ctx.clearRect(0, 0, displayWidth, displayHeight)

    if (!isActive) {
      // Idle holat — tekis chiziq
      ctx.beginPath()
      ctx.moveTo(0, displayHeight / 2)
      ctx.lineTo(displayWidth, displayHeight / 2)
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.2)'
      ctx.lineWidth = 1
      ctx.stroke()

      animationRef.current = requestAnimationFrame(draw)
      return
    }

    // Barlar soni va o'lchami
    const barCount = 64
    const barWidth = displayWidth / barCount * 0.6
    const gap = displayWidth / barCount * 0.4
    const centerY = displayHeight / 2

    for (let i = 0; i < barCount; i++) {
      // Ma'lumotlardan bar balandligini hisoblash
      const dataIndex = Math.floor(i * bufferLength / barCount)
      const value = smoothDataRef.current[dataIndex] / 255

      const barHeight = Math.max(2, value * centerY * 0.9)
      const x = i * (barWidth + gap) + gap / 2

      // Glow effekt
      ctx.shadowBlur = 8 + value * 12
      ctx.shadowColor = `rgba(139, 92, 246, ${0.3 + value * 0.4})`

      // Gradient rang
      const alpha = 0.4 + value * 0.6
      ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`

      // Yuqori va pastga simmetrik chizish
      const radius = Math.min(barWidth / 2, 3)
      roundRect(ctx, x, centerY - barHeight, barWidth, barHeight * 2, radius)
    }

    // Shadow tozalash
    ctx.shadowBlur = 0

    animationRef.current = requestAnimationFrame(draw)
  }, [canvasRef, analyserNode, isActive])

  useEffect(() => {
    animationRef.current = requestAnimationFrame(draw)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [draw])
}

// Rounded rectangle helper
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
  ctx.fill()
}
