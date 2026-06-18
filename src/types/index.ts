export type RiskLevel = 'high' | 'medium' | 'low'

export type CategoryType = 'price' | 'quality' | 'opinion' | 'spam'

export interface KeywordConfig {
  id: string
  name: string
  type: 'brand' | 'spokesperson' | 'product' | 'competitor'
}

export interface Danmaku {
  id: string
  content: string
  timestamp: string
  timePoint: string
  sentiment: 'positive' | 'negative' | 'neutral'
  category: CategoryType
  userId: string
  userName: string
}

export interface Topic {
  id: string
  title: string
  keyword: string
  startTime: string
  peakTime: string
  danmakuCount: number
  negativeRatio: number
  riskLevel: RiskLevel
  relatedAnchorSpeech: string
  relatedProduct: string
  categoryStats: {
    price: number
    quality: number
    opinion: number
    spam: number
  }
  danmakus: Danmaku[]
  isFermenting?: boolean
  fermentGrowth?: number
}

export interface FollowUpItem {
  id: string
  danmakuId: string
  topicId: string
  topicTitle: string
  danmakuContent: string
  category: CategoryType
  riskLevel: RiskLevel
  responseScript: string
  department: string
  deadline: string
  status: 'pending' | 'processing' | 'resolved'
  createdAt: string
  isFermenting?: boolean
  fermentGrowth?: number
  relatedAnchorSpeech?: string
  relatedProduct?: string
  timePoint?: string
}

export interface SentimentStats {
  totalDanmakuCount: number
  negativeRatio: number
  positiveRatio: number
  neutralRatio: number
  trend: 'up' | 'down' | 'stable'
  trendValue: number
}

export interface FermentInfo {
  id: string
  topicId: string
  topicTitle: string
  yesterdayCount: number
  todayCount: number
  growthRate: number
  riskLevel: RiskLevel
  isContinuing: boolean
}
