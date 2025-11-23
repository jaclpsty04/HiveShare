// src/types.ts
export type OrderType = 'group_buy' | 'ride_share'

export type FulfillmentOption = 'pickup_only' | 'pickup_or_delivery'

export interface User {
  id: string
  name: string
  email: string
  creditScore: number
}

export interface OrderItem {
  id: string
  name: string
  quantity: string // e.g. "1 pack", "2 lbs"
  note?: string
}

export interface Order {
  id: string
  type: OrderType
  title: string
  description?: string
  time: string
  location: string // 对 ride_share 就是“上车地点”，对 group_buy 就是“自提地点”
  destination?: string // 只对 ride_share 有意义：去 Costco / 去 Chicago 等
  maxParticipants: number
  currentParticipants: number
  pricePerPerson?: number
  creator: User
  status: 'open' | 'closed' | 'completed'
  lat?: number
  lng?: number
  fulfillment?: FulfillmentOption
  items?: OrderItem[]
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

export interface CampusPOI {
  id: string
  name: string
  lat: number
  lon: number
  category:
    | 'campus'
    | 'dorm'
    | 'apartment'
    | 'grocery'
    | 'retail'
    | 'recreation'
    | 'transit'
  keywords: string[]
}

