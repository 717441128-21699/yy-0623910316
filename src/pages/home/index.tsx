import React, { useState, useCallback, useMemo } from 'react'
import { View, Text, ScrollView, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import StatCard from '@/components/StatCard'
import TopicCard from '@/components/TopicCard'
import DanmakuItem from '@/components/DanmakuItem'
import { useAppStore } from '@/store/useStore'
import type { Danmaku, Topic } from '@/types'
import dayjs from 'dayjs'

const HomePage: React.FC = () => {
  const {
    currentLiveTitle,
    addFollowUp,
    keywords,
    selectedKeywords,
    topics,
  } = useAppStore()

  const filteredTopics = useAppStore(state => state.getFilteredTopics())
  const filteredStats = useAppStore(state => state.getFilteredSentimentStats())
  const filteredRiskDanmakus = useAppStore(state => state.getFilteredRiskDanmakus())

  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = useCallback(() => {
    console.log('[HomePage] 下拉刷新')
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
      Taro.showToast({
        title: '数据已更新',
        icon: 'success',
        duration: 1500
      })
    }, 1500)
  }, [])

  const findTopicForDanmaku = useCallback((danmaku: Danmaku): Topic | undefined => {
    return topics.find(t =>
      t.danmakus.some(d => d.id === danmaku.id)
    )
  }, [topics])

  const handleAddFollow = useCallback((danmaku: Danmaku) => {
    const topic = findTopicForDanmaku(danmaku)
    
    if (!topic) {
      Taro.showToast({
        title: '未找到关联话题',
        icon: 'none'
      })
      return
    }
    
    if (!topic.relatedAnchorSpeech || !topic.relatedProduct) {
      Taro.showToast({
        title: '该弹幕缺少关联信息',
        icon: 'none'
      })
      return
    }
    
    console.log('[HomePage] 添加跟进:', danmaku.content, '话题:', topic.title)
    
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
  }, [findTopicForDanmaku, addFollowUp])

  const activeKeywordsCount = selectedKeywords.length
  const startTime = dayjs().subtract(2, 'hour').format('HH:mm')

  const displayTopics = useMemo(() => filteredTopics, [filteredTopics])
  const displayStats = useMemo(() => filteredStats, [filteredTopics, filteredStats])
  const displayDanmakus = useMemo(() => filteredRiskDanmakus, [filteredTopics, filteredRiskDanmakus])

  return (
    <View className={styles.page}>
      <PullDownRefresh
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      >
        <View className={styles.header}>
          <View className={styles.liveInfo}>
            <Text className={styles.liveTitle}>{currentLiveTitle}</Text>
            <View className={styles.liveMeta}>
              <View className={styles.liveMetaItem}>
                <View className={styles.liveDot} />
                <Text>直播中</Text>
              </View>
              <View className={styles.liveMetaItem}>
                <Text>开始于 {startTime}</Text>
              </View>
              <View className={styles.liveMetaItem}>
                <Text>{activeKeywordsCount}个监测词</Text>
              </View>
            </View>
          </View>
        </View>

        <View className={styles.content}>
          <View className={styles.statsGrid}>
            <StatCard
              title="当前负面占比"
              value={filteredStats.negativeRatio}
              unit="%"
              trend={filteredStats.trend}
              trendValue={filteredStats.trendValue}
              trendLabel=" 较昨日"
              color="#EF4444"
            />
            <StatCard
              title="弹幕总数"
              value={filteredStats.totalDanmakuCount.toLocaleString()}
              color="#1E3A8A"
            />
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>突增话题</Text>
              <Text className={styles.sectionMore}>共{displayTopics.length}个</Text>
            </View>
            <ScrollView
              scrollX
              className={styles.topicsScroll}
              showScrollbar={false}
            >
              <View className={styles.topicsContainer}>
                {displayTopics.length > 0 ? (
                  displayTopics.map(topic => (
                    <View key={topic.id} className={styles.topicCardWrapper}>
                      <TopicCard topic={topic} />
                    </View>
                  ))
                ) : (
                  <View className={styles.emptyState} style={{ width: '100%', padding: '60rpx 0' }}>
                    <Text>暂无相关话题</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>需公关关注弹幕</Text>
              <Text className={styles.sectionMore}>高风险</Text>
            </View>
            <View className={styles.danmakuList}>
              {displayDanmakus.length > 0 ? (
                displayDanmakus.slice(0, 5).map(danmaku => (
                  <DanmakuItem
                    key={danmaku.id}
                    danmaku={danmaku}
                    showAddButton
                    onAddFollow={handleAddFollow}
                  />
                ))
              ) : (
                <View className={styles.emptyState}>
                  <Text>暂无高风险弹幕</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </PullDownRefresh>
    </View>
  )
}

export default HomePage
