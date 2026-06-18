import React, { useState } from 'react'
import { View, Text, Button } from '@tarojs/components'
import classnames from 'classnames'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import type { Danmaku } from '@/types'
import { getCategoryLabel, getCategoryColor, formatRelativeTime } from '@/utils'

interface DanmakuItemProps {
  danmaku: Danmaku
  showAddButton?: boolean
  onAddFollow?: (danmaku: Danmaku) => void
  className?: string
}

const DanmakuItem: React.FC<DanmakuItemProps> = ({
  danmaku,
  showAddButton = false,
  onAddFollow,
  className
}) => {
  const [isAdding, setIsAdding] = useState(false)

  const handleAddFollow = (e) => {
    e.stopPropagation()
    console.log('[DanmakuItem] 添加到跟进清单:', danmaku.id, danmaku.content)
    setIsAdding(true)
    if (onAddFollow) {
      onAddFollow(danmaku)
    }
    Taro.showToast({
      title: '已添加到跟进清单',
      icon: 'success',
      duration: 1500
    })
    setTimeout(() => setIsAdding(false), 1500)
  }

  const sentimentColor = {
    positive: '#10B981',
    negative: '#EF4444',
    neutral: '#6B7280'
  }

  return (
    <View className={classnames(styles.item, className)}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View
            className={styles.avatar}
            style={{ backgroundColor: danmaku.sentiment === 'negative' ? '#FEE2E2' : '#E0F2FE' }}
          >
            <Text
              className={styles.avatarText}
              style={{ color: danmaku.sentiment === 'negative' ? '#EF4444' : '#0284C7' }}
            >
              {danmaku.userName.charAt(0)}
            </Text>
          </View>
          <View className={styles.userMeta}>
            <Text className={styles.userName}>{danmaku.userName}</Text>
            <Text className={styles.time}>{danmaku.timePoint}</Text>
          </View>
        </View>
        <View className={styles.tags}>
          <Tag
            text={getCategoryLabel(danmaku.category)}
            bgColor={getCategoryColor(danmaku.category)}
            size="sm"
          />
          <Tag
            text={danmaku.sentiment === 'positive' ? '正面' : danmaku.sentiment === 'negative' ? '负面' : '中性'}
            bgColor={sentimentColor[danmaku.sentiment]}
            size="sm"
          />
        </View>
      </View>

      <View className={styles.content}>
        <Text className={styles.contentText}>{danmaku.content}</Text>
      </View>

      {showAddButton && (
        <View className={styles.footer}>
          <Button
            className={classnames(styles.addBtn, isAdding && styles.added)}
            onClick={handleAddFollow}
            disabled={isAdding}
          >
            {isAdding ? '✓ 已添加' : '+ 加入跟进清单'}
          </Button>
        </View>
      )}
    </View>
  )
}

export default DanmakuItem
