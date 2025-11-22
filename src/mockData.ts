// src/mockData.ts
import type { User, Order, CreditLog } from './types'

export const currentUser: User = {
  id: 'u_me',
  name: 'Lynn',
  email: 'lynn@example.edu',
  creditScore: 78,
}

export const mockOrders: Order[] = [
  {
    id: 'o_1',
    type: 'group_buy',
    title: 'Costco grocery group buy',
    description: 'Going to Costco on Saturday 2pm. Looking for 2–3 people to share the ride and split groceries.',
    time: '2025-11-23 14:00',
    location: 'Costco West Towne',
    maxParticipants: 4,
    currentParticipants: 2,
    pricePerPerson: 25,
    creator: {
      id: 'u_2',
      name: 'Bob',
      email: 'bob@example.edu',
      creditScore: 85,
    },
    status: 'open',
    lat: 43.0602,
    lng: -89.5245,
  },
  {
    id: 'o_2',
    type: 'ride_share',
    title: 'Thanksgiving ride: Madison → Chicago',
    description: 'Leaving Friday 9:00 AM, 2 seats available, taking I-90.',
    time: '2025-11-28 09:00',
    location: 'UW Memorial Union main entrance',
    maxParticipants: 3,
    currentParticipants: 1,
    pricePerPerson: 35,
    creator: {
      id: 'u_3',
      name: 'Carol',
      email: 'carol@example.edu',
      creditScore: 90,
    },
    status: 'open',
    lat: 43.0766,
    lng: -89.3994,
  },
]

export const mockCreditLogs: CreditLog[] = [
  {
    id: 'c_1',
    type: 'complete',
    delta: +5,
    time: 'Yesterday 6:20 PM',
    desc: 'Completed Costco group buy',
  },
  {
    id: 'c_2',
    type: 'cancel',
    delta: -5,
    time: '2 days ago 9:10 AM',
    desc: 'Cancelled Chicago ride last minute',
  },
]
