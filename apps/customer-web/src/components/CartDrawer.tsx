import { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, MapPin, ShieldCheck, Banknote, CreditCard, AlertCircle } from 'lucide-react';
import {
  CartItem,
  DeliverySettings,
  PaymentMethod,
  RestaurantSettings,
} from '@hc/shared-types';
import { UserLocation } from '../utils/location';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  userLocation: UserLocation;
  restaurantSettings: RestaurantSettings;
  deliverySettings: DeliverySettings;
  onClose: () => void;
  onOpenLocation: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    distanceKm: number;
    paymentMethod: PaymentMethod;
    subtotal: number;
    deliveryFee: number;
    grandTotal: number;
  }) => void;
}

export function CartDrawer({
  isOpen,
  items,
  userLocation,
  restaurantSettings,
  deliverySettings,
  onClose,
  onOpenLocation,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [distanceKm, setDistanceKm] = useState(userLocation.distanceKm);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    restaurantSettings.codEnabled ? 'COD' : 'RAZORPAY'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    setDistanceKm(userLocation.distanceKm);
  }, [userLocation.distanceKm]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => {
    const addonsSum = item.selectedAddons.reduce((a, b) => a + b.price, 0);
    return sum + (item.variant.price + addonsSum) * item.quantity;
  }, 0);

  // Estimated delivery fee matching brief's configurable rule
  const isOutOfRadius = distanceKm > deliverySettings.maxDeliveryRadiusKm;
  const qualifiesForFree =
    subtotal >= deliverySettings.freeDeliveryMinOrder &&
    distanceKm <= deliverySettings.freeDeliveryRadiusKm;

  let estimatedDeliveryFee = 0;
  if (!qualifiesForFree && restaurantSettings.deliveryEnabled && items.length > 0) {
    if (deliverySettings.chargeRule === 'ALL_KM') {
      estimatedDeliveryFee = Math.round(distanceKm * deliverySettings.perKmCharge);
    } else {
      const chargeableKm = Math.max(0, distanceKm - deliverySettings.freeDeliveryRadiusKm);
      estimatedDeliveryFee = Math.round(chargeableKm * deliverySettings.perKmCharge);
    }
  }

  const grandTotal = subtotal + estimatedDeliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantSettings.acceptOnlineOrders) {
      setError('Restaurant is currently not accepting online orders.');
      return;
    }
    if (isOutOfRadius) {
      setError(`Delivery is currently limited to ${deliverySettings.maxDeliveryRadiusKm} km.`);
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setError('Please enter your name, phone number, and delivery address.');
      return;
    }
    setError('');
    onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      distanceKm,
      paymentMethod,
      subtotal,
      deliveryFee: estimatedDeliveryFee,
      grandTotal,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end">
      <div className="bg-[#FFF9EB] w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl uppercase tracking-wide text-[#FFC107]">
              Your Cart &amp; Checkout
            </h2>
            <p className="text-xs text-white/65">{items.length} item group(s) selected</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#FFC107]/20 flex items-center justify-center text-2xl mb-3">
              🍗
            </div>
            <h3 className="font-display font-bold text-xl uppercase">Your cart is empty</h3>
            <p className="text-sm text-gray-500 mt-1">
              Add freshly prepared biryani, tandoori, or rolls from the menu.
            </p>
            <button
              onClick={onClose}
              className="mt-5 bg-[#111111] text-[#FFC107] font-semibold px-5 py-2.5 rounded-xl text-sm cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Cart Items */}
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
              {items.map((item) => {
                const unitPrice =
                  item.variant.price +
                  item.selectedAddons.reduce((s, a) => s + a.price, 0);
                return (
                  <div key={item.cartItemId} className="p-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-[#111111]">{item.product.name}</p>
                      <p className="text-xs text-gray-500">{item.variant.name}</p>
                      {item.selectedAddons.length > 0 && (
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          + {item.selectedAddons.map((a) => a.name).join(', ')}
                        </p>
                      )}
                      {item.notes && (
                        <p className="text-[11px] italic text-amber-700 mt-0.5">“{item.notes}”</p>
                      )}
                      <p className="text-sm font-bold text-[#111111] mt-1">
                        ₹{unitPrice * item.quantity}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-gray-200 rounded-lg bg-[#FFF9EB]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, -1)}
                          className="p-1.5 hover:bg-amber-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, 1)}
                          className="p-1.5 hover:bg-amber-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        className="text-gray-400 hover:text-[#E53935] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Delivery Details */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold uppercase text-sm tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#FFC107]" />
                  Delivery Details
                </h3>
                <button
                  type="button"
                  onClick={onOpenLocation}
                  className="text-xs font-bold text-[#111111] underline cursor-pointer"
                >
                  Change GPS ({userLocation.label.split(',')[0]})
                </button>
              </div>
              {!userLocation.isServiceable && (
                <div className="bg-red-50 border border-red-200 text-[#E53935] text-xs p-3 rounded-xl font-medium">
                  Service not available in <strong>{userLocation.label}</strong> ({distanceKm} km away). Delivery is only available in Jewar (within {deliverySettings.maxDeliveryRadiusKm} km).
                </div>
              )}
              <input
                type="text"
                placeholder="Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#111111]"
              />
              <input
                type="tel"
                placeholder="Mobile Number (e.g., +91 98...) *"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#111111]"
              />
              <textarea
                rows={2}
                placeholder="House / Street / Landmark in Jewar *"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#111111]"
              />

              {/* Distance Preview Slider (simulating Google Maps Routes API estimate) */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                  <span>Estimated Driving Distance</span>
                  <span className="font-bold text-[#111111]">{distanceKm.toFixed(1)} km</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(parseFloat(e.target.value))}
                  className="w-full accent-[#111111]"
                />
                {isOutOfRadius && (
                  <p className="text-xs text-[#E53935] font-medium mt-1">
                    Outside maximum delivery radius ({deliverySettings.maxDeliveryRadiusKm} km).
                  </p>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2.5">
              <h3 className="font-display font-bold uppercase text-sm tracking-wider">
                Payment Method
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {restaurantSettings.codEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'border-[#111111] bg-[#FFF9EB]'
                        : 'border-gray-200'
                    }`}
                  >
                    <Banknote className="w-4 h-4 mb-1 text-[#111111]" />
                    <div className="text-xs font-bold">Cash on Delivery</div>
                    <div className="text-[11px] text-gray-500">Pay at doorstep</div>
                  </button>
                )}
                {restaurantSettings.razorpayEnabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'RAZORPAY'
                        ? 'border-[#111111] bg-[#FFF9EB]'
                        : 'border-gray-200'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mb-1 text-[#111111]" />
                    <div className="text-xs font-bold">Razorpay Online</div>
                    <div className="text-[11px] text-gray-500">UPI / Card / Netbanking</div>
                  </button>
                )}
              </div>
            </div>

            {/* Bill Summary */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Estimated Delivery Fee</span>
                <span>
                  {estimatedDeliveryFee === 0 ? (
                    <span className="text-emerald-600 font-semibold">FREE</span>
                  ) : (
                    `₹${estimatedDeliveryFee}`
                  )}
                </span>
              </div>
              <div className="border-t border-dashed border-gray-200 pt-2 flex justify-between font-bold text-base text-[#111111]">
                <span>Estimated Total</span>
                <span>₹{grandTotal}</span>
              </div>
              <div className="flex items-start gap-1.5 text-[11px] text-gray-500 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Final bill &amp; road distance are verified by the backend before order confirmation.
                </span>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-[#E53935] text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!restaurantSettings.acceptOnlineOrders || isOutOfRadius}
              className="w-full bg-[#111111] hover:bg-black disabled:bg-gray-300 text-[#FFC107] disabled:text-gray-500 font-bold py-3.5 rounded-xl text-sm shadow-md transition-all cursor-pointer"
            >
              {paymentMethod === 'RAZORPAY'
                ? `Pay ₹${grandTotal} with Razorpay`
                : `Place Order (COD) • ₹${grandTotal}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
