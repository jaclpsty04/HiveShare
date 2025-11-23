// src/demoState.tsx
import React, { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import {
  currentUser as initialUser,
  mockCreditLogs as initialLogs,
  mockOrders as initialOrders,
} from './mockData'
import type { CreditLog, Order, User, OrderType, Review } from './types'
import type { CategoryKey } from './categories'

interface CreateOrderInput {
  type: OrderType
  title: string
  time: string
  location: string
  maxParticipants: number
  pricePerPerson?: number
  lat?: number
  lng?: number
  fulfillment?: 'pickup_only' | 'pickup_or_delivery'
  category?: CategoryKey
}


interface CreateReviewInput {
  orderId: string
  rating: number
  comment: string
}

interface DemoStateContextValue {
  currentUser: User
  orders: Order[]
  creditLogs: CreditLog[]
  reviews: Review[]
  joinOrder: (orderId: string) => void
  createOrder: (input: CreateOrderInput) => string // returns new order id
  addReview: (input: CreateReviewInput) => void
}

const DemoStateContext = createContext<DemoStateContextValue | undefined>(undefined)

export function DemoStateProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User>(initialUser)
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [creditLogs, setCreditLogs] = useState<CreditLog[]>(initialLogs)
  const [reviews, setReviews] = useState<Review[]>([])

  function joinOrder(orderId: string) {
    // update order participants
    setOrders(prev =>
      prev.map(order => {
        if (order.id !== orderId) return order
        if (order.status !== 'open') return order
        if (order.currentParticipants >= order.maxParticipants) return order

        return {
          ...order,
          currentParticipants: order.currentParticipants + 1,
        }
      }),
    )

    // increase current user's credit score
    setCurrentUser(prev => ({
      ...prev,
      creditScore: prev.creditScore + 5,
    }))

    // add credit log
    const newLog: CreditLog = {
      id: `log_${Date.now()}`,
      type: 'complete',
      delta: +5,
      time: 'Just now',
      desc: `Joined order ${orderId}`,
    }

    setCreditLogs(prev => [newLog, ...prev])
  }

  function createOrder(input: CreateOrderInput): string {
    const newId = `o_${Date.now()}`

    const newOrder: Order = {
      id: newId,
      type: input.type,
      title: input.title,
      description: '',
      time: input.time,
      location: input.location,
      maxParticipants: input.maxParticipants,
      currentParticipants: 1, // host counts as a participant
      pricePerPerson: input.pricePerPerson,
      creator: currentUser,
      status: 'open',
      lat: input.lat,
      lng: input.lng,
      fulfillment: input.fulfillment,
      category: input.category,
    }

    // prepend new order
    setOrders(prev => [newOrder, ...prev])

    // add credit log for creating an order
    const newLog: CreditLog = {
      id: `log_create_${Date.now()}`,
      type: 'complete',
      delta: +3,
      time: 'Just now',
      desc: `Created order ${newId}`,
    }

    setCreditLogs(prev => [newLog, ...prev])

    // small credit reward for creating orders
    setCurrentUser(prev => ({
      ...prev,
      creditScore: prev.creditScore + 3,
    }))

    return newId
  }

  function addReview(input: CreateReviewInput) {
    const newReview: Review = {
      id: `rev_${Date.now()}`,
      orderId: input.orderId,
      authorName: currentUser.name,
      rating: input.rating,
      comment: input.comment,
      time: 'Just now',
    }

    setReviews(prev => [newReview, ...prev])
  }

  const value: DemoStateContextValue = {
    currentUser,
    orders,
    creditLogs,
    reviews,
    joinOrder,
    createOrder,
    addReview,
  }

  return <DemoStateContext.Provider value={value}>{children}</DemoStateContext.Provider>
}

export function useDemoState(): DemoStateContextValue {
  const ctx = useContext(DemoStateContext)
  if (!ctx) {
    throw new Error('useDemoState must be used inside DemoStateProvider')
  }
  return ctx
}
