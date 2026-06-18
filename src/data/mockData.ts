import type { KeywordConfig, Topic, SentimentStats, FollowUpItem, FermentInfo, Danmaku } from '@/types'

export const mockKeywords: KeywordConfig[] = [
  { id: '1', name: 'XX手机', type: 'brand' },
  { id: '2', name: '张三', type: 'spokesperson' },
  { id: '3', name: 'Pro Max 2024', type: 'product' },
  { id: '4', name: 'YY品牌', type: 'competitor' },
  { id: '5', name: 'ZZ系列', type: 'product' },
  { id: '6', name: '李四', type: 'spokesperson' },
  { id: '7', name: 'WW科技', type: 'competitor' },
]

const generateDanmakus = (topicId: string, count: number, startTime: string): Danmaku[] => {
  const danmakuTemplates = [
    { content: '这价格也太贵了吧，别家便宜好几百', category: 'price' as const, sentiment: 'negative' as const },
    { content: '刚买的就降价了，能不能补差价？', category: 'price' as const, sentiment: 'negative' as const },
    { content: '质量看起来不太行啊，屏幕有划痕', category: 'quality' as const, sentiment: 'negative' as const },
    { content: '电池续航没有宣传的那么久', category: 'quality' as const, sentiment: 'negative' as const },
    { content: '代言人最近绯闻好多，还敢用？', category: 'opinion' as const, sentiment: 'negative' as const },
    { content: '之前不还说不涨价吗，现在又涨了', category: 'opinion' as const, sentiment: 'negative' as const },
    { content: '这广告铺天盖地的，烦死人了', category: 'spam' as const, sentiment: 'negative' as const },
    { content: '垃圾垃圾垃圾垃圾垃圾', category: 'spam' as const, sentiment: 'negative' as const },
    { content: '价格还行吧，能接受', category: 'price' as const, sentiment: 'neutral' as const },
    { content: '我觉得质量挺好的啊', category: 'quality' as const, sentiment: 'positive' as const },
    { content: '支持代言人！太帅了', category: 'opinion' as const, sentiment: 'positive' as const },
    { content: '终于抢到了，开心', category: 'opinion' as const, sentiment: 'positive' as const },
  ]
  
  const userNames = ['小明', '阿华', '飞飞', '大强', '小雪', '阿杰', '小林', '美美', '小刚', '静静']
  const [startHour, startMin, startSec = 0] = startTime.split(':').map(Number)
  const startTotalSeconds = startHour * 3600 + startMin * 60 + startSec
  
  return Array.from({ length: count }, (_, i) => {
    const template = danmakuTemplates[i % danmakuTemplates.length]
    const offsetSeconds = Math.floor(Math.random() * 3600)
    const totalSeconds = startTotalSeconds + offsetSeconds
    const h = Math.floor(totalSeconds / 3600) % 24
    const m = Math.floor((totalSeconds % 3600) / 60)
    const s = totalSeconds % 60
    return {
      id: `${topicId}-danmaku-${i}`,
      content: template.content,
      timestamp: new Date(Date.now() - (3600 - offsetSeconds) * 1000).toISOString(),
      timePoint: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
      sentiment: template.sentiment,
      category: template.category,
      userId: `user-${Math.floor(Math.random() * 1000)}`,
      userName: userNames[i % userNames.length],
    }
  })
}

