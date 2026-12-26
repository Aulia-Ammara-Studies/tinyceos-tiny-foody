import React, { useState } from 'react'
import { CheckCircle2, MessageCircle, Minus, Plus, QrCode, Banknote, Trash2, X, Sparkles } from 'lucide-react'
import type { CartItem, Lang, OrderConfirmation, Product, StorefrontSettings } from '../types'
import { formatRM } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
  open: boolean
  onClose: () => void
  items: CartItem[]
  giftCardProduct?: Product
  settings: StorefrontSettings
  onUpdateQty: (productId: string, delta: number) => void
  onAddProduct: (product: Product) => void
  onOrderSuccess: (order: OrderConfirmation) => void
}

export const CartDrawer: React.FC<Props> = ({
  lang,
  open,
  onClose,
  items,
  giftCardProduct,
  settings,
  onUpdateQty,
  onAddProduct,
  onOrderSuccess,
}) => {
  const c = t(lang)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [pickupSlot, setPickupSlot] = useState(settings.pickup_slots_list[0] || '4:30 PM – 6:00 PM')
  const [paymentMethod, setPaymentMethod] = useState<'duitnow_qr' | 'cash'>('duitnow_qr')
  const [giftNote, setGiftNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<OrderConfirmation | null>(null)

  if (!open) return null

  const totalSen = items.reduce((sum, it) => sum + it.product.price_sen * it.quantity, 0)
  const hasGiftCard = giftCardProduct ? items.some((it) => it.product.id === giftCardProduct.id) : false

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!customerName.trim()) {
      setError(lang === 'bm' ? 'Sila masukkan nama anda.' : 'Please enter your name.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          pickup_slot: pickupSlot,
          payment_method: paymentMethod,
          gift_note: giftNote.trim(),
          items: items.map((it) => ({ product_id: it.product.id, quantity: it.quantity })),
        }),
      })
      const data = (await res.json()) as { ok: boolean; error?: string; order?: OrderConfirmation }
      if (!res.ok || !data.ok || !data.order) {
        setError(data.error || 'Could not place order. Please try again.')
        return
      }
      setConfirmed(data.order)
      onOrderSuccess(data.order)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleCloseAll() {
    setConfirmed(null)
    setError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1B365D]/45 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-[#FCF7F2] h-full flex flex-col shadow-2xl border-l border-[#1B365D]/15">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#FFFDF9] border-b border-[#1B365D]/10">
          <h2 className="font-display text-xl font-extrabold text-[#1B365D]">
            {confirmed ? c.orderConfirmedTitle : c.cartTitle}
          </h2>
          <button
            type="button"
            onClick={handleCloseAll}
            className="w-8 h-8 rounded-full bg-[#FCF7F2] text-[#1B365D] flex items-center justify-center hover:bg-[#F4C9C5]/50 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmed ? (
            <div className="space-y-5">
              <div className="rounded-3xl bg-[#FFFDF9] border border-[#4D7258]/30 p-5 text-center space-y-2.5">
                <CheckCircle2 className="w-11 h-11 text-[#4D7258] mx-auto" />
                <div className="text-xs font-bold uppercase tracking-wider text-[#1B365D]/60">{c.orderIdLabel}</div>
                <div className="font-display text-2xl font-extrabold text-[#1B365D] tracking-wide">{confirmed.id}</div>
                <p className="text-xs sm:text-sm text-[#1B365D]/80">{c.orderConfirmedSub}</p>
              </div>

              {/* Order Summary */}
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-4 space-y-2 text-sm">
                {confirmed.items.map((it) => (
                  <div key={it.product_id} className="flex justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-[#1B365D]">
                      <strong>{it.quantity}×</strong> {lang === 'bm' ? it.name_bm : it.name_en}
                    </span>
                    <span className="font-bold text-[#1B365D] tabular-nums">{formatRM(it.subtotal_sen)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-[#1B365D]/10 font-extrabold text-[#1B365D]">
                  <span>{c.subtotal}</span>
                  <span className="tabular-nums">{formatRM(confirmed.total_sen)}</span>
                </div>
              </div>

              {/* DuitNow QR Display */}
              {confirmed.payment_method === 'duitnow_qr' && (
                <div className="rounded-2xl bg-[#FFFDF9] border border-[#D46A84]/25 p-4 text-center space-y-3">
                  {confirmed.duitnow_qr_url ? (
                    <>
                      <p className="text-xs font-semibold text-[#1B365D]/80">{c.duitnowPrompt}</p>
                      <img
                        src={confirmed.duitnow_qr_url}
                        alt="Tiny Foody DuitNow QR"
                        className="w-52 h-52 object-contain mx-auto rounded-xl border border-[#1B365D]/10 bg-white p-2"
                      />
                    </>
                  ) : (
                    <p className="text-xs font-medium text-[#1B365D]/75">{c.duitnowNotUploaded}</p>
                  )}
                </div>
              )}

              <div className="space-y-2.5">
                <a
                  href={confirmed.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#0E2F1B] px-5 py-3.5 text-sm font-extrabold shadow-sm hover:brightness-95 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{c.sendWhatsApp}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCloseAll}
                  className="w-full rounded-full bg-[#1B365D] text-[#FCF7F2] px-5 py-3 text-sm font-bold hover:bg-[#132847] cursor-pointer"
                >
                  {c.backToShop}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-sm text-[#1B365D]/70 max-w-xs mx-auto">{c.cartEmpty}</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-2.5">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/10 p-3"
                  >
                    <img
                      src={product.image_url}
                      alt={lang === 'bm' ? product.name_bm : product.name_en}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#FBE9E7]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#1B365D] truncate">
                        {lang === 'bm' ? product.name_bm : product.name_en}
                      </div>
                      <div className="text-xs font-extrabold text-[#D46A84] tabular-nums">
                        {formatRM(product.price_sen * quantity)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        className="w-7 h-7 rounded-full bg-[#FCF7F2] border border-[#1B365D]/15 text-[#1B365D] flex items-center justify-center cursor-pointer"
                      >
                        {quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-[#B84A5E]" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-6 text-center text-xs font-extrabold tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        disabled={quantity >= product.stock}
                        className="w-7 h-7 rounded-full bg-[#1B365D] text-[#FCF7F2] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 1-Click Gift Note Add-on Upsell */}
              {giftCardProduct && !hasGiftCard && giftCardProduct.stock > 0 && (
                <button
                  type="button"
                  onClick={() => onAddProduct(giftCardProduct)}
                  className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[#FBE9E7]/80 border border-dashed border-[#D46A84]/50 p-3.5 text-left hover:bg-[#FBE9E7] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#D46A84] shrink-0" />
                    <span className="text-xs font-bold text-[#1B365D]">{c.addGiftCardPrompt}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#1B365D] text-[#FCF7F2] px-2.5 py-1 text-[11px] font-bold">
                    +RM2
                  </span>
                </button>
              )}

              {/* Checkout Form */}
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-[#1B365D]/10">
                <div>
                  <label className="block text-xs font-bold text-[#1B365D] mb-1">{c.checkoutName} *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sarah / Uncle Amir"
                    className="w-full rounded-xl bg-[#FFFDF9] border border-[#1B365D]/20 px-3.5 py-2.5 text-sm text-[#1B365D] focus:outline-none focus:border-[#1B365D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B365D] mb-1">{c.checkoutPhone}</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01X-XXXXXXX"
                    className="w-full rounded-xl bg-[#FFFDF9] border border-[#1B365D]/20 px-3.5 py-2.5 text-sm text-[#1B365D] focus:outline-none focus:border-[#1B365D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B365D] mb-1">{c.checkoutPickup}</label>
                  <select
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="w-full rounded-xl bg-[#FFFDF9] border border-[#1B365D]/20 px-3.5 py-2.5 text-sm text-[#1B365D] focus:outline-none focus:border-[#1B365D]"
                  >
                    {settings.pickup_slots_list.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B365D] mb-1.5">{c.checkoutPayment}</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('duitnow_qr')}
                      className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-bold cursor-pointer transition-all ${
                        paymentMethod === 'duitnow_qr'
                          ? 'border-[#1B365D] bg-[#1B365D] text-[#FCF7F2]'
                          : 'border-[#1B365D]/15 bg-[#FFFDF9] text-[#1B365D]'
                      }`}
                    >
                      <QrCode className="w-4 h-4" />
                      <span>{c.payDuitNow}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-bold cursor-pointer transition-all ${
                        paymentMethod === 'cash'
                          ? 'border-[#1B365D] bg-[#1B365D] text-[#FCF7F2]'
                          : 'border-[#1B365D]/15 bg-[#FFFDF9] text-[#1B365D]'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      <span>{c.payCash}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B365D] mb-1">{c.giftNoteLabel}</label>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder={c.giftNotePlaceholder}
                    className="w-full rounded-xl bg-[#FFFDF9] border border-[#1B365D]/20 px-3.5 py-2 text-sm text-[#1B365D] focus:outline-none focus:border-[#1B365D]"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-[#B84A5E]/10 border border-[#B84A5E]/30 px-3.5 py-2.5 text-xs font-semibold text-[#9E2E43]">
                    {error}
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {!confirmed && items.length > 0 && (
          <div className="p-5 bg-[#FFFDF9] border-t border-[#1B365D]/10 space-y-3">
            <div className="flex items-center justify-between text-base font-extrabold text-[#1B365D]">
              <span>{c.subtotal}</span>
              <span className="tabular-nums text-lg">{formatRM(totalSen)}</span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full rounded-full bg-[#1B365D] text-[#FCF7F2] py-3.5 text-sm font-extrabold shadow-md hover:bg-[#132847] disabled:opacity-60 active:scale-[0.99] transition-all cursor-pointer"
            >
              {submitting ? c.placingOrder : c.placeOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
