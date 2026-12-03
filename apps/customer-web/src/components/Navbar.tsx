import { MapPin, Search, ShoppingBag, Clock, Menu as MenuIcon } from 'lucide-react';
import { RestaurantSettings } from '@hc/shared-types';

interface NavbarProps {
  settings: RestaurantSettings;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  activeView: 'menu' | 'track';
  onNavigate: (view: 'menu' | 'track') => void;
}

export function Navbar({
  settings,
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  activeView,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-white/10 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand + Location */}
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={() => onNavigate('menu')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-lg flex items-center justify-center tracking-tight group-hover:scale-105 transition-transform">
              HC
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-wide text-[#FFC107] leading-none">
                HINDUSTAN CHICKEN
              </div>
              <div className="flex items-center gap-1 text-[11px] text-white/70 mt-0.5">
                <MapPin className="w-3 h-3 text-[#FFC107]" />
                <span className="truncate">Jewar, Uttar Pradesh</span>
              </div>
            </div>
          </button>

          {/* Status Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                settings.acceptOnlineOrders ? 'bg-emerald-400 animate-pulse' : 'bg-[#E53935]'
              }`}
            />
            <span className="text-white/90 font-medium">
              {settings.acceptOnlineOrders ? 'Open Now' : 'Orders Paused'}
            </span>
            <span className="text-white/40">•</span>
            <Clock className="w-3 h-3 text-white/60" />
            <span className="text-white/70">{settings.openingHours}</span>
          </div>
        </div>

        {/* Zomato-style Search Bar */}
        {activeView === 'menu' && (
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search for biryani, tandoori, rolls..."
              className="w-full bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-[#111111] placeholder:text-white/50 focus:placeholder:text-gray-400 pl-10 pr-4 py-2 rounded-xl text-sm outline-none transition-colors"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => onNavigate('menu')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer hidden sm:flex items-center gap-1.5 ${
              activeView === 'menu'
                ? 'text-[#FFC107] bg-white/10'
                : 'text-white/80 hover:text-white hover:bg-white/5'
            }`}
          >
            <MenuIcon className="w-4 h-4" />
            Menu
          </button>

          <button
            onClick={() => onNavigate('track')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeView === 'track'
                ? 'text-[#FFC107] bg-white/10'
                : 'text-white/80 hover:text-white hover:bg-white/5'
            }`}
          >
            Track Order
          </button>

          <button
            onClick={onOpenCart}
            className="flex items-center gap-2 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-semibold px-3.5 py-2 rounded-xl text-sm transition-all shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      {activeView === 'menu' && (
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search biryani, tandoori, rolls..."
              className="w-full bg-white/10 text-white placeholder:text-white/50 pl-10 pr-4 py-2 rounded-xl text-sm outline-none"
            />
          </div>
        </div>
      )}
    </header>
  );
}
