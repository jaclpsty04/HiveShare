export const CATEGORIES = {
  RIDE: { label: 'Carpool', icon: '🚗' },
  SHIPPING: { label: 'Split Shipping', icon: '📦' },
  FOOD: { label: 'Food Order', icon: '🍕' },
  GROUPBUY: { label: 'Group Buy', icon: '🛒' },
  PHONEPLAN: { label: 'Phone Plan', icon: '📱' },
  ROOMMATE: { label: 'Find Roommate', icon: '🏠' },
  STUDYBUDDY: { label: 'Study Buddy', icon: '📚' }
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
