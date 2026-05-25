'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import type { Park, ParkWithDistance, ParkFilters } from '@/types/parks'
import { fetchApprovedParks, filterAndSortParks, getMlcScore, getMlcMax } from '@/lib/parks'
import ParkCard from '@/components/parks/ParkCard'
import ParkBottomSheet from '@/components/parks/ParkBottomSheet'
import FilterBar from '@/components/parks/FilterBar'

const CAMBRIDGE_CENTER = { lat: 52.2053, lng: 0.1218 }

const DEFAULT_FILTERS: ParkFilters = {
  minRating: 0,
  maxDistance: 999,
}

export default function ParksPage() {
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map())
  const cardScrollRef = useRef<HTMLDivElement>(null)

  const [parks, setParks] = useState<Park[]>([])
  const [filtered, setFiltered] = useState<ParkWithDistance[]>([])
  const [filters, setFilters] = useState<ParkFilters>(DEFAULT_FILTERS)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [activePark, setActivePark] = useState<ParkWithDistance | null>(null)
  const [sheetPark, setSheetPark] = useState<ParkWithDistance | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation(null)
    )
  }, [])

  useEffect(() => {
    fetchApprovedParks()
      .then(setParks)
      .catch(() => setError('Could not load parks. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const result = filterAndSortParks(
      parks,
      filters,
      userLocation?.lat ?? null,
      userLocation?.lng ?? null
    )
    setFiltered(result)
  }, [parks, filters, userLocation])

  const initMap = useCallback(async () => {
    if (!mapRef.current || googleMapRef.current) return

    const loader = new Loader({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY!,
      version: 'weekly',
    })

    await loader.load()

    const map = new google.maps.Map(mapRef.current, {
      center: userLocation ?? CAMBRIDGE_CENTER,
      zoom: 14,
      disableDefaultUI: true,
      zoomControl: true,
      styles: [
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] },
        { elementType: 'geometry', stylers: [{ color: '#f0ede8' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c4dce8' }] },
        { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#d8e8d0' }] },
      ],
    })

    googleMapRef.current = map
  }, [userLocation])

  useEffect(() => {
    initMap()
  }, [initMap])

  useEffect(() => {
    const map = googleMapRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.setMap(null))
    markersRef.current.clear()

    filtered.forEach((park) => {
      if (!park.lat || !park.lng) return

      const score = getMlcScore(park)
      const max = getMlcMax(park)
      const ratio = max > 0 ? score / max : 0
      const color = ratio >= 0.8 ? '#A8C5A0' : ratio >= 0.6 ? '#A3C4D9' : '#F4B8A0'

      const marker = new google.maps.Marker({
        position: { lat: park.lat, lng: park.lng },
        map,
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z',
          fillColor: color,
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 1.5,
          scale: activePark?.id === park.id ? 2 : 1.5,
          anchor: new google.maps.Point(12, 22),
        },
      })

      marker.addListener('click', () => {
        setActivePark(park)
        setSheetPark(park)
      })

      markersRef.current.set(park.id, marker)
    })
  }, [filtered, activePark])

  const handleCardClick = (park: ParkWithDistance) => {
    setActivePark(park)
    setSheetPark(park)
    googleMapRef.current?.panTo({ lat: park.lat, lng: park.lng })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#FAF8F5]">
        <div className="text-[#888780] text-sm">Loading parks…</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#FAF8F5]">
        <div className="text-[#A32D2D] text-sm">{error}</div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#FAF8F5]">
      <div ref={mapRef} className="absolute inset-0" />

      <FilterBar filters={filters} onChange={setFilters} />

      {!sheetPark && (
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-3 mb-2" />
          <div
            ref={cardScrollRef}
            className="flex gap-3 overflow-x-auto px-4 pb-8 pt-1 scrollbar-none"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {filtered.length === 0 ? (
              <div className="w-full text-center text-[13px] text-[#888780] py-4">
                No parks match your filters
              </div>
            ) : (
              filtered.map((park) => (
                <div key={park.id} style={{ scrollSnapAlign: 'start' }}>
                  <ParkCard
                    park={park}
                    isActive={activePark?.id === park.id}
                    onClick={() => handleCardClick(park)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <ParkBottomSheet
        park={sheetPark}
        onClose={() => setSheetPark(null)}
      />
    </div>
  )
}
