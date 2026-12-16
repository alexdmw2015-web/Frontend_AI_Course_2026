import type { PropertyStatus, PropertyType } from '../types/property'

export const PROPERTY_STATUSES: PropertyStatus[] = [
  'available',
  'rented',
  'maintenance',
  'pending',
]

export const PROPERTY_TYPES: PropertyType[] = [
  'apartment',
  'house',
  'commercial',
  'studio',
  'villa',
]

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  available: 'Available',
  rented: 'Rented',
  maintenance: 'Maintenance',
  pending: 'Pending',
}

export const TYPE_LABELS: Record<PropertyType, string> = {
  apartment: 'Apartment',
  house: 'House',
  commercial: 'Commercial',
  studio: 'Studio',
  villa: 'Villa',
}

export const STATUS_COLORS: Record<PropertyStatus, string> = {
  available: 'bg-emerald-100 text-emerald-800',
  rented: 'bg-blue-100 text-blue-800',
  maintenance: 'bg-amber-100 text-amber-800',
  pending: 'bg-violet-100 text-violet-800',
}

export const TYPE_COLORS: Record<PropertyType, string> = {
  apartment: 'bg-slate-100 text-slate-700',
  house: 'bg-slate-100 text-slate-700',
  commercial: 'bg-slate-100 text-slate-700',
  studio: 'bg-slate-100 text-slate-700',
  villa: 'bg-slate-100 text-slate-700',
}

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: 'dashboard' as const },
  { label: 'Properties', path: '/properties', icon: 'properties' as const },
]
