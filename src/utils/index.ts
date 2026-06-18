import dayjs from 'dayjs'
import type { RiskLevel, CategoryType } from '@/types'
import { categoryLabels, categoryColors, riskLevelLabels, riskLevelColors } from '@/data/mockData'

export const formatTime = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

export const formatRelativeTime = (date) => {
  const now = dayjs()
  const target = dayjs(date)
  const diffMinutes = now.diff(target, 'minute')
  
  if (diffMinutes < 1) return '刚刚'
  if (diffMinutes < 60) return `${diffMinutes}分钟前`
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}小时前`
  return `${Math.floor(diffMinutes / 1440)}天前`
}

export const getCategoryLabel = (category: CategoryType): string => {
  return categoryLabels[category] || category
}

export const getCategoryColor = (category: CategoryType): string => {
  return categoryColors[category] || '#6B7280'
}

export const getRiskLevelLabel = (level: RiskLevel): string => {
  return riskLevelLabels[level] || level
}

export const getRiskLevelColor = (level: RiskLevel): string => {
  return riskLevelColors[level] || '#6B7280'
}

export const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
  switch (trend) {
    case 'up': return '↑'
    case 'down': return '↓'
    case 'stable': return '→'
  }
}

export const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
  switch (trend) {
    case 'up': return '#EF4444'
    case 'down': return '#10B981'
    case 'stable': return '#6B7280'
  }
}

export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const getStatusLabel = (status: 'pending' | 'processing' | 'resolved') => {
  switch (status) {
    case 'pending': return '待处理'
    case 'processing': return '处理中'
    case 'resolved': return '已解决'
  }
}

export const getStatusColor = (status: 'pending' | 'processing' | 'resolved') => {
  switch (status) {
    case 'pending': return '#F59E0B'
    case 'processing': return '#3B82F6'
    case 'resolved': return '#10B981'
  }
}

export const getKeywordTypeLabel = (type: 'brand' | 'spokesperson' | 'product' | 'competitor') => {
  switch (type) {
    case 'brand': return '品牌词'
    case 'spokesperson': return '代言人'
    case 'product': return '产品型号'
    case 'competitor': return '竞品词'
  }
}

export const getKeywordTypeColor = (type: 'brand' | 'spokesperson' | 'product' | 'competitor') => {
  switch (type) {
    case 'brand': return '#1E3A8A'
    case 'spokesperson': return '#8B5CF6'
    case 'product': return '#0891B2'
    case 'competitor': return '#DC2626'
  }
}
