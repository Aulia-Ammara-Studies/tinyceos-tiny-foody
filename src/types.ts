export type Lang = 'en' | 'bm'

export interface Product {
  id: string
  slug: string
  category: string
  name_en: string
  name_bm: string
  desc_en: string
  desc_bm: string
  price_sen: number
  stock: number
  image_url: string
  badge_en: string | null
  badge_bm: string | null
  is_featured: number
  is_active: number
  sort_order: number
}

export interface StorefrontSettings {
  venue_en: string
  venue_bm: string
  event_date_iso: string
  booth_hours: string
  pickup_slots_list: string[]
  whatsapp_number: string
  treats_goal: string
  revenue_goal_rm: string
  show_public_revenue: string
  duitnow_qr_url: string
  announcement_en: string
  announcement_bm: string
}

export interface StorefrontProgress {
  treats_sold: number
  orders_count: number
  treats_goal: number
  revenue_goal_rm: number
  show_public_revenue: boolean
  revenue_sen?: number
}

export interface StorefrontPayload {
  ok: boolean
  products: Product[]
  settings: StorefrontSettings
  progress: StorefrontProgress
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderConfirmation {
  id: string
  customer_name: string
  customer_phone: string
  pickup_slot: string
  payment_method: 'duitnow_qr' | 'cash'
  gift_note: string
  total_sen: number
  total_qty: number
  duitnow_qr_url: string
  whatsapp_url: string
  items: Array<{
    product_id: string
    name_en: string
    name_bm: string
    quantity: number
    unit_price_sen: number
    subtotal_sen: number
  }>
}

export function formatRM(sen: number): string {
  const val = sen / 100
  return Number.isInteger(val) ? `RM${val}` : `RM${val.toFixed(2)}`
}
