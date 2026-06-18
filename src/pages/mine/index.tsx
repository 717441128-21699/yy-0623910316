import React, { useState, useCallback, useMemo } from 'react'
import { View, Text, Button, Input, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import { useAppStore } from '@/store/useStore'
import { getKeywordTypeLabel, getKeywordTypeColor, getRiskLevelColor, getRiskLevelLabel } from '@/utils'
import { departmentOptions } from '@/data/mockData'
import type { KeywordConfig, FermentInfo } from '@/types'

const MinePage: React.FC = () => {
  const {
    keywords,
    selectedKeywords,
    fermentInfos,
    followUpItems,
    toggleKeyword,
    removeKeyword,
    addKeyword,
    getFilteredFermentInfos
  } = useAppStore()

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [newKeyword, setNewKeyword] = useState('')
  const [newKeywordType, setNewKeywordType] = useState<KeywordConfig['type']>('brand')
  const [showAddInput, setShowAddInput] = useState(false)

  const handleRefresh = useCallback(() => {
    console.log('[MinePage] 下拉刷新')
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 1000)
  }, [])

  const handleAddKeyword = useCallback(() => {
    if (!newKeyword.trim()) {
      Taro.showToast({
        title: '请输入关键词',
        icon: 'none'
      })
      return
    }
    
    console.log('[MinePage] 添加关键词:', newKeyword, newKeywordType)
    addKeyword({
      name: newKeyword.trim(),
      type: newKeywordType
    })
    setNewKeyword('')
    setShowAddInput(false)
    Taro.showToast({
      title: '添加成功',
      icon: 'success'
    })
  }, [newKeyword, newKeywordType, addKeyword])

  const handleRemoveKeyword = useCallback((e, id: string) => {
    e.stopPropagation()
    console.log('[MinePage] 删除关键词:', id)
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这个关键词吗？',
      success: (res) => {
        if (res.confirm) {
          removeKeyword(id)
          Taro.showToast({
            title: '已删除',
            icon: 'success'
          })
        }
      }
    })
  }, [removeKeyword])

  const handleToggleKeyword = useCallback((id: string) => {
    console.log('[MinePage] 切换关键词:', id)
    toggleKeyword(id)
  }, [toggleKeyword])

  const handleTypeSelect = useCallback(() => {
    Taro.showActionSheet({
      itemList: ['品牌词', '代言人', '产品型号', '竞品词'],
      success: (res) => {
        const types: KeywordConfig['type'][] = ['brand', 'spokesperson', 'product', 'competitor']
        setNewKeywordType(types[res.tapIndex])
      }
    })
  }, [])

  const handleSettingClick = useCallback((setting: string) => {
    console.log('[MinePage] 点击设置:', setting)
    Taro.showToast({
      title: `${setting}功能开发中`,
      icon: 'none'
    })
  }, [])

  const groupedKeywords = keywords.reduce((acc, kw) => {
    if (!acc[kw.type]) acc[kw.type] = []
    acc[kw.type].push(kw)
    return acc
  }, {} as Record<KeywordConfig['type'], KeywordConfig[]>)

  const keywordTypes: { type: KeywordConfig['type']; label: string }[] = [
    { type: 'brand', label: '品牌词' },
    { type: 'spokesperson', label: '代言人' },
    { type: 'product', label: '产品型号' },
    { type: 'competitor', label: '竞品词' },
  ]

  const settings = [
    { icon: '🔔', title: '风险预警设置', desc: '自定义预警阈值和通知方式', color: '#FEF3C7' },
    { icon: '📊', title: '数据导出', desc: '导出舆情分析报告', color: '#DBEAFE' },
    { icon: '👥', title: '团队管理', desc: '管理团队成员权限', color: '#D1FAE5' },
    { icon: '⚙️', title: '系统设置', desc: '通用设置与帮助中心', color: '#F3E8FF' },
  ]

  const getFollowUpCountForTopic = useCallback((topicId: string) => {
    return followUpItems.filter(f => f.topicId === topicId).length
  }, [followUpItems])

  const getFirstFollowUpForTopic = useCallback((topicId: string) => {
    return followUpItems.find(f => f.topicId === topicId)
  }, [followUpItems])

  const handleFermentClick = useCallback((info: FermentInfo) => {
    console.log('[MinePage] 点击发酵追踪:', info.topicId, info.topicTitle)
    const firstFollowUp = getFirstFollowUpForTopic(info.topicId)
    if (firstFollowUp) {
      // 如果有跟进项，跳转到跟进详情
      Taro.navigateTo({
        url: `/pages/risk-detail/index?id=${firstFollowUp.id}`
      })
    } else {
      // 如果没有跟进项，跳转到话题详情
      Taro.navigateTo({
        url: `/pages/topic-detail/index?id=${info.topicId}`
      })
    }
  }, [getFirstFollowUpForTopic])

  const filteredFermentInfos = getFilteredFermentInfos()
  const displayFermentInfos = filteredFermentInfos.length > 0 ? filteredFermentInfos : fermentInfos

  const continuingFerments = displayFermentInfos.filter(f => f.isContinuing)
  const subsidingFerments = displayFermentInfos.filter(f => !f.isContinuing)

  return (
    <View className={styles.page}>
      <PullDownRefresh
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      >
        <View className={styles.content}>
          {/* 昨日发酵追踪 */}
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <View>
                <Text className={styles.sectionTitle}>昨日风险发酵追踪</Text>
                <Text className={styles.sectionDesc}>
                  {continuingFerments.length}个风险仍在发酵，{subsidingFerments.length}个已缓和
                </Text>
              </View>
            </View>

            {displayFermentInfos.length > 0 ? (
              displayFermentInfos.map(info => {
                const followUpCount = getFollowUpCountForTopic(info.topicId)
                return (
                  <View
                    key={info.id}
                    className={classnames(
                      styles.fermentCard,
                      !info.isContinuing && info.growthRate < 0 && styles.success,
                      !info.isContinuing && info.growthRate >= 0 && styles.warning
                    )}
                    onClick={() => handleFermentClick(info)}
                  >
                    <View className={styles.fermentHeader}>
                      <Text className={styles.fermentTitle}>{info.topicTitle}</Text>
                      <Text
                        className={classnames(
                          styles.fermentGrowth,
                          info.growthRate < 0 && styles.down
                        )}
                      >
                        {info.growthRate > 0 ? '↑' : '↓'} {Math.abs(info.growthRate)}%
                      </Text>
                    </View>
                    <View className={styles.fermentStats}>
                      <View className={styles.fermentStat}>
                        <Text className={styles.fermentStatLabel}>昨日弹幕</Text>
                        <Text className={styles.fermentStatValue}>{info.yesterdayCount}</Text>
                      </View>
                      <View className={styles.fermentStat}>
                        <Text className={styles.fermentStatLabel}>今日弹幕</Text>
                        <Text className={styles.fermentStatValue}>{info.todayCount}</Text>
                      </View>
                      <View className={styles.fermentStat}>
                        <Text className={styles.fermentStatLabel}>跟进项</Text>
                        <Text className={styles.fermentStatValue}>{followUpCount}</Text>
                      </View>
                    </View>
                    <View className={styles.fermentFooter}>
                      <View className={classnames(
                        styles.fermentStatus,
                        info.isContinuing ? styles.continuing : styles.subsiding
                      )}>
                        <View className={styles.statusDot} />
                        <Text>{info.isContinuing ? '仍在发酵，需要关注' : '趋势缓和，持续观察'}</Text>
                      </View>
                      <Tag
                        text={getRiskLevelLabel(info.riskLevel)}
                        bgColor={getRiskLevelColor(info.riskLevel)}
                        size="sm"
                      />
                    </View>
                    {followUpCount > 0 && (
                      <View className={styles.fermentFollowTip}>
                        <Text className={styles.fermentFollowTipText}>
                          查看 {followUpCount} 个跟进项 →
                        </Text>
                      </View>
                    )}
                  </View>
                )
              })
            ) : (
              <View className={styles.emptyState}>
                <Text>昨日暂无发酵风险</Text>
              </View>
            )}
          </View>

          {/* 关键词配置 */}
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <View>
                <Text className={styles.sectionTitle}>监测关键词配置</Text>
                <Text className={styles.sectionDesc}>
                  已选择 {selectedKeywords.length}/{keywords.length} 个关键词
                </Text>
              </View>
              <Button
                className={styles.addKeywordBtn}
                onClick={() => setShowAddInput(!showAddInput)}
              >
                + 添加
              </Button>
            </View>

            {showAddInput && (
              <View className={styles.keywordSection} style={{ marginBottom: 24 }}>
                <View style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                  <Input
                    className=""
                    style={{
                      flex: 1,
                      height: 72,
                      padding: '0 24rpx',
                      border: '2rpx solid #E2E8F0',
                      borderRadius: 12,
                      fontSize: 28
                    }}
                    placeholder="请输入关键词"
                    value={newKeyword}
                    onInput={(e) => setNewKeyword(e.detail.value)}
                  />
                  <Button
                    className={styles.addKeywordBtn}
                    onClick={handleTypeSelect}
                    style={{ minWidth: 160 }}
                  >
                    {getKeywordTypeLabel(newKeywordType)}
                  </Button>
                  <Button
                    className={styles.addKeywordBtn}
                    onClick={handleAddKeyword}
                    style={{ backgroundColor: '#1E3A8A', color: '#fff', borderColor: '#1E3A8A', minWidth: 120 }}
                  >
                    确定
                  </Button>
                </View>
              </View>
            )}

            <View className={styles.keywordSection}>
              {keywordTypes.map(({ type, label }) => (
                <View key={type} className={styles.keywordType}>
                  <View className={styles.keywordTypeHeader}>
                    <View
                      className={styles.keywordTypeDot}
                      style={{ backgroundColor: getKeywordTypeColor(type) }}
                    />
                    <Text className={styles.keywordTypeTitle}>{label}</Text>
                    <Text className={styles.keywordTypeCount}>
                      ({groupedKeywords[type]?.length || 0}个)
                    </Text>
                  </View>
                  <View className={styles.keywordList}>
                    {groupedKeywords[type]?.map(kw => (
                      <View
                        key={kw.id}
                        className={classnames(
                          styles.keywordItem,
                          selectedKeywords.includes(kw.id) && styles.active
                        )}
                        onClick={() => handleToggleKeyword(kw.id)}
                      >
                        <Text className={styles.keywordText}>{kw.name}</Text>
                        <Text
                          className={styles.keywordDelete}
                          onClick={(e) => handleRemoveKeyword(e, kw.id)}
                        >
                          ×
                        </Text>
                      </View>
                    ))}
                    {(!groupedKeywords[type] || groupedKeywords[type].length === 0) && (
                      <Text style={{ color: '#94A3B8', fontSize: 24 }}>暂无{label}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 设置项 */}
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>设置</Text>
            </View>
            <View className={styles.settingsList}>
              {settings.map((setting, index) => (
                <View
                  key={index}
                  className={styles.settingItem}
                  onClick={() => handleSettingClick(setting.title)}
                >
                  <View className={styles.settingLeft}>
                    <View
                      className={styles.settingIcon}
                      style={{ backgroundColor: setting.color }}
                    >
                      <Text>{setting.icon}</Text>
                    </View>
                    <View className={styles.settingInfo}>
                      <Text className={styles.settingTitle}>{setting.title}</Text>
                      <Text className={styles.settingDesc}>{setting.desc}</Text>
                    </View>
                  </View>
                  <View className={styles.settingRight}>
                    <Text>></Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </PullDownRefresh>
    </View>
  )
}

export default MinePage
