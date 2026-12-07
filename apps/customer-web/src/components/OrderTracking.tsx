import { CheckCircle2, Clock, FileText } from 'lucide-react';
import { Order, OrderStatus } from '@hc/shared-types';

interface OrderTrackingProps {
  order: Order;
  orders?: Order[];
  onSelectOrder?: (orderId: string) => void;
  onOpenReceipt: () => void;
  onBackToMenu: () => void;
}

const TIMELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Awaiting confirmation' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'PREPARING', label: 'Preparing' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { status: 'DELIVERED', label: 'Delivered' },
];

const STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  PENDING: 'Your order has been received and is awaiting restaurant confirmation.',
  CONFIRMED: 'The restaurant accepted your order and sent it to the kitchen.',
  PREPARING: 'Your food is being prepared. This page updates automatically.',
  READY_FOR_PICKUP: 'Your order is packed and waiting for our delivery partner.',
  OUT_FOR_DELIVERY: 'Our delivery partner has picked up your order and is on the way.',
  DELIVERED: 'Order delivered! Enjoy your meal from Hindustan Chicken.',
  REJECTED: 'Sorry, the restaurant could not accept this order.',
  CANCELLED: 'This order was cancelled.',
};

export function OrderTracking({
  order,
  orders = [],
  onSelectOrder,
  onOpenReceipt,
  onBackToMenu,
}: OrderTrackingProps) {
  // Handle case when order is undefined
  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6 text-center">
        <div className="bg-gray-50 rounded-2xl border border-gray-200 p-8 shadow-sm">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl text-gray-600 mb-2">Order Not Found</h3>
          <p className="text-gray-500 mb-6">
            The order you're looking for doesn't exist or hasn't loaded yet.
          </p>
          <button
            onClick={onBackToMenu}
            className="bg-[#111111] text-[#FFC107] font-bold px-6 py-3 rounded-xl cursor-pointer"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const effectiveStatus =
    order.status === 'READY_FOR_PICKUP' ? 'PREPARING' : order.status;
  const currentStepIdx = TIMELINE_STEPS.findIndex((s) => s.status === effectiveStatus);

  return (
    <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
      {orders.length > 1 && onSelectOrder && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {orders.map((o) => (
            <button
              key={o.id}
              onClick={() => onSelectOrder(o.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                o.id === order.id
                  ? 'bg-[#111111] text-[#FFC107] border-[#111111]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              #{o.id} • {o.status.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Order ID</p>
          <h1 className="font-display font-bold text-3xl text-[#111111] drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
            #{order.id}
          </h1>
        </div>
        <button
          onClick={onBackToMenu}
          className="text-xs font-semibold text-[#111111] underline cursor-pointer"
        >
          Back to Menu
        </button>
      </div>

      {/* Dark Current Status Card */}
      <div className="bg-[#111111] text-white rounded-2xl p-5 shadow-[0_14px_34px_rgba(0,0,0,0.22)] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFC107]">
            Current Status
          </span>
          <span
            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
              order.paymentStatus === 'PAID'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-[#FFC107]/20 text-[#FFC107]'
            }`}
          >
            {order.paymentMethod} • {order.paymentStatus}
          </span>
        </div>
        <div className="font-display font-bold text-3xl text-[#FFC107] uppercase tracking-wide drop-shadow">
          {order.status.replace(/_/g, ' ')}
        </div>
        <p className="text-sm text-white/75 leading-relaxed">
          {STATUS_DESCRIPTIONS[order.status]}
        </p>
      </div>

      {/* Vertical Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_8px_28px_rgba(0,0,0,0.08)] p-5 space-y-4">
        {TIMELINE_STEPS.map((step, index) => {
          const isCompleted = currentStepIdx > index;
          const isCurrent = currentStepIdx === index;

          return (
            <div key={step.status} className="flex items-center gap-3.5">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                  isCompleted
                    ? 'bg-[#111111] border-[#111111] text-[#FFC107]'
                    : isCurrent
                    ? 'bg-[#FFC107] border-[#111111] text-[#111111]'
                    : 'bg-white border-gray-300 text-transparent'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isCurrent ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : null}
              </div>
              <span
                className={`text-sm ${
                  isCurrent
                    ? 'font-bold text-[#111111]'
                    : isCompleted
                    ? 'font-medium text-[#111111]'
                    : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_8px_28px_rgba(0,0,0,0.08)] p-5 space-y-2.5">
        <h3 className="font-bold text-sm text-[#111111]">Order summary</h3>
        <div className="space-y-1.5 text-sm">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-gray-700">
              <span>
                {item.productName} ({item.variantName}) × {item.quantity}
              </span>
              <span className="font-medium">₹{item.lineTotal}</span>
            </div>
          ))}
          {order.deliveryFee > 0 && (
            <div className="flex justify-between text-gray-500 text-xs pt-1">
              <span>Delivery ({order.distanceKm} km)</span>
              <span>₹{order.deliveryFee}</span>
            </div>
          )}
        </div>
        <div className="border-t border-gray-100 pt-2.5 flex justify-between font-bold text-sm text-[#111111]">
          <span>
            Total • {order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Paid via Razorpay'}
          </span>
          <span>₹{order.grandTotal}</span>
        </div>
      </div>

      {/* View Receipt */}
      <button
        onClick={onOpenReceipt}
        className="w-full bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
      >
        <FileText className="w-4 h-4" />
        View Receipt
      </button>
    </div>
  );
}
