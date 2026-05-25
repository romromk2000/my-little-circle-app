'use client'

import Image from 'next/image'
import type { ParkWithDistance } from '@/types/parks'
import { getMlcScore, getMlcMax, getTagColour } from '@/lib/parks'

type Props = {
  park: ParkWithDistance
  isActive: boolean
  onClick: () => void
}

export default function ParkCard({ park, isActive, onClick }: Props) {
  const score = getMlcScore(park)
  const max = getMlcMax(park)
  const photo = park.photo_urls?.[0] ?? null
  const tag = park.highlight_tag
  const tagStyle = tag ? getTagColour(tag) : null
  const distLabel =
    park.distance_km < 999
      ? park.distance_km < 1
        ? `${Math.round(park.distance_km * 1000)}m`
        : `${park.distance_km.toFixed(1)}km`
      : null

  return (
    <button
      onClick={onClick}
      className={`
        flex-shrink-0 w-[240px] rounded-2xl overflow-hidden text-left
        border transition-all duration-200
        ${isActive
          ? 'border-[#A8C5A0] border-[1.5px] shadow-sm'
          : 'border-black/8 hover:border-black/20'
        }
        bg-white
      `}
    >
      <div className="relative w-full h-[110px] bg-[#c8dfc8]">
        {photo ? (
          <Image
            src={photo}
            alt={park.name}
            fill
            className="object-cover"
            sizes="240px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#c8dfc8] to-[#a8c5a0]">
            <i className="ti ti-trees text-[#6a9e6a] opacity-50 text-4xl" aria-hidden="true" />
          </div>
        )}

        {tag && tagStyle && (
          <div
            className={`
              absolute bottom-2 left-2 flex items-center gap-1
              px-2.5 py-1 rounded-full text-[11px] font-medium
              ${tagStyle.bg} ${tagStyle.text}
            `}
            style={{ backdropFilter: 'blur(4px)' }}
          >
            <i className={`ti ${tagStyle.icon} text-[11px]`} aria-hidden="true" />
            {tag}
          </div>
        )}
      </div>

      <div className="px-3 pt-2.5 pb-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <p className="text-[13px] font-medium text-[#2C2C2A] leading-snug">
            {park.name}
          </p>
          {distLabel && (
            <span className="flex items-center gap-1 text-[11px] text-[#5F5E5A] whitespace-nowrap mt-0.5">
              <i className="ti ti-map-pin text-[11px]" aria-hidden="true" />
              {distLabel}
            </span>
          )}
        </div>

        {park.description && (
          <p className="text-[11px] text-[#5F5E5A] leading-snug mb-2 line-clamp-2">
            {park.description}
          </p>
        )}

        {max > 0 && (
          <div className="inline-flex items-center gap-1.5 bg-[#EAF3DE] rounded-full px-2.5 py-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#639922]" />
            <span className="text-[11px] font-medium text-[#27500A]">
              MLC {score}/{max}
            </span>
          </div>
        )}
      </div>
    </button>
  )
}
