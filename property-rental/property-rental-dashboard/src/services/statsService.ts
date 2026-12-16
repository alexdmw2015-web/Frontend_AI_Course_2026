import { apiClient } from './apiClient'
import type { DashboardStats } from '../types/stats'

export const statsService = {
  getStats() {
    return apiClient.get<DashboardStats>('/stats')
  },
}
