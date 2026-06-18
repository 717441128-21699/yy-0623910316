import React, { useState, useCallback, useMemo } from 'react'
import { View, Text, Textarea, Input, Button, PullDownRefresh } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import Tag from '@/components/Tag'
import { useAppStore } from '@/store/useStore'
import {
  getCategoryLabel,
  getCategoryColor,
  getRiskLevelLabel,
  getRiskLevelColor,
  getStatusLabel,
  getStatusColor,
  formatTime
} from '@/utils'
import { departmentOptions } from '@/data/mockData'
import type { FollowUpItem } from '@/types'
import dayjs from 'dayjs'

const RiskDetailPage: React.FC = () => {
  const router = useRouter()
  const riskId = router.params.id as string

  const { getFollowUpById, updateFollowUp, updateFollowUpStatus, deleteFollowUp } = useAppStore()
  const risk = getFollowUpById(riskId)

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [responseScript, setResponseScript] = useState(risk?.responseScript || '')
  const [department, setDepartment] = useState(risk?.department || '')
  const [deadline, setDeadline] = useState(risk?.deadline || '')

  const handleRefresh = useCallback(() => {
    console.log('[RiskDetail] 下拉刷新')
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 1000)
  }, [])

  const handleSave = useCallback(() => {
    if (!risk) return
    if (!responseScript.trim()) {
      Taro.showToast({
        title: '请填写回应口径',
        icon: 'none'
      })
      return
    }
    if (!department) {
      Taro.showToast({
        title: '请选择责任部门',
        icon: 'none'
      })
      return
    }
    if (!deadline.trim()) {
      Taro.showToast({
        title: '请填写截止时间',
        icon: 'none'
      })
      return
    }

    console.log('[RiskDetail] 保存风险项:', riskId)
    updateFollowUp(riskId, {
      responseScript: responseScript.trim(),
      department,
      deadline: deadline.trim()
    })
    Taro.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 1500
    })
  }, [risk, riskId, responseScript, department, deadline, updateFollowUp])

  const handleDepartmentSelect = useCallback(() => {
    Taro.showActionSheet({
      itemList: departmentOptions,
      success: (res) => {
        setDepartment(departmentOptions[res.tapIndex])
      }
    })
  }, [])

  const handleStatusChange = useCallback((status: FollowUpItem['status']) => {
    if (!risk) return
    console.log('[RiskDetail] 更新状态:', riskId, status)
    updateFollowUpStatus(riskId, status)
    Taro.showToast({
      title: status === 'processing' ? '已开始处理' : '已标记解决',
      icon: 'success'
    })
  }, [risk, riskId, updateFollowUpStatus])

  const handleDelete = useCallback(() => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条风险跟进项吗？',
      success: (res) => {
        if (res.confirm) {
          console.log('[RiskDetail] 删除风险项:', riskId)
          deleteFollowUp(riskId)
          Taro.showToast({
            title: '删除成功',
            icon: 'success'
          })
          setTimeout(() => {
            Taro.navigateBack()
          }, 1000)
        }
      }
    })
  }, [riskId, deleteFollowUp])

  const footerButtons = useMemo(() => {
    if (!risk) return []
    const buttons = []
    
    buttons.push({
      key: 'save',
      label: '保存',
      className: styles.btnPrimary,
      onClick: handleSave
    })

    if (risk.status === 'pending') {
      buttons.push({
        key: 'process',
        label: '开始处理',
        className: styles.btnSuccess,
        onClick: () => handleStatusChange('processing')
      })
    } else if (risk.status === 'processing') {
      buttons.push({
        key: 'resolve',
        label: '标记解决',
        className: styles.btnSuccess,
        onClick: () => handleStatusChange('resolved')
      })
    }

    return buttons
  }, [risk, handleSave, handleStatusChange])

  if (!risk) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text>风险项不存在</Text>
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
            <View className={styles.headerTags}>
              <Tag
                text={getRiskLevelLabel(risk.riskLevel)}
                bgColor={getRiskLevelColor(risk.riskLevel)}
                size="md"
              />
              <Tag
                text={getCategoryLabel(risk.category)}
                bgColor={getCategoryColor(risk.category)}
                size="md"
              />
              <Tag
                text={getStatusLabel(risk.status)}
                bgColor={getStatusColor(risk.status)}
                size="md"
              />
              {risk.isFermenting && (
                <Tag
                  text={`发酵 +${risk.fermentGrowth}%`}
                  bgColor="#EF4444"
                  size="md"
                />
              )}
            </View>
            <Text className={styles.topicName}>所属话题：{risk.topicTitle}</Text>
            <View className={styles.danmakuContent}>
              <Text className={styles.danmakuLabel}>风险弹幕内容</Text>
              <Text className={styles.danmakuText}>"{risk.danmakuContent}"</Text>
            </View>
            
            {(risk.timePoint || risk.relatedAnchorSpeech || risk.relatedProduct) && (
              <View className={styles.relatedInfo}>
                <Text className={styles.relatedInfoTitle}>关联信息</Text>
                {risk.timePoint && (
                  <View className={styles.relatedInfoItem}>
                    <Text className={styles.relatedInfoLabel}>发生时间</Text>
                    <Text className={styles.relatedInfoValue}>{risk.timePoint}</Text>
                  </View>
                )}
                {risk.relatedAnchorSpeech && (
                  <View className={styles.relatedInfoItem}>
                    <Text className={styles.relatedInfoLabel}>关联口播</Text>
                    <Text className={styles.relatedInfoValue}>{risk.relatedAnchorSpeech}</Text>
                  </View>
                )}
                {risk.relatedProduct && (
                  <View className={styles.relatedInfoItem}>
                    <Text className={styles.relatedInfoLabel}>关联产品</Text>
                    <Text className={styles.relatedInfoValue}>{risk.relatedProduct}</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* 表单区域 */}
          <View className={styles.formSection}>
            <Text className={styles.sectionTitle}>跟进信息</Text>
            
            <View className={styles.formItem}>
              <Text className={classnames(styles.formLabel, styles.formLabelRequired)}>
                建议回应口径
              </Text>
              <Textarea
                className={styles.textarea}
                placeholder="请输入建议的回应口径，用于指导客服或公关人员如何回应此类质疑"
                value={responseScript}
                onInput={(e) => setResponseScript(e.detail.value)}
                maxlength={500}
                autoHeight
              />
            </View>

            <View className={styles.formItem}>
              <Text className={classnames(styles.formLabel, styles.formLabelRequired)}>
                责任部门
              </Text>
              <View className={styles.selector} onClick={handleDepartmentSelect}>
                <Text className={department ? '' : styles.selectorPlaceholder}>
                  {department || '请选择责任部门'}
                </Text>
                <Text className={styles.selectorArrow}>›</Text>
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={classnames(styles.formLabel, styles.formLabelRequired)}>
                截止时间
              </Text>
              <Input
                className={styles.input}
                placeholder="例如：2024-06-20 18:00"
                value={deadline}
                onInput={(e) => setDeadline(e.detail.value)}
              />
            </View>
          </View>

          {/* 元信息 */}
          <View className={styles.metaSection}>
            <Text className={styles.sectionTitle}>风险信息</Text>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>弹幕ID</Text>
              <Text className={styles.metaValue}>{risk.danmakuId}</Text>
            </View>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>创建时间</Text>
              <Text className={styles.metaValue}>{formatTime(risk.createdAt)}</Text>
            </View>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>是否发酵</Text>
              <Text className={styles.metaValue}>
                {risk.isFermenting ? `是（增长 ${risk.fermentGrowth}%）` : '否'}
              </Text>
            </View>
          </View>

          <Button
            className={classnames(styles.btn, styles.btnSecondary)}
            onClick={handleDelete}
            style={{ margin: '0 0 32rpx 0', width: '100%' }}
          >
            删除此风险项
          </Button>
        </View>
      </PullDownRefresh>

      {/* 底部操作栏 */}
      <View className={styles.footer}>
        {footerButtons.map(btn => (
          <Button
            key={btn.key}
            className={classnames(styles.btn, btn.className)}
            onClick={btn.onClick}
          >
            {btn.label}
          </Button>
        ))}
      </View>
    </View>
  )
}

export default RiskDetailPage
