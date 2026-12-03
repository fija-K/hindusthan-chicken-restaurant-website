import { MapPin, Search, ShoppingBag, Clock, Menu as MenuIcon, ChevronDown } from 'lucide-react';
import { RestaurantSettings } from '@hc/shared-types';
import { UserLocation } from '../utils/location';

interface NavbarProps {
  settings: RestaurantSettings;
  userLocation: UserLocation;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenLocation: () => void;
  activeView: 'menu' | 'track';
  onNavigate: (view: 'menu' | 'track') => void;
}

export function Navbar({
  settings,
  userLocation,
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenLocation,
  activeView,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-white/10 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand + Location */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={() => onNavigate('menu')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-lg flex items-center justify-center tracking-tight group-hover:scale-105 transition-transform">
              HC
            </div>
            <div className="hidden sm:block">
              <div className="font-display font-bold text-lg tracking-wide text-[#FFC107] leading-none">
                HINDUSTAN CHICKEN
              </div>
              <div className="text-[11px] text-white/60 mt-0.5">Jewar, Uttar Pradesh</div>
            </div>
          </button>

          {/* Clickable GPS Location Pill */}
          <button
            onClick={onOpenLocation}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer max-w-[190px] sm:max-w-[230px] ${
              userLocation.isServiceable
                ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                : 'bg-[#E53935]/20 hover:bg-[#E53935]/30 border-[#E53935]/50 text-red-200'
            }`}
            title="Change or detect GPS location"
          >
            <MapPin
              className={`w-3.5 h-3.5 shrink-0 ${
                userLocation.isServiceable ? 'text-[#FFC107]' : 'text-[#E53935]'
              }`}
            />
            <span className="truncate font-medium">{userLocation.label}</span>
            {!userLocation.isServiceable && (
              <span className="bg-[#E53935] text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0">
                N/A
              </span>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-white/60 shrink-0" />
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
