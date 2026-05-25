export type Park = {
  id: string
  name: string
  address: string | null
  description: string | null
  highlight_tag: string | null
  lat: number
  lng: number
  photo_urls: string[]
  score_safety: number | null
  score_access: number | null
  score_facilities: number | null
  score_equipment: number | null
  score_upkeep: number | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export type ParkWithDistance = Park & {
  distance_km: number
}

export type ParkFilters = {
  minRating: number
  maxDistance: number
}
