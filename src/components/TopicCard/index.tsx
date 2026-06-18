import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import type { Topic } from '@/types'
import { getRiskLevelLabel, getRiskLevelColor, getCategoryLabel, getCategoryColor } from '@/utils'

interface TopicCardProps {
  topic: Topic
  className?: string
}

const TopicCard: React.FC<TopicCardProps> = ({ topic, className }) => {
  const handleClick = () => {
    console.log('[TopicCard] 点击话题:', topic.id, topic.title)
    Taro.navigateTo({
      url: `/pages/topic-detail/index?id=${topic.id}`
    })
  }

  const categoryEntries = Object.entries(topic.categoryStats)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)

  return (
    <View
      className={classnames(styles.card, className)}
      onClick={handleClick}
    >
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>{topic.title}</Text>
          {topic.isFermenting && (
            <Tag
              text={`发酵中 +${topic.fermentGrowth}%`}
              bgColor="#EF4444"
              size="sm"
            />
          )}
        </View>
        <Tag
          text={getRiskLevelLabel(topic.riskLevel)}
          bgColor={getRiskLevelColor(topic.riskLevel)}
          size="sm"
        />
      </View>

      <View className={styles.statsRow}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{topic.danmakuCount}</Text>
          <Text className={styles.statLabel}>弹幕数</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue} style={{ color: '#EF4444' }}>{topic.negativeRatio}%</Text>
          <Text className={styles.statLabel}>负面占比</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{topic.startTime}</Text>
          <Text className={styles.statLabel}>开始时间</Text>
        </View>
      </View>

      <View className={styles.categoryRow}>
        {categoryEntries.map(([category, count]) => (
          <View key={category} className={styles.categoryItem}>
            <View
              className={styles.categoryDot}
              style={{ backgroundColor: getCategoryColor(category as any) }}
            />
            <Text className={styles.categoryText}>
              {getCategoryLabel(category as any)} {count}条
            </Text>
          </View>
        ))}
      </View>

      <View className={styles.relatedInfo}>
        <Text className={styles.relatedLabel}>关联口播：</Text>
        <Text className={styles.relatedText}>{topic.relatedAnchorSpeech}</Text>
      </View>
    </View>
  )
}

export default TopicCard
