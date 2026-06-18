import React, { useState, useMemo, useCallback } from 'react'
import { View, Text, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import DanmakuItem from '@/components/DanmakuItem'
import { useAppStore } from '@/store/useStore'
import { getCategoryLabel, getCategoryColor, getRiskLevelLabel, getRiskLevelColor } from '@/utils'
import type { CategoryType, Danmaku } from '@/types'
import dayjs from 'dayjs'

const TopicDetailPage: React.FC = () => {
  const router = useRouter()
  const topicId = router.params.id as string

  const { getTopicById, addFollowUp } = useAppStore()
  const topic = getTopicById(topicId)

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeCategory, setActiveCategory] = useState<CategoryType | 'all'>('all')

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
    })
  }, [topic, addFollowUp])

  const filteredDanmakus = useMemo(() => {
    if (!topic) return []
    if (activeCategory === 'all') return topic.danmakus
    return topic.danmakus.filter(d => d.category === activeCategory)
  }, [topic, activeCategory])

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

          {/* 时间线 */}
          <View className={styles.timelineSection}>
            <Text className={styles.sectionTitle}>时间线</Text>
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
            <Text className={styles.sectionTitle}>弹幕详情</Text>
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
                <Text>暂无该分类弹幕</Text>
              </View>
            )}
          </View>
        </View>
      </PullDownRefresh>
    </View>
  )
}

export default TopicDetailPage
