import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { View, Text, Input, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useStore'
import { getKeywordTypeColor, getKeywordTypeLabel } from '@/utils'
import type { KeywordConfig } from '@/types'

const OnboardingPage: React.FC = () => {
  const {
    keywords,
    selectedKeywords,
    addKeyword,
    removeKeyword,
    toggleKeyword,
    onboardingCompleted,
    setOnboardingCompleted
  } = useAppStore()

  const [currentStep, setCurrentStep] = useState(0)
  const [newKeyword, setNewKeyword] = useState('')
  const [showAddInput, setShowAddInput] = useState<KeywordConfig['type'] | null>(null)

  useEffect(() => {
    if (onboardingCompleted) {
      console.log('[Onboarding] 已完成引导，跳转到首页')
      Taro.switchTab({
        url: '/pages/home/index'
      })
    }
  }, [onboardingCompleted])

  const keywordTypes: { type: KeywordConfig['type']; label: string }[] = [
    { type: 'brand', label: '品牌词' },
    { type: 'spokesperson', label: '代言人' },
    { type: 'product', label: '产品型号' },
    { type: 'competitor', label: '竞品词' },
  ]

  const totalSteps = keywordTypes.length + 1 // 4个分类 + 1个总结页

  const groupedKeywords = useMemo(() => {
    return keywords.reduce((acc, kw) => {
      if (!acc[kw.type]) acc[kw.type] = []
      acc[kw.type].push(kw)
      return acc
    }, {} as Record<KeywordConfig['type'], KeywordConfig[]>)
  }, [keywords])

  const selectedCount = selectedKeywords.length

  const handleNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      console.log('[Onboarding] 完成配置，进入首页')
      setOnboardingCompleted(true)
      Taro.switchTab({
        url: '/pages/home/index'
      })
    }
  }, [currentStep, totalSteps, setOnboardingCompleted])

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }, [currentStep])

  const handleAddKeyword = useCallback((type: KeywordConfig['type']) => {
    if (!newKeyword.trim()) {
      Taro.showToast({
        title: '请输入关键词',
        icon: 'none'
      })
      return
    }
    console.log('[Onboarding] 添加关键词:', newKeyword, type)
    const newId = addKeyword({
      name: newKeyword.trim(),
      type
    })
    // 确保新添加的关键词默认选中
    if (!selectedKeywords.includes(newId)) {
      toggleKeyword(newId)
    }
    setNewKeyword('')
    setShowAddInput(null)
  }, [newKeyword, addKeyword, selectedKeywords, toggleKeyword])

  const handleRemoveKeyword = useCallback((e, id: string) => {
    e.stopPropagation()
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这个关键词吗？',
      success: (res) => {
        if (res.confirm) {
          console.log('[Onboarding] 删除关键词:', id)
          removeKeyword(id)
          Taro.showToast({
            title: '已删除',
            icon: 'success'
          })
        }
      }
    })
  }, [removeKeyword])

  const handleSelectAll = useCallback((type: KeywordConfig['type']) => {
    const typeKeywords = groupedKeywords[type] || []
    const allSelected = typeKeywords.every(kw => selectedKeywords.includes(kw.id))
    
    typeKeywords.forEach(kw => {
      if (allSelected && selectedKeywords.includes(kw.id)) {
        // 如果全选了，就取消全部
        toggleKeyword(kw.id)
      } else if (!allSelected && !selectedKeywords.includes(kw.id)) {
        // 如果没全选，就全部选中
        toggleKeyword(kw.id)
      }
    })
  }, [groupedKeywords, selectedKeywords, toggleKeyword])

  const currentType = keywordTypes[currentStep]?.type
  const currentTypeLabel = keywordTypes[currentStep]?.label

  const renderStepContent = () => {
    // 最后一步是总结页
    if (currentStep === totalSteps - 1) {
      return (
        <View className={styles.stepCard}>
          <Text className={styles.stepTitle}>配置完成</Text>
          <Text className={styles.stepDesc}>
            已为您配置 {selectedCount} 个监测关键词，确认后开始监测直播舆情
          </Text>
          
          <View className={styles.summaryCard}>
            {keywordTypes.map(({ type, label }) => {
              const count = groupedKeywords[type]?.filter(kw => selectedKeywords.includes(kw.id)).length || 0
              return (
                <View key={type} className={styles.summaryItem}>
                  <Text className={styles.summaryLabel}>
                    <View
                      className={styles.summaryDot}
                      style={{ backgroundColor: getKeywordTypeColor(type) }}
                    />
                    {label}
                  </Text>
                  <Text className={styles.summaryValue}>{count}个</Text>
                </View>
              )
            })}
          </View>

          <View style={{ marginTop: 32 }}>
            <Text className={styles.stepTitle}>开始监测</Text>
            <Text className={styles.stepDesc}>
              系统将实时监测直播弹幕中的负面言论、突增话题和风险信号，帮助您快速判断舆情走向。
            </Text>
          </View>
        </View>
      )
    }

    const typeKeywords = groupedKeywords[currentType!] || []
    const allSelected = typeKeywords.length > 0 && typeKeywords.every(kw => selectedKeywords.includes(kw.id))

    return (
      <View className={styles.stepCard}>
        <Text className={styles.stepTitle}>
          选择{getKeywordTypeLabel(currentType!)}
        </Text>
        <Text className={styles.stepDesc}>
          请选择或添加您需要监测的{getKeywordTypeLabel(currentType!)}，系统将实时追踪相关弹幕
        </Text>

        <View className={styles.typeSection}>
          <View className={styles.typeHeader}>
            <View
              className={styles.typeDot}
              style={{ backgroundColor: getKeywordTypeColor(currentType!) }}
            />
            <Text className={styles.typeTitle}>推荐关键词</Text>
            <Text className={styles.typeCount}>
              ({typeKeywords.filter(kw => selectedKeywords.includes(kw.id)).length}/{typeKeywords.length}已选)
            </Text>
          </View>

          <View className={styles.keywordList}>
            {typeKeywords.map(kw => (
              <View
                key={kw.id}
                className={classnames(
                  styles.keywordChip,
                  selectedKeywords.includes(kw.id) && styles.selected
                )}
                onClick={() => toggleKeyword(kw.id)}
              >
                <Text className={styles.keywordText}>{kw.name}</Text>
              </View>
            ))}
          </View>

          {showAddInput === currentType ? (
            <View className={styles.addInputRow}>
              <Input
                className={styles.input}
                placeholder={`输入新的${getKeywordTypeLabel(currentType!)}`}
                value={newKeyword}
                onInput={(e) => setNewKeyword(e.detail.value)}
                onConfirm={() => handleAddKeyword(currentType!)}
                focus
              />
              <Button
                className={styles.addBtn}
                onClick={() => handleAddKeyword(currentType!)}
              >
                添加
              </Button>
            </View>
          ) : (
            <Button
              className={styles.addBtnOutline}
              onClick={() => setShowAddInput(currentType!)}
            >
              + 添加{getKeywordTypeLabel(currentType!)}
            </Button>
          )}
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>直播舆情监测</Text>
        <Text className={styles.subtitle}>
          {currentStep < totalSteps - 1
            ? `第 ${currentStep + 1}/${totalSteps - 1} 步：配置监测关键词`
            : '最后一步：确认配置并开始'}
        </Text>
        
        <View className={styles.steps}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              className={classnames(styles.stepDot, i === currentStep && styles.active)}
            />
          ))}
        </View>
      </View>

      <View className={styles.content}>
        {renderStepContent()}
      </View>

      <View className={styles.footer}>
        {currentStep > 0 ? (
          <Button
            className={classnames(styles.footerBtn, styles.btnPrev)}
            onClick={handlePrev}
          >
            上一步
          </Button>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        
        <Button
          className={classnames(
            styles.footerBtn,
            currentStep === totalSteps - 1 ? styles.btnStart : styles.btnNext,
            selectedCount === 0 && currentStep === totalSteps - 1 && styles.btnDisabled
          )}
          onClick={handleNext}
          disabled={selectedCount === 0 && currentStep === totalSteps - 1}
        >
          {currentStep === totalSteps - 1 ? '开始使用' : '下一步'}
        </Button>
      </View>
    </View>
  )
}

export default OnboardingPage
