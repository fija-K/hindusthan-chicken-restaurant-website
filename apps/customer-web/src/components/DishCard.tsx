import { Plus, Star, Clock } from 'lucide-react';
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
      className={`bg-white rounded-2xl border border-[#111111]/10 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
        !product.isAvailable ? 'opacity-75' : ''
      }`}
    >
      {/* Image + Badges */}
      <div className="relative aspect-[16/10] bg-amber-50 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            canOrder ? 'hover:scale-105' : 'grayscale-[40%]'
          }`}
        />

        {/* Top-left Veg/Non-Veg + Bestseller */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <div
            className="w-5 h-5 rounded bg-white/95 shadow flex items-center justify-center border border-gray-200"
            title={product.isVeg ? 'Veg' : 'Non-Veg'}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                product.isVeg ? 'bg-emerald-600' : 'bg-[#E53935]'
              }`}
            />
          </div>
          {product.isBestseller && (
            <span className="bg-[#111111] text-[#FFC107] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow">
              Bestseller
            </span>
          )}
        </div>

        {/* Bottom-right Rating Pill (Zomato style) */}
        <div className="absolute bottom-3 right-3 bg-emerald-700 text-white text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="w-3 h-3 fill-white" />
        </div>

        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span className="bg-[#E53935] text-white font-display font-bold tracking-wider uppercase px-3 py-1 rounded-lg text-sm shadow">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-bold text-lg uppercase tracking-tight text-[#111111] leading-snug">
              {product.name}
            </h3>
          </div>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#111111]">
              ₹{defaultVariant.price}
              {product.variants.length > 1 && (
                <span className="text-[11px] font-normal text-gray-500 ml-1">onwards</span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-gray-400">
              <Clock className="w-3 h-3" />
              <span>{product.prepTimeMins} mins</span>
              {product.variants.length > 1 && <span>• Customizable</span>}
            </div>
          </div>

          <button
            disabled={!canOrder}
            onClick={() => onSelect(product)}
            className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1 transition-all cursor-pointer ${
              !canOrder
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : cartQuantity > 0
                ? 'bg-[#111111] text-[#FFC107] hover:bg-black'
                : 'bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] shadow-sm'
            }`}
          >
            {!product.isAvailable ? (
              'Unavailable'
            ) : cartQuantity > 0 ? (
              <>
                <Plus className="w-4 h-4" />
                Add ({cartQuantity})
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
