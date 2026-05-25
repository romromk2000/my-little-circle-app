'use client'

import { useEffect, useRef } from 'react'
import type { ParkWithDistance } from '@/types/parks'
import { getMlcScore, getMlcMax } from '@/lib/parks'

type Props = {
  park: ParkWithDistance | null
  onClose: () => void
}

const SCORE_CATEGORIES = [
  { key: 'score_safety', label: 'Safety' },
  { key: 'score_access', label: 'Buggy access' },
  { key: 'score_facilities', label: 'Facilities' },
  { key: 'score_equipment', label: 'Equipment' },
  { key: 'score_upkeep', label: 'Upkeep' },
] as const

export default function ParkBottomSheet({ park, onClose }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!park) return null

  const score = getMlcScore(park)
  const max = getMlcMax(park)
  const distLabel =
    park.distance_km < 999
      ? park.distance_km < 1
        ? `${Math.round(park.distance_km * 1000)}m away`
        : `${park.distance_km.toFixed(1)}km away`
      : null

  return (
    <>
      <div
        className="absolute inset-0 z-20"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 z-30 bg-[#FAF8F5] rounded-t-3xl border-t border-black/8"
        style={{ animation: 'slideUp 0.25s ease-out' }}
        role="dialog"
        aria-label={park.name}
      >
        <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-3 mb-4" />

        <div className="px-5 pb-6">
          <div className="flex items-start justify-between mb-1">
            <h2 className="text-[17px] font-medium text-[#2C2C2A] leading-snug">
              {park.name}
            </h2>
            <button
              onClick={onClose}
              className="text-[#888780] hover:text-[#2C2C2A] transition-colors p-1 -mr-1"
              aria-label="Close"
            >
              <i className="ti ti-x text-[18px]" aria-hidden="true" />
            </button>
          </div>

          {(distLabel || park.address) && (
            <p className="text-[13px] text-[#5F5E5A] mb-4">
              {[distLabel, park.address].filter(Boolean).join(' · ')}
            </p>
          )}

          {max > 0 && (
            <div className="mb-4">
              {SCORE_CATEGORIES.map(({ key, label }) => {
                const val = park[key] as number | null
                if (val === null) return null
                return (
                  <div key={key} className="flex items-center gap-3 mb-2">
                    <span className="text-[12px] text-[#5F5E5A] w-28 shrink-0">
                      {label}
                    </span>
                    <div className="flex-1 h-1.5 bg-[#E8E6DF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#A8C5A0] rounded-full transition-all duration-500"
                        style={{ width: `${(val / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-medium text-[#3B6D11] w-4 text-right">
                      {val}
                    </span>
                  </div>
                )
              })}

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-black/8">
                <span className="text-[13px] text-[#5F5E5A]">MLC Rating</span>
                <span className="text-[20px] font-medium text-[#2C2C2A]">
                  {score}
                  <span className="text-[13px] text-[#888780] font-normal">
                    {' '}/ {max}
                  </span>
                </span>
              </div>
            </div>
          )}

          <a
            href={`/parks/${park.id}`}
            className="
              block w-full text-center py-3 rounded-xl
              bg-[#2C2C2A] text-[#FAF8F5] text-[14px] font-medium
              hover:bg-[#444441] transition-colors
            "
          >
            View full details
          </a>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>
  )
}
