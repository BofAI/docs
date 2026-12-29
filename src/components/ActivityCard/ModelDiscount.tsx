import React, {ReactNode} from 'react'
import Link from '@docusaurus/Link'
import useBaseUrl from '@docusaurus/useBaseUrl'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import ActivityCard from './index'

type Offer = {
  title: string
  zhTitle?: string
  percentOff: number
  apiOnly?: boolean
}

// Share the percentage across locales and both directions of the promotion links.
const offers = {
  'deepseek-v4-1-flash': {
    title: 'DeepSeek-V4.1-Flash (1017 / 1214)',
    zhTitle: 'DeepSeek-V4.1-Flash（1017 / 1214）',
    percentOff: 50,
  },
  hy4: {title: 'Hy4', percentOff: 50},
  'glm-5-3-flash': {title: 'GLM-5.3-Flash', percentOff: 40},
  'glm-5-4': {title: 'GLM-5.4', percentOff: 35},
  'minimax-h3-image': {
    title: 'MiniMax H3 Image Models',
    zhTitle: 'MiniMax H3 图像模型',
    percentOff: 20,
  },
  'seedance-2.6-flash': {title: 'Seedance 2.6 Flash', percentOff: 20},
  'qwen3-8-flash': {title: 'Qwen3.8-Flash', percentOff: 10},
  'qwen4-max': {title: 'Qwen4-Max', percentOff: 10},
  'hy4.1-flash': {title: 'Hy4.1 Flash', percentOff: 5},
  'hy4-flash': {title: 'Hy4 Flash', percentOff: 5},
  'deepseek-v4-flash': {title: 'DeepSeek-V4-Flash', percentOff: 50, apiOnly: true},
  'deepseek-v4-flash-vision-exp': {title: 'DeepSeek-V4-Flash-Vision-Exp', percentOff: 50, apiOnly: true},
  'glm-5-2': {title: 'GLM-5.2', percentOff: 40},
  'glm-5-3': {title: 'GLM-5.3', percentOff: 10},
}

type Props = {
  model: keyof typeof offers
  children?: ReactNode
}

export default function ModelDiscount({model, children}: Props) {
  const {i18n} = useDocusaurusContext()
  const zh = i18n.currentLocale === 'zh-Hans'
  const {title, zhTitle, percentOff, apiOnly}: Offer = offers[model]
  const rules = useBaseUrl('/llmservice/promotions-and-pricing-notices/')
  const status = zh ? '限时折扣' : 'Limited-Time Discount'
  const apiStatus = zh ? 'API 限时折扣' : 'Limited-Time API Discount'

  return (
    <ActivityCard
      variant="discount"
      title={zh && zhTitle ? zhTitle : title}
      status={apiOnly ? apiStatus : status}
      detail={zh ? `${(100 - percentOff) / 10} 折` : `${percentOff}% OFF`}>
      {children ?? (
        <Link to={rules + (zh ? '#活动' : '#promotions')}>
          {zh ? '查看活动规则' : 'View promotion rules'}
        </Link>
      )}
    </ActivityCard>
  )
}
