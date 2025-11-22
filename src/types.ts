// src/types.ts
export type OrderType = 'group_buy' | 'ride_share'

export interface User {
  id: string
  name: string
  email: string
  creditScore: number
}

export interface Order {
  id: string
  type: OrderType
  title: string
  description?: string
  time: string
  location: string
  maxParticipants: number
  currentParticipants: number
  pricePerPerson?: number
  creator: User
  status: 'open' | 'closed' | 'completed'
  lat?: number
  lng?: number
}

export interface CreditLog {
  id: string
  type: 'complete' | 'cancel'
  delta: number
  time: string
  desc: string
}

export interface Review {
  id: string
  orderId: string
  authorName: string
  rating: number // 1 - 5
  comment: string
  time: string
}
