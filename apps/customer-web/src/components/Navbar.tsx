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
  Loader2,
} from 'lucide-react';
import { RestaurantSettings } from '@hc/shared-types';
import { UserLocation } from '../utils/location';
import { CustomerProfile } from './WelcomeLogin';

interface NavbarProps {
  settings: RestaurantSettings;
  customer: CustomerProfile | null;
  userLocation: UserLocation;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenLocation: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  activeView: 'menu' | 'track';
  onNavigate: (view: 'menu' | 'track') => void;
  onJumpToSection?: (section: 'popular' | 'menu' | 'how') => void;
}

export function Navbar({
  settings,
  customer,
  userLocation,
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenLocation,
  onOpenLogin,
  onLogout,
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
      <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5">
          {/* Brand + Location */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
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
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer max-w-[165px] sm:max-w-[220px] ${
                userLocation.isServiceable
                  ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                  : 'bg-[#E53935]/20 hover:bg-[#E53935]/30 border-[#E53935]/50 text-red-200'
              }`}
              title="Change or detect GPS location"
            >
              {userLocation.label === 'Detecting location...' ? (
                <Loader2 className="w-3.5 h-3.5 shrink-0 text-[#FFC107] animate-spin" />
              ) : (
                <MapPin
                  className={`w-3.5 h-3.5 shrink-0 ${
                    userLocation.isServiceable ? 'text-[#FFC107]' : 'text-[#E53935]'
                  }`}
                />
              )}
              <span className="truncate font-medium">{userLocation.label}</span>
              {!userLocation.isServiceable && (
                <span className="bg-[#E53935] text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0">
                  N/A
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-white/60 shrink-0" />
            </button>
          </div>

          {/* Desktop Search Bar */}
          {activeView === 'menu' && (
            <div className="hidden md:flex flex-1 max-w-md relative group">
              <Search className="w-4 h-4 text-gray-400 group-focus-within:text-gray-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for biryani, tandoori, rolls..."
                className="w-full bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-[#111111] placeholder:text-white/50 focus:placeholder:text-gray-400 pl-10 pr-9 py-2 rounded-xl text-sm outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Actions + Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('track')}
              className={`hidden md:block px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeView === 'track'
                  ? 'text-[#FFC107] bg-white/10'
                  : 'text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              Track Order
            </button>

            {customer ? (
              <button
                onClick={onLogout}
                title="Click to sign out"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span>Hi, {customer.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                onClick={onOpenLogin}
                className="hidden md:block px-3 py-1.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}

            <button
              onClick={onOpenCart}
              className="flex items-center gap-1.5 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cartCount})</span>
            </button>

            {/* Mobile-only Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {activeView === 'menu' && (
          <div className="md:hidden px-4 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search biryani, tandoori, rolls..."
                className="w-full bg-white/10 text-white placeholder:text-white/50 pl-10 pr-9 py-2.5 rounded-xl text-sm outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Full-Screen Right-to-Left Mobile Hamburger Drawer */}
      <div
        className={`md:hidden fixed inset-0 z-50 bg-[#111111] text-white flex flex-col transition-transform duration-300 ease-out ${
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
            {/* Customer Profile / Sign In */}
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center justify-between">
              {customer ? (
                <>
                  <div>
                    <div className="text-sm font-bold text-white">{customer.name}</div>
                    <div className="text-xs text-white/65">{customer.phone}</div>
                  </div>
                  <button
                    onClick={() => handleMobileNav(onLogout)}
                    className="text-xs font-bold text-[#FFC107] underline cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <div className="text-sm text-white/80">Browsing as Guest</div>
                  <button
                    onClick={() => handleMobileNav(onOpenLogin)}
                    className="bg-[#FFC107] text-[#111111] font-bold px-3.5 py-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>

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
                <span>Full Menu</span>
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
                <span>Popular Dishes</span>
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
