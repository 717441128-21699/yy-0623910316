import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import classnames from 'classnames'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import type { FollowUpItem } from '@/types'
import { getRiskLevelLabel, getRiskLevelColor, getCategoryLabel, getCategoryColor, getStatusLabel, getStatusColor, formatTime } from '@/utils'

interface RiskCardProps {
  item: FollowUpItem
  onStatusChange?: (id: string, status: FollowUpItem['status']) => void
  className?: string
}

const RiskCard: React.FC<RiskCardProps> = ({ item, onStatusChange, className }) => {
  const handleClick = () => {
    console.log('[RiskCard] 点击风险项:', item.id, item.topicTitle)
    Taro.navigateTo({
      url: `/pages/risk-detail/index?id=${item.id}`
    })
  }

  const handleStatusClick = (e, status: FollowUpItem['status']) => {
    e.stopPropagation()
    if (onStatusChange) {
      onStatusChange(item.id, status)
    }
  }

  return (
    <View
      className={classnames(styles.card, className)}
      onClick={handleClick}
    >
      <View className={styles.header}>
        <View className={styles.tagsRow}>
          <Tag
            text={getRiskLevelLabel(item.riskLevel)}
            bgColor={getRiskLevelColor(item.riskLevel)}
            size="sm"
          />
          <Tag
            text={getCategoryLabel(item.category)}
            bgColor={getCategoryColor(item.category)}
            size="sm"
          />
          <Tag
            text={getStatusLabel(item.status)}
            bgColor={getStatusColor(item.status)}
            size="sm"
          />
        </View>
        {item.isFermenting && (
          <Tag
            text={`发酵 +${item.fermentGrowth}%`}
            bgColor="#EF4444"
            size="sm"
          />
        )}
      </View>

      <View className={styles.topic}>
        <Text className={styles.topicLabel}>所属话题：</Text>
        <Text className={styles.topicText}>{item.topicTitle}</Text>
      </View>

      {(item.relatedAnchorSpeech || item.relatedProduct || item.timePoint) && (
        <View className={styles.relatedInfo}>
          {item.timePoint && (
            <View className={styles.relatedItem}>
              <Text className={styles.relatedLabel}>发生时间：</Text>
              <Text className={styles.relatedValue}>{item.timePoint}</Text>
            </View>
          )}
          {item.relatedAnchorSpeech && (
            <View className={styles.relatedItem}>
              <Text className={styles.relatedLabel}>关联口播：</Text>
              <Text className={styles.relatedValue}>{item.relatedAnchorSpeech}</Text>
            </View>
          )}
          {item.relatedProduct && (
            <View className={styles.relatedItem}>
              <Text className={styles.relatedLabel}>关联产品：</Text>
              <Text className={styles.relatedValue}>{item.relatedProduct}</Text>
            </View>
          )}
        </View>
      )}

      <View className={styles.content}>
        <Text className={styles.contentText}>"{item.danmakuContent}"</Text>
      </View>

      {item.responseScript && (
        <View className={styles.script}>
          <Text className={styles.scriptLabel}>回应口径：</Text>
          <Text className={styles.scriptText}>{item.responseScript}</Text>
        </View>
      )}

      <View className={styles.footer}>
        <View className={styles.meta}>
          <Text className={styles.metaText}>
            责任部门：{item.department}
          </Text>
          <Text className={styles.metaText}>
            截止：{item.deadline}
          </Text>
        </View>
        <View className={styles.actions}>
          {item.status === 'pending' && (
            <Button
              className={classnames(styles.actionBtn, styles.primaryBtn)}
              onClick={(e) => handleStatusClick(e, 'processing')}
            >
              开始处理
            </Button>
          )}
          {item.status === 'processing' && (
            <Button
              className={classnames(styles.actionBtn, styles.successBtn)}
              onClick={(e) => handleStatusClick(e, 'resolved')}
            >
              标记解决
            </Button>
          )}
        </View>
      </View>

      <View className={styles.time}>
        <Text className={styles.timeText}>创建时间：{formatTime(item.createdAt)}</Text>
      </View>
    </View>
  )
}

export default RiskCard
