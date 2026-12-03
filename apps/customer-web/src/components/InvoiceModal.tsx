import { Download, Share2, X } from 'lucide-react';
import { Order, RestaurantSettings } from '@hc/shared-types';

interface InvoiceModalProps {
  order: Order;
  settings: RestaurantSettings;
  onClose: () => void;
}

export function InvoiceModal({ order, settings, onClose }: InvoiceModalProps) {
  const isFinal = order.status === 'DELIVERED' || order.paymentStatus === 'PAID';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md space-y-3 my-auto">
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-200">
          {/* Dark Header */}
          <div className="bg-[#111111] text-white p-6 text-center relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-12 h-12 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-xl flex items-center justify-center mx-auto mb-2">
              HC
            </div>
            <h2 className="font-display font-bold text-2xl tracking-wide text-[#FFC107] uppercase">
              {settings.name}
            </h2>
            <p className="text-xs text-white/70 mt-1">
              {settings.address} • {settings.phone}
            </p>
          </div>

          {/* Invoice Body */}
          <div className="p-6 space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl uppercase">INVOICE</h3>
              <span className="bg-[#FFC107] text-[#111111] text-[10px] font-bold uppercase px-2.5 py-1 rounded-full">
                {isFinal ? 'FINAL' : 'PRELIMINARY'}
              </span>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice no.</span>
                <span className="font-semibold">{order.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Order ID</span>
                <span className="font-semibold">#{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date and time</span>
                <span className="font-semibold">
                  {new Date(order.createdAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-3">
              <p className="font-bold text-xs text-gray-800 mb-1">Customer</p>
              <p className="text-xs text-gray-600">
                {order.customerName} • {order.customerPhone}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{order.deliveryAddress}</p>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-3 space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-800">
                <span>Item</span>
                <span>Qty • Amount</span>
              </div>
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs text-gray-700">
                  <span className="pr-2">
                    {item.productName} ({item.variantName})
                  </span>
                  <span className="shrink-0 font-medium">
                    {item.quantity} • ₹{item.lineTotal}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-200 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery charges</span>
                <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="font-display font-bold text-lg uppercase">GRAND TOTAL</span>
                <span className="font-display font-bold text-2xl">₹{order.grandTotal}</span>
              </div>
              <div className="flex justify-between text-gray-600 pt-1">
                <span>Payment</span>
                <span>
                  {order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay'} (
                  {order.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Order status</span>
                <span className="capitalize">{order.status.replace(/_/g, ' ').toLowerCase()}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#FFC107] text-[#111111] text-center py-2.5 text-xs font-bold">
            Thank you for ordering with Hindustan Chicken
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="bg-[#111111] text-[#FFC107] font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Save / Print
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `Hindustan Chicken Invoice ${order.invoiceNo}`,
                  text: `Order #${order.id} — Total ₹${order.grandTotal}`,
                });
              }
            }}
            className="bg-white border border-gray-300 text-[#111111] font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
