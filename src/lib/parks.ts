import { supabase } from './supabase'
import type { Park, ParkWithDistance, ParkFilters } from '@/types/parks'

export function getMlcScore(park: Park): number {
  const scores = [
    park.score_safety,
    park.score_access,
    park.score_facilities,
    park.score_equipment,
    park.score_upkeep,
  ]
  const valid = scores.filter((s): s is number => s !== null)
  if (valid.length === 0) return 0
  return valid.reduce((a, b) => a + b, 0)
}

export function getMlcMax(park: Park): number {
  const scores = [
    park.score_safety,
    park.score_access,
    park.score_facilities,
    park.score_equipment,
    park.score_upkeep,
  ]
  return scores.filter((s) => s !== null).length * 5
}

export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function getTagColour(tag: string): {
  bg: string
  text: string
  icon: string
} {
  const lower = tag.toLowerCase()
  if (lower.includes('paddl') || lower.includes('water') || lower.includes('pool')) {
    return { bg: 'bg-[#EAF3DE]', text: 'text-[#173404]', icon: 'ti-droplet' }
  }
  if (lower.includes('café') || lower.includes('cafe') || lower.includes('coffee')) {
    return { bg: 'bg-[#E6F1FB]', text: 'text-[#042C53]', icon: 'ti-coffee' }
  }
  if (lower.includes('park') || lower.includes('car')) {
    return { bg: 'bg-[#FAEEDA]', text: 'text-[#412402]', icon: 'ti-car' }
  }
  if (lower.includes('toilet') || lower.includes('facilit')) {
    return { bg: 'bg-[#F1EFE8]', text: 'text-[#2C2C2A]', icon: 'ti-building' }
  }
  return { bg: 'bg-[#FBEAF0]', text: 'text-[#4B1528]', icon: 'ti-star' }
}

export async function fetchApprovedParks(): Promise<Park[]> {
  const { data, error } = await supabase
    .from('parks')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export function filterAndSortParks(
  parks: Park[],
  filters: ParkFilters,
  userLat: number | null,
  userLng: number | null
): ParkWithDistance[] {
  return parks
    .map((park) => {
      const distance_km =
        userLat !== null && userLng !== null && park.lat && park.lng
          ? getDistanceKm(userLat, userLng, park.lat, park.lng)
          : 999
      return { ...park, distance_km }
    })
    .filter((park) => {
      const score = getMlcScore(park)
      const max = getMlcMax(park)
      const ratingOutOf5 = max > 0 ? (score / max) * 5 : 0
      return (
        ratingOutOf5 >= filters.minRating &&
        park.distance_km <= filters.maxDistance
      )
    })
    .sort((a, b) => a.distance_km - b.distance_km)
}
