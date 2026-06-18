import { create } from 'zustand'
import type { KeywordConfig, Topic, FollowUpItem, SentimentStats, Danmaku, FermentInfo, CategoryType, RiskLevel } from '@/types'
import { mockKeywords, mockTopics, mockSentimentStats, mockFollowUpItems, mockRiskDanmakus, mockFermentInfos } from '@/data/mockData'

interface AppState {
  keywords: KeywordConfig[]
  topics: Topic[]
  sentimentStats: SentimentStats
  followUpItems: FollowUpItem[]
  riskDanmakus: Danmaku[]
  fermentInfos: FermentInfo[]
  selectedKeywords: string[]
  currentLiveTitle: string
  
  setKeywords: (keywords: KeywordConfig[]) => void
  addKeyword: (keyword: Omit<KeywordConfig, 'id'>) => void
  removeKeyword: (id: string) => void
  toggleKeyword: (id: string) => void
  
  addFollowUp: (item: Omit<FollowUpItem, 'id' | 'createdAt' | 'status'>) => void
  updateFollowUp: (id: string, updates: Partial<FollowUpItem>) => void
  updateFollowUpStatus: (id: string, status: FollowUpItem['status']) => void
  
  getTopicById: (id: string) => Topic | undefined
  getFollowUpById: (id: string) => FollowUpItem | undefined
  getHighRiskTopics: () => Topic[]
  getFermentingTopics: () => Topic[]
}

export const useAppStore = create<AppState>((set, get) => ({
  keywords: mockKeywords,
  topics: mockTopics,
  sentimentStats: mockSentimentStats,
  followUpItems: mockFollowUpItems,
  riskDanmakus: mockRiskDanmakus,
  fermentInfos: mockFermentInfos,
  selectedKeywords: mockKeywords.map(k => k.id),
  currentLiveTitle: 'XX手机新品发布会直播',

  setKeywords: (keywords) => set({ keywords }),
  
  addKeyword: (keyword) => set((state) => ({
    keywords: [...state.keywords, { ...keyword, id: `kw-${Date.now()}` }]
  })),
  
  removeKeyword: (id) => set((state) => ({
    keywords: state.keywords.filter(k => k.id !== id),
    selectedKeywords: state.selectedKeywords.filter(kid => kid !== id)
  })),
  
  toggleKeyword: (id) => set((state) => ({
    selectedKeywords: state.selectedKeywords.includes(id)
      ? state.selectedKeywords.filter(kid => kid !== id)
      : [...state.selectedKeywords, id]
  })),
  
  addFollowUp: (item) => set((state) => ({
    followUpItems: [
      {
        ...item,
        id: `follow-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'pending'
      },
      ...state.followUpItems
    ]
  })),
  
  updateFollowUp: (id, updates) => set((state) => ({
    followUpItems: state.followUpItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    )
  })),
  
  updateFollowUpStatus: (id, status) => set((state) => ({
    followUpItems: state.followUpItems.map(item =>
      item.id === id ? { ...item, status } : item
    )
  })),
  
  getTopicById: (id) => get().topics.find(t => t.id === id),
  
  getFollowUpById: (id) => get().followUpItems.find(f => f.id === id),
  
  getHighRiskTopics: () => get().topics.filter(t => t.riskLevel === 'high'),
  
  getFermentingTopics: () => get().topics.filter(t => t.isFermenting),
}))
