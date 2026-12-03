import { useState } from 'react';
import { X, Check, Minus, Plus, Star, Clock } from 'lucide-react';
import { Addon, Product, ProductVariant } from '@hc/shared-types';

interface DishModalProps {
  product: Product;
  onlineOrderingEnabled?: boolean;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    selectedAddons: Addon[],
    quantity: number,
    notes: string
  ) => void;
}

export function DishModal({
  product,
  onlineOrderingEnabled = true,
  onClose,
  onAddToCart,
}: DishModalProps) {
  const canOrder = product.isAvailable && onlineOrderingEnabled;
  const defaultVariant = product.variants.find((v) => v.isDefault) || product.variants[0];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(defaultVariant);
  const [selectedAddons, setSelectedAddons] = useState<Addon[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const toggleAddon = (addon: Addon, maxSelect: number) => {
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => a.id === addon.id);
      if (exists) return prev.filter((a) => a.id !== addon.id);
      if (prev.length >= maxSelect) return [...prev.slice(1), addon];
      return [...prev, addon];
    });
  };

  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = selectedVariant.price + addonsTotal;
  const lineTotal = unitPrice * quantity;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header Image */}
        <div className="relative h-44 sm:h-52 shrink-0 bg-gray-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 bg-emerald-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                {product.rating.toFixed(1)}
                <Star className="w-3 h-3 fill-white" />
              </span>
              <span className="text-[11px] text-white/80">({product.ratingCount} ratings)</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-white/80 ml-auto">
                <Clock className="w-3 h-3 text-[#FFC107]" />
                {product.prepTimeMins} mins
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl uppercase tracking-wide">
              {product.name}
            </h2>
            <p className="text-xs text-white/85 mt-0.5 leading-relaxed">{product.description}</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Variants */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-display font-bold uppercase text-sm tracking-wider text-[#111111]">
                Choose Portion / Variant
              </h3>
              <span className="text-[11px] bg-[#FFF9EB] text-[#111111] border border-[#FFC107] px-2 py-0.5 rounded font-semibold">
                Required
              </span>
            </div>
            <div className="space-y-2">
              {product.variants.map((variant) => {
                const active = selectedVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#111111] bg-[#FFF9EB]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          active ? 'border-[#111111] bg-[#FFC107]' : 'border-gray-300'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />}
                      </span>
                      <span className="text-sm font-medium text-[#111111]">{variant.name}</span>
                    </div>
                    <span className="text-sm font-bold text-[#111111]">₹{variant.price}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add-on Groups */}
          {product.addonGroups.map((group) => (
            <div key={group.id}>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display font-bold uppercase text-sm tracking-wider text-[#111111]">
                  {group.name}
                </h3>
                <span className="text-[11px] text-gray-500">Optional (up to {group.maxSelect})</span>
              </div>
              <div className="space-y-2">
                {group.addons.map((addon) => {
                  const checked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon, group.maxSelect)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        checked
                          ? 'border-[#111111] bg-[#FFF9EB]'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            checked
                              ? 'border-[#111111] bg-[#111111] text-[#FFC107]'
                              : 'border-gray-300'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="text-sm text-[#111111]">{addon.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">+₹{addon.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Cooking Instructions */}
          <div>
            <label className="block font-display font-bold uppercase text-sm tracking-wider text-[#111111] mb-1.5">
              Cooking Instructions (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Make it extra spicy, less oil..."
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]"
            />
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-gray-100 bg-white flex items-center gap-3">
          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2.5 hover:bg-gray-100 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-bold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2.5 hover:bg-gray-100 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!canOrder}
            onClick={() => {
              onAddToCart(product, selectedVariant, selectedAddons, quantity, notes);
              onClose();
            }}
            className="flex-1 bg-[#FFC107] hover:bg-[#ffb300] disabled:bg-gray-200 disabled:text-gray-500 text-[#111111] font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-between shadow-sm cursor-pointer disabled:cursor-not-allowed"
          >
            <span>
              {!product.isAvailable
                ? 'Currently Sold Out'
                : !onlineOrderingEnabled
                ? 'Ordering Paused'
                : 'Add Item to Cart'}
            </span>
            <span>₹{lineTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
