export type PropertyStatus = 'available' | 'rented' | 'maintenance' | 'pending'

export type PropertyType = 'apartment' | 'house' | 'commercial' | 'studio' | 'villa'

export interface PropertyNote {
  id: string
  text: string
  createdAt: string
}

export interface Property {
  id: string
  title: string
  address: string
  propertyType: PropertyType
  status: PropertyStatus
  owner: string
  price: number
  image: string
  lastUpdated: string
  notes?: PropertyNote[]
  notesCount?: number
}

export interface PropertyFilters {
  search?: string
  status?: PropertyStatus | ''
  propertyType?: PropertyType | ''
}
