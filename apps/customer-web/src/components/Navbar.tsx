import { useState } from 'react';
import {
  MapPin,
  Search,
  ShoppingBag,
  Clock,
  Menu as MenuIcon,
  ChevronDown,
  X,
  Phone,
  ArrowRight,
} from 'lucide-react';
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
  onJumpToSection?: (section: 'popular' | 'menu') => void;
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
  onJumpToSection,
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMobileNav = (action: () => void) => {
    setIsMobileMenuOpen(false);
    action();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white text-[#111111] border-b border-gray-200 shadow-[0_2px_12px_rgba(0,0,0,0.05)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5">
          {/* Brand + Location */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <button
              onClick={() => onNavigate('menu')}
              className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
            >
              <div className="w-9 h-9 rounded-full bg-[#111111] text-[#FFC107] font-display font-bold text-lg flex items-center justify-center tracking-tight group-hover:scale-105 transition-transform shadow-sm">
                HC
              </div>
              <span className="hidden sm:inline font-display font-bold text-xl tracking-tight text-[#111111] uppercase">
                Hindustan Chicken
              </span>
            </button>

            {/* Zomato-style Location Selector */}
            <button
              onClick={onOpenLocation}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer max-w-[165px] sm:max-w-[230px] ${
                userLocation.isServiceable
                  ? 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-[#111111]'
                  : 'bg-red-50 hover:bg-red-100 border-red-200 text-[#E53935]'
              }`}
              title="Change or detect GPS location"
            >
              <MapPin
                className={`w-3.5 h-3.5 shrink-0 ${
                  userLocation.isServiceable ? 'text-[#E53935]' : 'text-[#E53935]'
                }`}
              />
              <span className="truncate font-semibold">{userLocation.label}</span>
              {!userLocation.isServiceable && (
                <span className="bg-[#E53935] text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0">
                  N/A
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            </button>
          </div>

          {/* Desktop Search Bar */}
          {activeView === 'menu' && (
            <div className="hidden md:flex flex-1 max-w-sm relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search biryani, tandoori, rolls..."
                className="w-full bg-gray-100/80 hover:bg-gray-100 focus:bg-white text-[#111111] placeholder:text-gray-400 pl-10 pr-4 py-2 rounded-xl text-sm border border-transparent focus:border-gray-300 outline-none transition-all"
              />
            </div>
          )}

          {/* Actions + Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('track')}
              className={`hidden md:block px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeView === 'track'
                  ? 'text-[#111111] bg-gray-100'
                  : 'text-gray-600 hover:text-[#111111] hover:bg-gray-50'
              }`}
            >
              Track Order
            </button>

            <button
              onClick={onOpenCart}
              className="flex items-center gap-1.5 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cartCount})</span>
            </button>

            {/* Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-[#111111] cursor-pointer"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {activeView === 'menu' && (
          <div className="md:hidden px-4 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search biryani, tandoori, rolls..."
                className="w-full bg-gray-100 text-[#111111] placeholder:text-gray-400 pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
              />
            </div>
          </div>
        )}
      </header>

      {/* Full-Screen Right-to-Left Hamburger Drawer */}
      <div
        className={`fixed inset-0 z-50 bg-[#111111] text-white flex flex-col transition-transform duration-300 ease-out ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Top Bar */}
        <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-lg flex items-center justify-center">
              HC
            </div>
            <span className="font-display font-bold text-lg tracking-wide text-[#FFC107] uppercase">
              Hindustan Chicken
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            {/* Location Box */}
            <button
              onClick={() => handleMobileNav(onOpenLocation)}
              className="w-full bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <MapPin
                  className={`w-5 h-5 shrink-0 ${
                    userLocation.isServiceable ? 'text-[#FFC107]' : 'text-[#E53935]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-white/60">
                    Delivery Location
                  </div>
                  <div className="font-semibold text-sm truncate">{userLocation.label}</div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#FFC107] shrink-0 ml-2">Change</span>
            </button>

            {/* Primary Links */}
            <nav className="space-y-2">
              <button
                onClick={() =>
                  handleMobileNav(() => {
                    onNavigate('menu');
                    onJumpToSection?.('menu');
                  })
                }
                className="w-full flex items-center justify-between py-3.5 border-b border-white/10 font-display font-bold text-2xl uppercase tracking-wide text-left hover:text-[#FFC107] cursor-pointer"
              >
                <span>Order Menu</span>
                <ArrowRight className="w-5 h-5 text-[#FFC107]" />
              </button>

              <button
                onClick={() =>
                  handleMobileNav(() => {
                    onNavigate('menu');
                    onJumpToSection?.('popular');
                  })
                }
                className="w-full flex items-center justify-between py-3.5 border-b border-white/10 font-display font-bold text-2xl uppercase tracking-wide text-left hover:text-[#FFC107] cursor-pointer"
              >
                <span>Recommended</span>
                <ArrowRight className="w-5 h-5 text-[#FFC107]" />
              </button>

              <button
                onClick={() => handleMobileNav(() => onNavigate('track'))}
                className="w-full flex items-center justify-between py-3.5 border-b border-white/10 font-display font-bold text-2xl uppercase tracking-wide text-left hover:text-[#FFC107] cursor-pointer"
              >
                <span>Track Order</span>
                <ArrowRight className="w-5 h-5 text-[#FFC107]" />
              </button>

              <button
                onClick={() => handleMobileNav(onOpenCart)}
                className="w-full flex items-center justify-between py-3.5 border-b border-white/10 font-display font-bold text-2xl uppercase tracking-wide text-left text-[#FFC107] cursor-pointer"
              >
                <span>Your Cart ({cartCount})</span>
                <ShoppingBag className="w-5 h-5" />
              </button>
            </nav>
          </div>

          {/* Restaurant Details Footer inside Drawer */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2 text-xs text-white/75">
            <div className="flex items-center gap-2 text-white font-semibold">
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.acceptOnlineOrders ? 'bg-emerald-400' : 'bg-[#E53935]'
                }`}
              />
              {settings.acceptOnlineOrders ? 'Kitchen Open for Delivery' : 'Online Orders Paused'}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#FFC107]" />
              <span>{settings.openingHours}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#FFC107]" />
              <span>{settings.phone}</span>
            </div>
            <p className="text-white/50 pt-1">{settings.address}</p>
          </div>
        </div>
      </div>
    </>
  );
}
