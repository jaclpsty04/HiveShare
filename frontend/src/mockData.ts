// src/mockData.ts
import type { User, Order, CreditLog } from './types'

export const currentUser: User = {
  id: 'u_me',
  name: 'Lynn',
  email: 'lyuan57@wisc.edu',
  creditScore: 78,
}

// Orders around UW–Madison
export const mockOrders: Order[] = [
  {
    id: 'o_ride_costco',
    type: 'ride_share',
    title: 'Ride to Costco West Towne',
    description:
      'Driving from campus to Costco West Towne. 2 seats available. We can also bring back your groceries.',
    time: '2025-11-23 14:00',
    location: 'Memorial Union pickup', // 上车地点
    destination: 'Costco West Towne', // 去哪里
    maxParticipants: 3,
    currentParticipants: 1,
    pricePerPerson: 8,
    creator: {
      id: 'u_2',
      name: 'Bob',
      email: 'bob@example.edu',
      creditScore: 85,
    },
    status: 'open',
    category: 'RIDE',  
    // 上车点在校内
    lat: 43.0766,
    lng: -89.3994, // Memorial Union 附近
    fulfillment: 'pickup_only', // ride 默认算 pickup-only（上车）
  },
  {
    id: 'o_buy_costco',
    type: 'group_buy',
    title: 'Share Costco bulk groceries',
    description:
      'Already going to Costco. I will buy a few large packs (chicken, eggs, paper towels) and split them at Union South. Pickup only or I can drop off near campus.',
    time: '2025-11-23 17:00',
    location: 'Union South indoor pickup spot', // 自提地点
    maxParticipants: 4,
    currentParticipants: 2,
    pricePerPerson: 20,
    creator: {
      id: 'u_3',
      name: 'Carol',
      email: 'carol@example.edu',
      creditScore: 90,
    },
    status: 'open',
    category: 'FOOD',   
    // 自提点在校园
    lat: 43.0718,
    lng: -89.4073, // Union South 附近
    fulfillment: 'pickup_or_delivery', // 既可以自提，也可以送
    items: [
      {
        id: 'i_1',
        name: 'Kirkland chicken breast (bulk)',
        quantity: '1 big pack, split into 3–4 shares',
        note: 'We split evenly by weight.',
      },
      {
        id: 'i_2',
        name: 'Eggs (60-pack)',
        quantity: '1 tray to split',
        note: 'Each person gets ~20 eggs.',
      },
      {
        id: 'i_3',
        name: 'Paper towels (large pack)',
        quantity: '1 pack, split by rolls',
      },
    ],
  },
]

export const mockCreditLogs: CreditLog[] = [
  {
    id: 'c_1',
    type: 'complete',
    delta: +5,
    time: 'Yesterday 6:20 PM',
    desc: 'Completed a group-buy successfully',
  },
  {
    id: 'c_2',
    type: 'cancel',
    delta: -5,
    time: '2 days ago 9:10 AM',
    desc: 'Cancelled a ride last minute',
  },
]