export const mockTopics: Topic[] = [
  {
    id: 'topic-1',
    title: 'Pro Max 2024价格质疑',
    keyword: 'Pro Max 2024',
    startTime: '20:15:30',
    peakTime: '20:45:12',
    danmakuCount: 328,
    negativeRatio: 68,
    riskLevel: 'high',
    relatedAnchorSpeech: '主播介绍Pro Max 2024售价5999元起',
    relatedProduct: 'Pro Max 2024 256G',
    categoryStats: { price: 156, quality: 42, opinion: 89, spam: 41 },
    danmakus: generateDanmakus('topic-1', 20, '20:15:30'),
    isFermenting: true,
    fermentGrowth: 35,
  },
  {
    id: 'topic-2',
    title: '代言人张三负面新闻关联',
    keyword: '张三',
    startTime: '19:30:15',
    peakTime: '20:10:45',
    danmakuCount: 512,
    negativeRatio: 72,
    riskLevel: 'high',
    relatedAnchorSpeech: '主播介绍代言人张三拍摄的广告片',
    relatedProduct: '品牌形象代言',
    categoryStats: { price: 23, quality: 15, opinion: 378, spam: 96 },
    danmakus: generateDanmakus('topic-2', 20, '19:30:15'),
    isFermenting: true,
    fermentGrowth: 58,
  },
  {
    id: 'topic-3',
    title: '屏幕质量投诉集中',
    keyword: 'XX手机',
    startTime: '21:02:18',
    peakTime: '21:25:33',
    danmakuCount: 189,
    negativeRatio: 54,
    riskLevel: 'medium',
    relatedAnchorSpeech: '主播展示手机屏幕显示效果',
    relatedProduct: 'XX手机 全系列',
    categoryStats: { price: 12, quality: 128, opinion: 31, spam: 18 },
    danmakus: generateDanmakus('topic-3', 15, '21:02:18'),
  },
  {
    id: 'topic-4',
    title: '恶意刷屏水军攻击',
    keyword: 'YY品牌',
    startTime: '21:30:00',
    peakTime: '21:35:22',
    danmakuCount: 892,
    negativeRatio: 95,
    riskLevel: 'medium',
    relatedAnchorSpeech: '主播对比竞品YY品牌',
    relatedProduct: '竞品对比环节',
    categoryStats: { price: 45, quality: 67, opinion: 102, spam: 678 },
    danmakus: generateDanmakus('topic-4', 25, '21:30:00'),
  },
  {
    id: 'topic-5',
    title: '续航能力讨论',
    keyword: 'ZZ系列',
    startTime: '20:55:10',
    peakTime: '21:15:08',
    danmakuCount: 156,
    negativeRatio: 38,
    riskLevel: 'low',
    relatedAnchorSpeech: '主播介绍ZZ系列续航能力',
    relatedProduct: 'ZZ系列 5G',
    categoryStats: { price: 8, quality: 89, opinion: 45, spam: 14 },
    danmakus: generateDanmakus('topic-5', 12, '20:55:10'),
  },
]

export const mockSentimentStats: SentimentStats = {
  totalDanmakuCount: 12580,
  negativeRatio: 23.5,
  positiveRatio: 45.2,
  neutralRatio: 31.3,
  trend: 'up',
  trendValue: 8.3,
}

export const mockRiskDanmakus: Danmaku[] = [
  {
    id: 'risk-1',
    content: '刚用三天就开不了机了，这质量也太差了吧！',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    timePoint: '00:30:00',
    sentiment: 'negative',
    category: 'quality',
    userId: 'user-123',
    userName: '愤怒的用户',
  },
  {
    id: 'risk-2',
    content: '代言人都这样了还不换？抵制XX品牌！',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    timePoint: '01:00:00',
    sentiment: 'negative',
    category: 'opinion',
    userId: 'user-456',
    userName: '路人甲',
  },
  {
    id: 'risk-3',
    content: '比隔壁贵了800块，谁买谁傻子',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    timePoint: '02:00:00',
    sentiment: 'negative',
    category: 'price',
    userId: 'user-789',
    userName: '比价达人',
  },
  {
    id: 'risk-4',
    content: '辣鸡产品，滚出市场！',
    timestamp: new Date(Date.now() - 900000).toISOString(),
    timePoint: '00:15:00',
    sentiment: 'negative',
    category: 'spam',
    userId: 'user-321',
    userName: '水军一号',
  },
  {
    id: 'risk-5',
    content: '虚假宣传！续航根本没有5000mAh',
    timestamp: new Date(Date.now() - 5400000).toISOString(),
    timePoint: '01:30:00',
    sentiment: 'negative',
    category: 'quality',
    userId: 'user-654',
    userName: '实测党',
  },
]

