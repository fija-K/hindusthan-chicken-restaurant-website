import { useState } from 'react';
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
  const [imgLoaded, setImgLoaded] = useState(false);
  const defaultVariant = product.variants.find((v) => v.isDefault) || product.variants[0];
  const canOrder = product.isAvailable && onlineOrderingEnabled;

  return (
    <div
      onClick={() => onSelect(product)}
      className={`bg-white rounded-2xl border border-gray-100 hover:border-[#FFC107]/70 overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.08)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.14)] transition-all duration-300 flex flex-col justify-between cursor-pointer ${
        !product.isAvailable ? 'opacity-75' : ''
      }`}
    >
      {/* Image + Shimmer Loader + Badges */}
      <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
        {!imgLoaded && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse" />
        )}
        <img
          src={product.imageUrl}
          alt={product.name}
          onLoad={() => setImgLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          } ${canOrder ? 'hover:scale-105' : 'grayscale-[40%]'}`}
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

        {/* Bottom-right Rating Pill */}
        <div className="absolute bottom-3 right-3 bg-emerald-700 text-white text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="w-3 h-3 fill-white" />
        </div>

        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-[#E53935] text-white font-display font-bold tracking-wider uppercase px-3 py-1 rounded-lg text-sm shadow">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg uppercase tracking-tight text-[#111111] leading-snug drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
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
            </div>
          </div>

          <button
            disabled={!canOrder}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1 transition-all cursor-pointer ${
              !canOrder
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : cartQuantity > 0
                ? 'bg-[#111111] text-[#FFC107] hover:bg-black shadow-sm'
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
