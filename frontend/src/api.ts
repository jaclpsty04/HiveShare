// src/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export interface ApiUser {
  id: number
  name: string
  schoolEmail: string | null
  creditScore: number
}

export interface ApiOrder {
  id: number
  title: string
  description: string | null
  creatorId: number
  joinerId: number | null
  status: 'OPEN' | 'JOINED' | 'COMPLETED'
  type: string
  time: string
  pickupSpot: string
  fulfillment: string | null
  maxParticipants: number
  costPerPerson: number | null
  lat: number | null
  lng: number | null
  category: string | null
}

export interface CreateOrderRequest {
  creatorId: number
  type: string
  title: string
  time: string
  pickupSpot: string
  fulfillment?: string
  maxParticipants: number
  costPerPerson?: number
  lat?: number
  lng?: number
  category?: string
}

export interface RegisterRequest {
  name: string
  schoolEmail?: string
  password: string
}

export interface LoginRequest {
  schoolEmail: string
  password: string
}

export interface LoginResponse {
  id: number
  name: string
  creditScore: number
}

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`
    try {
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        const errorJson = await response.json()
        // Handle different error response formats
        if (typeof errorJson === 'string') {
          errorMessage = errorJson
        } else if (errorJson.message) {
          errorMessage = errorJson.message
        } else if (errorJson.error) {
          errorMessage = `${errorJson.error}: ${errorJson.message || errorJson.details || ''}`
        } else {
          errorMessage = JSON.stringify(errorJson)
        }
      } else {
        const errorText = await response.text()
        errorMessage = errorText || errorMessage
      }
    } catch (e) {
      // If parsing fails, use default message
      console.error('Failed to parse error response:', e)
    }
    throw new Error(errorMessage)
  }
  
  const contentType = response.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return response.json()
  }
  
  return response.text() as unknown as T
}

// Auth API
export const authApi = {
  async register(data: RegisterRequest): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    return handleResponse<string>(response)
  },

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    return handleResponse<LoginResponse>(response)
  },
}

// Orders API
export const ordersApi = {
  async getAll(): Promise<ApiOrder[]> {
    const response = await fetch(`${API_BASE_URL}/orders/all`)
    return handleResponse<ApiOrder[]>(response)
  },

  async getById(id: number): Promise<ApiOrder> {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`)
    return handleResponse<ApiOrder>(response)
  },

  async create(data: CreateOrderRequest): Promise<number> {
    const response = await fetch(`${API_BASE_URL}/orders/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    return handleResponse<number>(response)
  },

  async join(orderId: number, userId: number): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/orders/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ orderId, userId }),
    })
    return handleResponse<string>(response)
  },

  async complete(orderId: number): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/orders/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ orderId }),
    })
    return handleResponse<string>(response)
  },

  async leave(orderId: number, userId: number): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/orders/leave`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ orderId, userId }),
    })
    return handleResponse<string>(response)
  },
}

// Users API (if needed)
export const usersApi = {
  async getById(id: number): Promise<ApiUser> {
    const response = await fetch(`${API_BASE_URL}/users/${id}`)
    return handleResponse<ApiUser>(response)
  },
}

