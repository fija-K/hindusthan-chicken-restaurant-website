import { Plus, Star } from 'lucide-react';
import { Product } from '@hc/shared-types';

interface DishCardProps {
  product: Product;
  cartQuantity: number;
  onlineOrderingEnabled: boolean;
  onSelect: (product: Product) => void;
}

export function DishCard({
  product,
  cartQuantity,
  onlineOrderingEnabled,
  onSelect,
}: DishCardProps) {
  const defaultVariant = product.variants.find((v) => v.isDefault) || product.variants[0];
  const canOrder = product.isAvailable && onlineOrderingEnabled;

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-100 hover:border-[#FFC107]/70 p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.12)] transition-all duration-300 flex items-start justify-between gap-4 group ${
        !product.isAvailable ? 'opacity-70' : ''
      }`}
    >
      {/* Left Details */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2">
          <div
            className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
              product.isVeg ? 'border-emerald-600' : 'border-[#E53935]'
            }`}
            title={product.isVeg ? 'Veg' : 'Non-Veg'}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                product.isVeg ? 'bg-emerald-600' : 'bg-[#E53935]'
              }`}
            />
          </div>
          {product.isBestseller && (
            <span className="bg-red-50 text-[#E53935] border border-red-200/70 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
              ★ Bestseller
            </span>
          )}
        </div>

        <h3 className="font-bold text-base sm:text-lg text-[#111111] leading-snug group-hover:text-black">
          {product.name}
        </h3>

        <div className="flex items-center gap-2.5">
          <span className="font-bold text-sm sm:text-base text-[#111111]">
            ₹{defaultVariant.price}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
            {product.rating.toFixed(1)}
            <Star className="w-2.5 h-2.5 fill-emerald-700" />
          </span>
          <span className="text-[11px] text-gray-400">({product.ratingCount})</span>
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed pt-0.5">
          {product.description}
        </p>
      </div>

      {/* Right Photo + Overlapping Zomato ADD Button */}
      <div className="relative shrink-0 w-28 sm:w-32 pb-3.5">
        <div className="w-28 h-24 sm:w-32 sm:h-28 rounded-2xl overflow-hidden bg-gray-100 shadow-md">
          <img
            src={product.imageUrl}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              canOrder ? 'group-hover:scale-105' : 'grayscale'
            }`}
          />
        </div>

        <div className="absolute inset-x-2 bottom-0 flex flex-col items-center">
          <button
            disabled={!canOrder}
            onClick={() => onSelect(product)}
            className={`w-full py-1.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1 shadow-[0_6px_16px_rgba(0,0,0,0.14)] border transition-all cursor-pointer ${
              !canOrder
                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                : cartQuantity > 0
                ? 'bg-[#111111] border-[#111111] text-[#FFC107]'
                : 'bg-white hover:bg-[#FFC107] border-[#FFC107] text-[#111111] hover:-translate-y-0.5'
            }`}
          >
            {!product.isAvailable ? (
              'Sold Out'
            ) : cartQuantity > 0 ? (
              <>
                <Plus className="w-3.5 h-3.5" />
                Added ({cartQuantity})
              </>
            ) : (
              <>
                ADD
                <Plus className="w-3.5 h-3.5 text-[#E53935]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
