import { Clock, MapPin, Star, Bike } from 'lucide-react';
import { DeliverySettings, RestaurantSettings } from '@hc/shared-types';

interface HeroProps {
  settings: RestaurantSettings;
  deliverySettings: DeliverySettings;
  onOrderNow: () => void;
}

export function Hero({ settings, deliverySettings, onOrderNow }: HeroProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      {/* Zomato-style Restaurant Header + Photographic Banner */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.16)] bg-[#111111]">
        <img
          src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1400&q=85"
          alt="Hindustan Chicken — Charcoal Tandoori & Dum Biryani"
          className="w-full h-56 sm:h-72 lg:h-80 object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />

        {/* Top-right Zomato-style Rating Box */}
        <div className="absolute top-4 right-4 bg-white rounded-xl overflow-hidden shadow-lg text-center min-w-[68px]">
          <div className="bg-emerald-700 text-white px-2.5 py-1 flex items-center justify-center gap-1 font-bold text-sm">
            <span>4.8</span>
            <Star className="w-3.5 h-3.5 fill-white" />
          </div>
          <div className="px-2 py-1 text-[10px] font-semibold text-gray-600 leading-tight">
            Delivery
            <br />
            Rated
          </div>
        </div>

        {/* Bottom Editorial Quote + Restaurant Info */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display font-bold text-3xl sm:text-5xl text-white uppercase leading-[1.02] tracking-tight drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]">
              Fresh Off The <span className="text-[#FFC107]">Tandoor,</span> Straight To Your Door.
            </h1>
            <p className="text-white/85 text-xs sm:text-sm font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              Chicken Dum Biryani • Charcoal Tandoori • Rumali Rolls • North Indian Curries
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-white/80 pt-0.5">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#FFC107]" />
                Main Market Road, Jewar, UP
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#FFC107]" />
                {settings.openingHours}
              </span>
              <span className="flex items-center gap-1">
                <Bike className="w-3.5 h-3.5 text-[#FFC107]" />
                Free delivery ₹{deliverySettings.freeDeliveryMinOrder}+ (within{' '}
                {deliverySettings.freeDeliveryRadiusKm} km)
              </span>
            </div>
          </div>

          <button
            onClick={onOrderNow}
            className="sm:shrink-0 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-5 py-3 rounded-xl text-sm shadow-lg cursor-pointer self-start sm:self-end"
          >
            Browse Menu
          </button>
        </div>
      </div>
    </section>
  );
}
