import { Plus, Star, X, Search } from 'lucide-react';
import { Category, Product } from '@hc/shared-types';

interface SearchOverlayProps {
  query: string;
  products: Product[];
  categories: Category[];
  onlineOrderingEnabled: boolean;
  onSelectProduct: (product: Product) => void;
  onClearSearch: () => void;
}

export function SearchOverlay({
  query,
  products,
  categories,
  onlineOrderingEnabled,
  onSelectProduct,
  onClearSearch,
}: SearchOverlayProps) {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const matchingCategoryIds = new Set(
    categories
      .filter((c) => c.name.toLowerCase().includes(q))
      .map((c) => c.id)
  );

  const directMatches = products.filter(
    (p) =>
      p.isActive &&
      (p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        matchingCategoryIds.has(p.categoryId))
  );

  // Related items (e.g. from same category or bestsellers not already in directMatches)
  const directIds = new Set(directMatches.map((p) => p.id));
  const relatedCategories = new Set(directMatches.map((p) => p.categoryId));
  const relatedItems = products
    .filter(
      (p) =>
        p.isActive &&
        !directIds.has(p.id) &&
        (relatedCategories.has(p.categoryId) || p.isBestseller)
    )
    .slice(0, 3);

  const renderRow = (product: Product) => {
    const defaultVariant =
      product.variants.find((v) => v.isDefault) || product.variants[0];
    const canOrder = product.isAvailable && onlineOrderingEnabled;
    const categoryName =
      categories.find((c) => c.id === product.categoryId)?.name || '';

    return (
      <div
        key={product.id}
        onClick={() => {
          if (canOrder) {
            onSelectProduct(product);
            onClearSearch();
          }
        }}
        className={`flex items-center justify-between gap-3 p-3 rounded-2xl border border-gray-100 hover:border-[#FFC107] bg-white hover:bg-gray-50/70 transition-all ${
          canOrder ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-xs"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-3 h-3 rounded-xs border flex items-center justify-center shrink-0 ${
                  product.isVeg ? 'border-emerald-600' : 'border-[#E53935]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.isVeg ? 'bg-emerald-600' : 'bg-[#E53935]'
                  }`}
                />
              </span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase truncate">
                {categoryName}
              </span>
            </div>
            <h4 className="font-bold text-sm sm:text-base text-[#111111] truncate">
              {product.name}
            </h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-xs sm:text-sm text-[#111111]">
                ₹{defaultVariant.price}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                {product.rating.toFixed(1)}
                <Star className="w-2.5 h-2.5 fill-emerald-700" />
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!canOrder}
          onClick={(e) => {
            e.stopPropagation();
            if (canOrder) {
              onSelectProduct(product);
              onClearSearch();
            }
          }}
          className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1 shrink-0 transition-all cursor-pointer ${
            canOrder
              ? 'bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] shadow-xs'
              : 'bg-gray-100 text-gray-400'
          }`}
        >
          {product.isAvailable ? (
            <>
              <Plus className="w-3.5 h-3.5" />
              Add
            </>
          ) : (
            'Sold Out'
          )}
        </button>
      </div>
    );
  };

  return (
    <div
      onClick={onClearSearch}
      className="fixed inset-x-0 top-[116px] md:top-16 bottom-0 z-40 bg-black/45 backdrop-blur-xs flex justify-center items-start p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.3)] border border-gray-200 overflow-hidden max-h-[80vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
            <Search className="w-4 h-4 text-gray-400" />
            <span>
              Results for <span className="font-bold">“{query}”</span> ({directMatches.length})
            </span>
          </div>
          <button
            onClick={onClearSearch}
            className="w-8 h-8 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
            aria-label="Close search results"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
          {directMatches.length > 0 ? (
            <div className="space-y-2.5">{directMatches.map(renderRow)}</div>
          ) : (
            <div className="text-center py-6">
              <p className="font-bold text-base text-[#111111]">
                No exact match for “{query}”
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try searching for biryani, tandoori, tikka, roll, or naan.
              </p>
            </div>
          )}

          {relatedItems.length > 0 && (
            <div className="pt-3 border-t border-gray-100 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                You might also like
              </p>
              <div className="space-y-2.5">{relatedItems.map(renderRow)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
