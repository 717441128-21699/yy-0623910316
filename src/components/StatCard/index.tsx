import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import { getTrendIcon, getTrendColor } from '@/utils'

interface StatCardProps {
  title: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
  trendLabel?: string
  color?: string
  className?: string
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  unit,
  trend,
  trendValue,
  trendLabel,
  color = '#1E3A8A',
  className
}) => {
  return (
    <View className={classnames(styles.card, className)}>
      <View className={styles.header}>
        <Text className={styles.title}>{title}</Text>
        {trend && trendValue !== undefined && (
          <Tag
            text={`${getTrendIcon(trend)} ${trendValue}%${trendLabel || ''}`}
            bgColor={getTrendColor(trend)}
          />
        )}
      </View>
      <View className={styles.content}>
        <Text className={styles.value} style={{ color }}>{value}</Text>
        {unit && <Text className={styles.unit}>{unit}</Text>}
      </View>
      <View className={styles.progressBg}>
        <View
          className={styles.progressFill}
          style={{
            width: `${typeof value === 'number' ? Math.min(value, 100) : 0}%`,
            backgroundColor: color
          }}
        />
      </View>
    </View>
  )
}

export default StatCard
