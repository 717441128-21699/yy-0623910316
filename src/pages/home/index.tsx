import React, { useState, useCallback } from 'react'
import { View, Text, ScrollView, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import StatCard from '@/components/StatCard'
import TopicCard from '@/components/TopicCard'
import DanmakuItem from '@/components/DanmakuItem'
import { useAppStore } from '@/store/useStore'
import type { Danmaku } from '@/types'
import dayjs from 'dayjs'

const HomePage: React.FC = () => {
  const {
    sentimentStats,
    topics,
    riskDanmakus,
    currentLiveTitle,
    addFollowUp,
    keywords,
    selectedKeywords
  } = useAppStore()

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

  const handleAddFollow = useCallback((danmaku: Danmaku) => {
    const topic = topics.find(t =>
      t.danmakus.some(d => d.id === danmaku.id)
    )
    addFollowUp({
      danmakuId: danmaku.id,
      topicId: topic?.id || 'unknown',
      topicTitle: topic?.title || '未分类',
      danmakuContent: danmaku.content,
      category: danmaku.category,
      riskLevel: danmaku.sentiment === 'negative' ? 'high' : 'medium',
      responseScript: '',
      department: '',
      deadline: dayjs().add(1, 'day').format('YYYY-MM-DD 18:00'),
    })
  }, [topics, addFollowUp])

  const activeKeywordsCount = selectedKeywords.length
  const startTime = dayjs().subtract(2, 'hour').format('HH:mm')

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
              value={sentimentStats.negativeRatio}
              unit="%"
              trend={sentimentStats.trend}
              trendValue={sentimentStats.trendValue}
              trendLabel=" 较昨日"
              color="#EF4444"
            />
            <StatCard
              title="弹幕总数"
              value={sentimentStats.totalDanmakuCount.toLocaleString()}
              color="#1E3A8A"
            />
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>突增话题</Text>
              <Text className={styles.sectionMore}>共{topics.length}个</Text>
            </View>
            <ScrollView
              scrollX
              className={styles.topicsScroll}
              showScrollbar={false}
            >
              <View className={styles.topicsContainer}>
                {topics.map(topic => (
                  <View key={topic.id} className={styles.topicCardWrapper}>
                    <TopicCard topic={topic} />
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>需公关关注弹幕</Text>
              <Text className={styles.sectionMore}>高风险</Text>
            </View>
            <View className={styles.danmakuList}>
              {riskDanmakus.length > 0 ? (
                riskDanmakus.slice(0, 5).map(danmaku => (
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
