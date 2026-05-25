'use client'

import type { ParkFilters } from '@/types/parks'

type Props = {
  filters: ParkFilters
  onChange: (filters: ParkFilters) => void
}

const RATING_OPTIONS = [
  { label: 'Any rating', value: 0 },
  { label: 'MLC 3+', value: 3 },
  { label: 'MLC 4+', value: 4 },
]

const DISTANCE_OPTIONS = [
  { label: '0.5km', value: 0.5 },
  { label: '1km', value: 1 },
  { label: '2km', value: 2 },
  { label: 'Any', value: 999 },
]

export default function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="absolute top-4 left-3 right-3 z-10 flex items-center gap-2">
      <div className="flex items-center gap-1.5 bg-[#FAF8F5] rounded-full px-3 py-2 border border-black/8 shadow-sm overflow-x-auto">
        <i className="ti ti-adjustments-horizontal text-[#5F5E5A] text-[15px] shrink-0" aria-hidden="true" />

        {RATING_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ ...filters, minRating: opt.value })}
            className={`
              shrink-0 text-[11px] px-2.5 py-1 rounded-full border transition-all
              ${filters.minRating === opt.value
                ? 'bg-[#A8C5A0] border-[#A8C5A0] text-[#173404] font-medium'
                : 'bg-white border-black/10 text-[#3d3d3a] hover:border-black/20'
              }
            `}
          >
            {opt.label}
          </button>
        ))}

        <div className="w-px h-4 bg-black/10 mx-1 shrink-0" />

        {DISTANCE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ ...filters, maxDistance: opt.value })}
            className={`
              shrink-0 text-[11px] px-2.5 py-1 rounded-full border transition-all
              ${filters.maxDistance === opt.value
                ? 'bg-[#A3C4D9] border-[#A3C4D9] text-[#042C53] font-medium'
                : 'bg-white border-black/10 text-[#3d3d3a] hover:border-black/20'
              }
            `}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
