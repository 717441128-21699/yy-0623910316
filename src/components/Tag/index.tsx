import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'

interface TagProps {
  text: string
  color?: string
  bgColor?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const Tag: React.FC<TagProps> = ({ text, color, bgColor, size = 'sm', className }) => {
  return (
    <View
      className={classnames(styles.tag, styles[size], className)}
      style={{
        color: color || '#FFFFFF',
        backgroundColor: bgColor || '#6B7280',
      }}
    >
      <Text>{text}</Text>
    </View>
  )
}

export default Tag
