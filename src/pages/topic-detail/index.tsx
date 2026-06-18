import React, { useState, useMemo, useCallback } from 'react'
import { View, Text, ScrollView, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import DanmakuItem from '@/components/DanmakuItem'
import { useAppStore } from '@/store/useStore'
import { getCategoryLabel, getCategoryColor, getRiskLevelLabel, getRiskLevelColor } from '@/utils'
import type { CategoryType, Danmaku, Topic } from '@/types'
import dayjs from 'dayjs'

interface TimeSegment {
  time: string
  startMinutes: number
  endMinutes: number
  count: number
  negativeCount: number
}

const generateTimeSegments = (topic: Topic): TimeSegment[] => {
  const startTime = topic.startTime
  const [startHour, startMin] = startTime.split(':').map(Number)
  const startTotalMinutes = startHour * 60 + startMin
  
  const segments: TimeSegment[] = []
  const totalSegments = 12
  
  const peakMinute = topic.peakTime
    ? (parseInt(topic.peakTime.split(':')[0]) * 60 + parseInt(topic.peakTime.split(':')[1])) - startTotalMinutes
    : 25
  
  for (let i = 0; i < totalSegments; i++) {
    const segStart = i * 5
    const segEnd = (i + 1) * 5
    const midMinute = segStart + 2.5
    
    const distanceFromPeak = Math.abs(midMinute - peakMinute)
    const peakFactor = Math.max(0, 1 - distanceFromPeak / 40)
    const baseCount = Math.floor(topic.danmakuCount / totalSegments * (0.3 + peakFactor * 1.5))
    const randomFactor = 0.7 + Math.random() * 0.6
    const count = Math.floor(baseCount * randomFactor)
    
    const negativeRatio = topic.negativeRatio / 100
    const negativeCount = Math.floor(count * (negativeRatio + (Math.random() - 0.5) * 0.2))
    
    const hour = Math.floor((startTotalMinutes + segStart) / 60)
    const min = (startTotalMinutes + segStart) % 60
    
    segments.push({
      time: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      startMinutes: startTotalMinutes + segStart,
      endMinutes: startTotalMinutes + segEnd,
      count: Math.max(5, count),
      negativeCount: Math.max(2, negativeCount),
    })
  }
  
  return segments
}

const TopicDetailPage: React.FC = () => {
  const router = useRouter()
  const topicId = router.params.id as string

  const { getTopicById, addFollowUp } = useAppStore()
  const topic = getTopicById(topicId)

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeCategory, setActiveCategory] = useState<CategoryType | 'all'>('all')
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null)

  const timeSegments = useMemo(() => {
    if (!topic) return []
    return generateTimeSegments(topic)
  }, [topic])

  const maxCount = useMemo(() => {
    return Math.max(...timeSegments.map(s => s.count), 1)
  }, [timeSegments])

  const handleRefresh = useCallback(() => {
    console.log('[TopicDetail] 下拉刷新')
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 1000)
  }, [])

  const handleAddFollow = useCallback((danmaku: Danmaku) => {
    if (!topic) return
    console.log('[TopicDetail] 添加到跟进清单:', danmaku.id)
    addFollowUp({
      danmakuId: danmaku.id,
      topicId: topic.id,
      topicTitle: topic.title,
      danmakuContent: danmaku.content,
      category: danmaku.category,
      riskLevel: danmaku.sentiment === 'negative' ? 'high' : 'medium',
      responseScript: '',
      department: '',
      deadline: dayjs().add(1, 'day').format('YYYY-MM-DD 18:00'),
      relatedAnchorSpeech: topic.relatedAnchorSpeech,
      relatedProduct: topic.relatedProduct,
      timePoint: danmaku.timePoint,
      isFermenting: topic.isFermenting,
      fermentGrowth: topic.fermentGrowth,
    })
  }, [topic, addFollowUp])

  const handleSegmentClick = useCallback((index: number) => {
    console.log('[TopicDetail] 点击时间段:', index, timeSegments[index]?.time)
    if (selectedSegment === index) {
      setSelectedSegment(null)
    } else {
      setSelectedSegment(index)
    }
  }, [selectedSegment, timeSegments])

  const filteredDanmakus = useMemo(() => {
    if (!topic) return []
    let danmakus = topic.danmakus
    
    if (activeCategory !== 'all') {
      danmakus = danmakus.filter(d => d.category === activeCategory)
    }
    
    if (selectedSegment !== null && timeSegments[selectedSegment]) {
      const segment = timeSegments[selectedSegment]
      danmakus = danmakus.filter(d => {
        const parts = d.timePoint.split(':')
        const h = parseInt(parts[0], 10)
        const m = parseInt(parts[1], 10)
        const totalMinutes = h * 60 + m
        return totalMinutes >= segment.startMinutes && totalMinutes < segment.endMinutes
      })
    }
    
    return danmakus
  }, [topic, activeCategory, selectedSegment, timeSegments])

  const categoryStats = useMemo(() => {
    if (!topic) return []
    const total = topic.danmakuCount
    return Object.entries(topic.categoryStats)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => ({
        category: category as CategoryType,
        count,
        percentage: Math.round((count / total) * 100)
      }))
  }, [topic])

  const tabs = useMemo(() => {
    const base = [{ key: 'all' as const, label: '全部' }]
    if (!topic) return base
    return [
      ...base,
      ...Object.entries(topic.categoryStats)
        .filter(([, count]) => count > 0)
        .map(([key]) => ({
          key: key as CategoryType,
          label: getCategoryLabel(key as CategoryType)
        }))
    ]
  }, [topic])

  if (!topic) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text>话题不存在</Text>
        </View>
      </View>
    )
  }

  const selectedSegmentInfo = selectedSegment !== null ? timeSegments[selectedSegment] : null

  return (
    <View className={styles.page}>
      <PullDownRefresh
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      >
        <View className={styles.content}>
          {/* 头部信息 */}
          <View className={styles.header}>
            <Text className={styles.headerTitle}>{topic.title}</Text>
            <View className={styles.headerTags}>
              <Tag
                text={getRiskLevelLabel(topic.riskLevel)}
                bgColor="rgba(255,255,255,0.2)"
                color="#FFFFFF"
                size="md"
              />
              {topic.isFermenting && (
                <Tag
                  text={`发酵中 +${topic.fermentGrowth}%`}
                  bgColor="rgba(239,68,68,0.8)"
                  color="#FFFFFF"
                  size="md"
                />
              )}
              <Tag
                text={`关键词: ${topic.keyword}`}
                bgColor="rgba(255,255,255,0.15)"
                color="#FFFFFF"
                size="md"
              />
            </View>
            <View className={styles.headerStats}>
              <View className={styles.headerStat}>
                <Text className={styles.headerStatValue}>{topic.danmakuCount}</Text>
                <Text className={styles.headerStatLabel}>弹幕总数</Text>
              </View>
              <View className={styles.headerStat}>
                <Text className={styles.headerStatValue} style={{ color: '#FECACA' }}>{topic.negativeRatio}%</Text>
                <Text className={styles.headerStatLabel}>负面占比</Text>
              </View>
              <View className={styles.headerStat}>
                <Text className={styles.headerStatValue}>{topic.startTime}</Text>
                <Text className={styles.headerStatLabel}>开始时间</Text>
              </View>
            </View>
          </View>

          {/* 时间段热度图 */}
          <View className={styles.heatmapSection}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>时间段热度分布</Text>
              <Text className={styles.sectionSubtitle}>
                {selectedSegmentInfo
                  ? `已选：${selectedSegmentInfo.time}（${selectedSegmentInfo.count}条，负面${Math.round(selectedSegmentInfo.negativeCount / selectedSegmentInfo.count * 100)}%）`
                  : '点击时间段筛选弹幕'}
              </Text>
            </View>
            <ScrollView scrollX className={styles.heatmapScroll}>
              <View className={styles.heatmapChart}>
                {timeSegments.map((segment, index) => {
                  const height = (segment.count / maxCount) * 100
                  const isSelected = selectedSegment === index
                  return (
                    <View
                      key={index}
                      className={styles.heatmapBarWrapper}
                      onClick={() => handleSegmentClick(index)}
                    >
                      <View className={styles.heatmapBarContainer}>
                        <View
                          className={classnames(styles.heatmapBar, isSelected && styles.selected)}
                          style={{ height: `${height}%` }}
                        >
                          <View
                            className={styles.heatmapBarNegative}
                            style={{ height: `${(segment.negativeCount / segment.count) * 100}%` }}
                          />
                        </View>
                      </View>
                      <Text className={styles.heatmapLabel}>{segment.time.split(':')[1]}</Text>
                    </View>
                  )
                })}
              </View>
            </ScrollView>
            <View className={styles.heatmapLegend}>
              <View className={styles.heatmapLegendItem}>
                <View className={styles.heatmapLegendDot} style={{ backgroundColor: '#FEE2E2' }} />
                <Text className={styles.heatmapLegendText}>负面</Text>
              </View>
              <View className={styles.heatmapLegendItem}>
                <View className={styles.heatmapLegendDot} style={{ backgroundColor: '#BFDBFE' }} />
                <Text className={styles.heatmapLegendText}>中性/正面</Text>
              </View>
              {selectedSegment !== null && (
                <Text
                  className={styles.heatmapClear}
                  onClick={() => setSelectedSegment(null)}
                >
                  清除筛选
                </Text>
              )}
            </View>
          </View>

          {/* 时间线 */}
          <View className={styles.timelineSection}>
            <Text className={styles.sectionTitle}>关键时间点</Text>
            <View className={styles.timeline}>
              <View className={styles.timelineItem}>
                <View className={styles.timelineDot} />
                <Text className={styles.timelineTime}>{topic.startTime}</Text>
                <Text className={styles.timelineContent}>话题开始出现，首次监测到相关弹幕</Text>
              </View>
              <View className={styles.timelineItem}>
                <View className={classnames(styles.timelineDot, styles.peak)} />
                <Text className={styles.timelineTime}>{topic.peakTime} (峰值)</Text>
                <Text className={styles.timelineContent}>弹幕数量达到峰值，负面情绪集中爆发</Text>
              </View>
              <View className={styles.timelineItem}>
                <View className={styles.timelineDot} />
                <Text className={styles.timelineTime}>当前</Text>
                <Text className={styles.timelineContent}>
                  {topic.isFermenting
                    ? `话题仍在发酵，较昨日增长 ${topic.fermentGrowth}%`
                    : '话题趋势趋于平稳'}
                </Text>
              </View>
            </View>
          </View>

          {/* 关联信息 */}
          <View className={styles.relatedSection}>
            <Text className={styles.sectionTitle}>关联信息</Text>
            <View className={styles.relatedItem}>
              <Text className={styles.relatedLabel}>关联口播</Text>
              <Text className={styles.relatedText}>{topic.relatedAnchorSpeech}</Text>
            </View>
            <View className={styles.relatedItem}>
              <Text className={styles.relatedLabel}>关联产品</Text>
              <Text className={styles.relatedText}>{topic.relatedProduct}</Text>
            </View>
          </View>

          {/* 分类统计 */}
          <View className={styles.categorySection}>
            <Text className={styles.sectionTitle}>分类统计</Text>
            <View className={styles.categoryBars}>
              {categoryStats.map(stat => (
                <View key={stat.category} className={styles.categoryBarItem}>
                  <View className={styles.categoryBarHeader}>
                    <View className={styles.categoryBarLabel}>
                      <View
                        className={styles.categoryBarDot}
                        style={{ backgroundColor: getCategoryColor(stat.category) }}
                      />
                      <Text className={styles.categoryBarName}>{getCategoryLabel(stat.category)}</Text>
                    </View>
                    <Text className={styles.categoryBarCount}>{stat.count}条 ({stat.percentage}%)</Text>
                  </View>
                  <View className={styles.categoryBarBg}>
                    <View
                      className={styles.categoryBarFill}
                      style={{
                        width: `${stat.percentage}%`,
                        backgroundColor: getCategoryColor(stat.category)
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 弹幕列表 */}
          <View className={styles.danmakuSection}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>弹幕详情</Text>
              {selectedSegmentInfo && (
                <Tag
                  text={`${selectedSegmentInfo.time} 时段`}
                  bgColor="#3B82F6"
                  size="sm"
                />
              )}
            </View>
            <View className={styles.danmakuTabs}>
              {tabs.map(tab => (
                <View
                  key={tab.key}
                  className={classnames(
                    styles.danmakuTab,
                    activeCategory === tab.key && styles.active
                  )}
                  onClick={() => setActiveCategory(tab.key)}
                >
                  <Text>{tab.label}</Text>
                </View>
              ))}
            </View>

            {filteredDanmakus.length > 0 ? (
              filteredDanmakus.map(danmaku => (
                <DanmakuItem
                  key={danmaku.id}
                  danmaku={danmaku}
                  showAddButton
                  onAddFollow={handleAddFollow}
                />
              ))
            ) : (
              <View className={styles.emptyState}>
                <Text>
                  {selectedSegmentInfo ? '该时段暂无此分类弹幕' : '暂无该分类弹幕'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </PullDownRefresh>
    </View>
  )
}

export default TopicDetailPage
