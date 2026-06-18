import React, { useState, useCallback, useMemo } from 'react'
import { View, Text, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import RiskCard from '@/components/RiskCard'
import { useAppStore } from '@/store/useStore'
import type { FollowUpItem } from '@/types'

type TabType = 'all' | 'pending' | 'processing' | 'resolved'

const FollowPage: React.FC = () => {
  const { followUpItems, updateFollowUpStatus, fermentInfos } = useAppStore()
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = useCallback(() => {
    console.log('[FollowPage] 下拉刷新')
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 1000)
  }, [])

  const handleTabChange = useCallback((tab: TabType) => {
    console.log('[FollowPage] 切换标签:', tab)
    setActiveTab(tab)
  }, [])

  const handleStatusChange = useCallback((id: string, status: FollowUpItem['status']) => {
    console.log('[FollowPage] 更新状态:', id, status)
    updateFollowUpStatus(id, status)
    Taro.showToast({
      title: status === 'processing' ? '已开始处理' : '已标记解决',
      icon: 'success',
      duration: 1500
    })
  }, [updateFollowUpStatus])

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return followUpItems
    return followUpItems.filter(item => item.status === activeTab)
  }, [followUpItems, activeTab])

  const counts = useMemo(() => ({
    all: followUpItems.length,
    pending: followUpItems.filter(i => i.status === 'pending').length,
    processing: followUpItems.filter(i => i.status === 'processing').length,
    resolved: followUpItems.filter(i => i.status === 'resolved').length,
  }), [followUpItems])

  const fermentingCount = fermentInfos.filter(f => f.isContinuing).length

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待处理' },
    { key: 'processing', label: '处理中' },
    { key: 'resolved', label: '已解决' },
  ]

  return (
    <View className={styles.page}>
      {fermentingCount > 0 && (
        <View className={styles.fermentingBadge}>
          {fermentingCount}个风险正在发酵
        </View>
      )}

      <PullDownRefresh
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      >
        <View className={styles.tabs}>
          {tabs.map(tab => (
            <View
              key={tab.key}
              className={classnames(styles.tab, activeTab === tab.key && styles.active)}
              onClick={() => handleTabChange(tab.key)}
            >
              <Text>{tab.label}</Text>
              <Text className={styles.tabCount}>({counts[tab.key]})</Text>
            </View>
          ))}
        </View>

        <View className={styles.content}>
          <View className={styles.summary}>
            <Text className={styles.summaryTitle}>今日风险处理进度</Text>
            <View className={styles.summaryStats}>
              <View className={styles.summaryStat}>
                <Text className={styles.summaryValue}>{counts.pending}</Text>
                <Text className={styles.summaryLabel}>待处理</Text>
              </View>
              <View className={styles.summaryStat}>
                <Text className={styles.summaryValue}>{counts.processing}</Text>
                <Text className={styles.summaryLabel}>处理中</Text>
              </View>
              <View className={styles.summaryStat}>
                <Text className={styles.summaryValue}>{counts.resolved}</Text>
                <Text className={styles.summaryLabel}>已解决</Text>
              </View>
            </View>
          </View>

          <View className={styles.list}>
            {filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <RiskCard
                  key={item.id}
                  item={item}
                  onStatusChange={handleStatusChange}
                />
              ))
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📋</Text>
                <Text className={styles.emptyText}>
                  {activeTab === 'all' ? '暂无跟进项' : `暂无${tabs.find(t => t.key === activeTab)?.label}项`}
                </Text>
              </View>
            )}
          </View>
        </View>
      </PullDownRefresh>
    </View>
  )
}

export default FollowPage