export const mockFollowUpItems: FollowUpItem[] = [
  {
    id: 'follow-1',
    danmakuId: 'danmaku-1',
    topicId: 'topic-1',
    topicTitle: 'Pro Max 2024价格质疑',
    danmakuContent: '这价格也太贵了吧，别家便宜好几百',
    category: 'price',
    riskLevel: 'high',
    responseScript: '感谢您的关注，我们的产品采用最新技术，提供三年质保服务，性价比突出。如有疑问可联系客服获取专属优惠。',
    department: '市场部',
    deadline: '2024-06-20 18:00',
    status: 'processing',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isFermenting: true,
    fermentGrowth: 25,
    relatedAnchorSpeech: '主播介绍Pro Max 2024售价5999元起',
    relatedProduct: 'Pro Max 2024 256G',
    timePoint: '20:18:30',
  },
  {
    id: 'follow-2',
    danmakuId: 'danmaku-2',
    topicId: 'topic-2',
    topicTitle: '代言人张三负面新闻关联',
    danmakuContent: '代言人最近绯闻好多，还敢用？',
    category: 'opinion',
    riskLevel: 'high',
    responseScript: '我们密切关注相关事件，已成立专项小组评估合作关系。感谢您的监督，我们会认真对待每一位消费者的意见。',
    department: '公关部',
    deadline: '2024-06-21 12:00',
    status: 'pending',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    isFermenting: true,
    fermentGrowth: 42,
    relatedAnchorSpeech: '主播介绍代言人张三拍摄的广告片',
    relatedProduct: '品牌形象代言',
    timePoint: '19:45:20',
  },
  {
    id: 'follow-3',
    danmakuId: 'danmaku-3',
    topicId: 'topic-3',
    topicTitle: '屏幕质量投诉集中',
    danmakuContent: '质量看起来不太行啊，屏幕有划痕',
    category: 'quality',
    riskLevel: 'medium',
    responseScript: '非常抱歉给您带来不好的体验，您可以联系售后进行免费检测和更换。我们严格把控产品质量，每台设备出厂前都经过多重检测。',
    department: '客服部',
    deadline: '2024-06-20 20:00',
    status: 'resolved',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    relatedAnchorSpeech: '主播展示手机屏幕显示效果',
    relatedProduct: 'XX手机 全系列',
    timePoint: '21:08:15',
  },
]

export const mockFermentInfos: FermentInfo[] = [
  {
    id: 'ferment-1',
    topicId: 'topic-1',
    topicTitle: 'Pro Max 2024价格质疑',
    yesterdayCount: 328,
    todayCount: 443,
    growthRate: 35,
    riskLevel: 'high',
    isContinuing: true,
  },
  {
    id: 'ferment-2',
    topicId: 'topic-2',
    topicTitle: '代言人张三负面新闻关联',
    yesterdayCount: 512,
    todayCount: 809,
    growthRate: 58,
    riskLevel: 'high',
    isContinuing: true,
  },
  {
    id: 'ferment-3',
    topicId: 'topic-3',
    topicTitle: '屏幕质量投诉集中',
    yesterdayCount: 189,
    todayCount: 156,
    growthRate: -17,
    riskLevel: 'medium',
    isContinuing: false,
  },
]

export const categoryLabels: Record<string, string> = {
  price: '价格质疑',
  quality: '质量投诉',
  opinion: '舆论联想',
  spam: '恶意刷屏',
}

export const categoryColors: Record<string, string> = {
  price: '#8B5CF6',
  quality: '#EF4444',
  opinion: '#F59E0B',
  spam: '#6B7280',
}

export const riskLevelLabels: Record<string, string> = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
}

export const riskLevelColors: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
}

export const departmentOptions = [
  '公关部',
  '市场部',
  '客服部',
  '产品部',
  '法务部',
  '运营部',
]
