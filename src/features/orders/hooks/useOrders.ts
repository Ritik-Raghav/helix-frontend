import { useRemote } from '@/hooks/useRemote'
import { getOrders, getRingTracking } from '../api/ordersApi'

export const useOrders = () => useRemote(getOrders, 'orders', "We couldn't load your orders.")

export const useRingTracking = (orderId: string) =>
  useRemote(() => getRingTracking(orderId), orderId, "We couldn't load your ring order.", "We couldn't find that order.")
