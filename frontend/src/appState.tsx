// src/appState.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { ordersApi, usersApi, type ApiOrder, type ApiUser } from './api'
import { useAuth } from './authContext'
import type { Order, User } from './types'

// Convert API types to frontend types
function convertApiOrderToOrder(apiOrder: ApiOrder, creator: ApiUser): Order & { joinerId?: number } {
  return {
    id: String(apiOrder.id),
    type: apiOrder.type as 'group_buy' | 'ride_share',
    title: apiOrder.title,
    description: apiOrder.description || undefined,
    time: apiOrder.time,
    location: apiOrder.pickupSpot,
    maxParticipants: apiOrder.maxParticipants,
    currentParticipants: apiOrder.joinerId ? 2 : 1,
    pricePerPerson: apiOrder.costPerPerson || undefined,
    creator: {
      id: String(creator.id),
      name: creator.name,
      email: creator.schoolEmail || '',
      creditScore: creator.creditScore,
    },
    status: apiOrder.status === 'OPEN' ? 'open' : apiOrder.status === 'COMPLETED' ? 'completed' : 'closed',
    lat: apiOrder.lat || undefined,
    lng: apiOrder.lng || undefined,
    fulfillment: apiOrder.fulfillment as 'pickup_only' | 'pickup_or_delivery' | undefined,
    category: apiOrder.category as any,
    joinerId: apiOrder.joinerId || undefined, // Store joinerId for checking if user has joined
  }
}

interface AppStateContextValue {
  orders: Order[]
  loading: boolean
  error: string | null
  refreshOrders: () => Promise<void>
  createOrder: (input: CreateOrderInput) => Promise<string>
  joinOrder: (orderId: string) => Promise<void>
  leaveOrder: (orderId: string) => Promise<void>
  completeOrder: (orderId: string) => Promise<void>
}

interface CreateOrderInput {
  type: 'group_buy' | 'ride_share'
  title: string
  time: string
  location: string
  maxParticipants: number
  pricePerPerson?: number
  lat?: number
  lng?: number
  fulfillment?: 'pickup_only' | 'pickup_or_delivery'
  category?: string
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      const apiOrders = await ordersApi.getAll()
      
      // Fetch creator info for each order
      const ordersWithCreators = await Promise.all(
        apiOrders.map(async (apiOrder) => {
          try {
            const creator = await usersApi.getById(apiOrder.creatorId)
            return convertApiOrderToOrder(apiOrder, creator)
          } catch (e) {
            console.error(`Failed to fetch creator for order ${apiOrder.id}:`, e)
            // Return a minimal order if creator fetch fails
            return {
              id: String(apiOrder.id),
              type: apiOrder.type as 'group_buy' | 'ride_share',
              title: apiOrder.title,
              description: apiOrder.description || undefined,
              time: apiOrder.time,
              location: apiOrder.pickupSpot,
              maxParticipants: apiOrder.maxParticipants,
              currentParticipants: apiOrder.joinerId ? 2 : 1,
              pricePerPerson: apiOrder.costPerPerson || undefined,
              creator: {
                id: String(apiOrder.creatorId),
                name: 'Unknown',
                email: '',
                creditScore: 60,
              },
              status: apiOrder.status === 'OPEN' ? 'open' : apiOrder.status === 'COMPLETED' ? 'completed' : 'closed',
              lat: apiOrder.lat || undefined,
              lng: apiOrder.lng || undefined,
              fulfillment: apiOrder.fulfillment as 'pickup_only' | 'pickup_or_delivery' | undefined,
              category: apiOrder.category as any,
            }
          }
        })
      )
      
      setOrders(ordersWithCreators)
    } catch (e) {
      console.error('Failed to fetch orders:', e)
      setError(e instanceof Error ? e.message : 'Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
    // Refresh every 30 seconds
    const interval = setInterval(fetchOrders, 30000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const createOrder = async (input: CreateOrderInput): Promise<string> => {
    if (!user) {
      throw new Error('Must be logged in to create an order')
    }

    if (!user.id) {
      console.error('User object:', user)
      throw new Error('User ID is missing. Please log in again.')
    }

    console.log('Current user:', { id: user.id, name: user.name, creditScore: user.creditScore })

    try {
      const requestData = {
        creatorId: user.id,
        type: input.type,
        title: input.title,
        time: input.time,
        pickupSpot: input.location,
        fulfillment: input.fulfillment,
        maxParticipants: input.maxParticipants,
        costPerPerson: input.pricePerPerson,
        lat: input.lat,
        lng: input.lng,
        category: input.category,
      }
      
      console.log('Creating order with data:', requestData)
      
      const response = await ordersApi.create(requestData)
      
      // Response is the order ID (number)
      const orderId = typeof response === 'number' ? response : Number(response)
      
      // Refresh orders after creation
      await fetchOrders()
      
      return String(orderId)
    } catch (e) {
      console.error('Failed to create order:', e)
      throw e
    }
  }

  const joinOrder = async (orderId: string) => {
    if (!user) {
      throw new Error('Must be logged in to join an order')
    }

    try {
      await ordersApi.join(Number(orderId), user.id)
      await fetchOrders()
    } catch (e) {
      console.error('Failed to join order:', e)
      throw e
    }
  }

  const leaveOrder = async (orderId: string) => {
    if (!user) {
      throw new Error('Must be logged in to leave an order')
    }

    try {
      await ordersApi.leave(Number(orderId), user.id)
      await fetchOrders()
    } catch (e) {
      console.error('Failed to leave order:', e)
      throw e
    }
  }

  const completeOrder = async (orderId: string) => {
    if (!user) {
      throw new Error('Must be logged in to complete an order')
    }

    try {
      await ordersApi.complete(Number(orderId))
      await fetchOrders()
    } catch (e) {
      console.error('Failed to complete order:', e)
      throw e
    }
  }

  return (
    <AppStateContext.Provider
      value={{
        orders,
        loading,
        error,
        refreshOrders: fetchOrders,
        createOrder,
        joinOrder,
        leaveOrder,
        completeOrder,
      }}
    >
      {children}
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return context
}

