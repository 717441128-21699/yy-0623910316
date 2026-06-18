import { create } from 'zustand'
import Taro from '@tarojs/taro'
import type { KeywordConfig, Topic, FollowUpItem, SentimentStats, Danmaku, FermentInfo, CategoryType, RiskLevel } from '@/types'
import { mockKeywords, mockTopics, mockSentimentStats, mockFollowUpItems, mockRiskDanmakus, mockFermentInfos } from '@/data/mockData'

const STORAGE_KEY = 'live_monitor_store'

interface PersistedState {
  keywords: KeywordConfig[]
  selectedKeywords: string[]
  followUpItems: FollowUpItem[]
  onboardingCompleted: boolean
}

const loadPersistedState = (): Partial<PersistedState> => {
  try {
    const data = Taro.getStorageSync(STORAGE_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (e) {
    console.warn('[Store] 读取本地存储失败:', e)
  }
  return {}
}

const savePersistedState = (state: PersistedState) => {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('[Store] 写入本地存储失败:', e)
  }
}

interface AppState {
  keywords: KeywordConfig[]
  topics: Topic[]
  sentimentStats: SentimentStats
  followUpItems: FollowUpItem[]
  riskDanmakus: Danmaku[]
  fermentInfos: FermentInfo[]
  selectedKeywords: string[]
  currentLiveTitle: string
  onboardingCompleted: boolean
  
  setOnboardingCompleted: (completed: boolean) => void
  
  setKeywords: (keywords: KeywordConfig[]) => void
  addKeyword: (keyword: Omit<KeywordConfig, 'id'>) => string
  removeKeyword: (id: string) => void
  toggleKeyword: (id: string) => void
  
  addFollowUp: (item: Omit<FollowUpItem, 'id' | 'createdAt' | 'status'>) => string
  updateFollowUp: (id: string, updates: Partial<FollowUpItem>) => void
  updateFollowUpStatus: (id: string, status: FollowUpItem['status']) => void
  deleteFollowUp: (id: string) => void
  
  getTopicById: (id: string) => Topic | undefined
  getFollowUpById: (id: string) => FollowUpItem | undefined
  getHighRiskTopics: () => Topic[]
  getFermentingTopics: () => Topic[]
  
  getFilteredTopics: () => Topic[]
  getFilteredSentimentStats: () => SentimentStats
  getFilteredRiskDanmakus: () => Danmaku[]
  getFilteredFermentInfos: () => FermentInfo[]
  
  getTopicForDanmaku: (danmakuId: string) => Topic | undefined
}

const persisted = loadPersistedState()

export const useAppStore = create<AppState>((set, get) => {
  const initialKeywords = persisted.keywords || mockKeywords
  const initialSelected = persisted.selectedKeywords || (persisted.keywords
    ? persisted.keywords.map(k => k.id)
    : mockKeywords.map(k => k.id))

  const persist = () => {
    const state = get()
    savePersistedState({
      keywords: state.keywords,
      selectedKeywords: state.selectedKeywords,
      followUpItems: state.followUpItems,
      onboardingCompleted: state.onboardingCompleted,
    })
  }

  return {
    keywords: initialKeywords,
    topics: mockTopics,
    sentimentStats: mockSentimentStats,
    followUpItems: persisted.followUpItems || mockFollowUpItems,
    riskDanmakus: mockRiskDanmakus,
    fermentInfos: mockFermentInfos,
    selectedKeywords: initialSelected,
    currentLiveTitle: 'XX手机新品发布会直播',
    onboardingCompleted: persisted.onboardingCompleted || false,

    setOnboardingCompleted: (completed) => {
      set({ onboardingCompleted: completed })
      persist()
    },

    setKeywords: (keywords) => {
      set({ keywords })
      persist()
    },
    
    addKeyword: (keyword) => {
      const id = `kw-${Date.now()}`
      set((state) => ({
        keywords: [...state.keywords, { ...keyword, id }],
        selectedKeywords: [...state.selectedKeywords, id]
      }))
      persist()
      return id
    },
    
    removeKeyword: (id) => {
      set((state) => ({
        keywords: state.keywords.filter(k => k.id !== id),
        selectedKeywords: state.selectedKeywords.filter(kid => kid !== id)
      }))
      persist()
    },
    
    toggleKeyword: (id) => {
      set((state) => ({
        selectedKeywords: state.selectedKeywords.includes(id)
          ? state.selectedKeywords.filter(kid => kid !== id)
          : [...state.selectedKeywords, id]
      }))
      persist()
    },
    
    addFollowUp: (item) => {
      const id = `follow-${Date.now()}`
      set((state) => ({
        followUpItems: [
          {
            ...item,
            id,
            createdAt: new Date().toISOString(),
            status: 'pending' as const
          },
          ...state.followUpItems
        ]
      }))
      persist()
      return id
    },
    
    updateFollowUp: (id, updates) => {
      set((state) => ({
        followUpItems: state.followUpItems.map(item =>
          item.id === id ? { ...item, ...updates } : item
        )
      }))
      persist()
    },
    
    updateFollowUpStatus: (id, status) => {
      set((state) => ({
        followUpItems: state.followUpItems.map(item =>
          item.id === id ? { ...item, status } : item
        )
      }))
      persist()
    },

    deleteFollowUp: (id) => {
      set((state) => ({
        followUpItems: state.followUpItems.filter(item => item.id !== id)
      }))
      persist()
    },
    
    getTopicById: (id) => get().topics.find(t => t.id === id),
    
    getFollowUpById: (id) => get().followUpItems.find(f => f.id === id),
    
    getHighRiskTopics: () => get().topics.filter(t => t.riskLevel === 'high'),
    
    getFermentingTopics: () => get().topics.filter(t => t.isFermenting),

    getFilteredTopics: () => {
      const state = get()
      const selectedKws = state.selectedKeywords
      if (selectedKws.length === 0) return []
      
      const keywordNames = state.keywords
        .filter(k => selectedKws.includes(k.id))
        .map(k => k.name)
      
      return state.topics.filter(t =>
        keywordNames.some(name => 
          t.keyword === name || t.title.includes(name)
        )
      )
    },

    getFilteredSentimentStats: () => {
      const state = get()
      const filteredTopics = state.getFilteredTopics()
      
      if (filteredTopics.length === 0) {
        return {
          ...state.sentimentStats,
          totalDanmakuCount: 0,
          negativeRatio: 0,
        }
      }
      
      const totalDanmaku = filteredTopics.reduce((sum, t) => sum + t.danmakuCount, 0)
      const avgNegative = filteredTopics.reduce((sum, t) => sum + t.negativeRatio, 0) / filteredTopics.length
      
      return {
        ...state.sentimentStats,
        totalDanmakuCount: totalDanmaku,
        negativeRatio: Math.round(avgNegative * 10) / 10,
      }
    },

    getFilteredRiskDanmakus: () => {
      const state = get()
      const filteredTopics = state.getFilteredTopics()
      const topicIds = filteredTopics.map(t => t.id)
      
      const danmakus: Danmaku[] = []
      filteredTopics.forEach(topic => {
        const negativeDanmakus = topic.danmakus.filter(d => d.sentiment === 'negative')
        danmakus.push(...negativeDanmakus.slice(0, 2))
      })
      
      if (danmakus.length < 5) {
        const remaining = state.riskDanmakus.filter(d => 
          !danmakus.some(dm => dm.id === d.id)
        )
        danmakus.push(...remaining.slice(0, 5 - danmakus.length))
      }
      
      return danmakus.slice(0, 5)
    },

    getFilteredFermentInfos: () => {
      const state = get()
      const filteredTopics = state.getFilteredTopics()
      const topicIds = filteredTopics.map(t => t.id)
      
      return state.fermentInfos.filter(f => topicIds.includes(f.topicId))
    },

    getTopicForDanmaku: (danmakuId) => {
      const state = get()
      return state.topics.find(t => 
        t.danmakus.some(d => d.id === danmakuId)
      )
    },
  }
})
