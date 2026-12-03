import { Clock, MapPin, Star, Bike, ArrowDown } from 'lucide-react';
import { DeliverySettings, RestaurantSettings } from '@hc/shared-types';

interface HeroProps {
  settings: RestaurantSettings;
  deliverySettings: DeliverySettings;
  onOrderNow: () => void;
}

export function Hero({ settings, deliverySettings, onOrderNow }: HeroProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.22)] bg-[#111111] group">
        <img
          src="https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1500&q=85"
          alt="Hindustan Chicken — Charcoal Tandoori & Dum Biryani"
          className="w-full h-64 sm:h-80 lg:h-[360px] object-cover opacity-80 group-hover:scale-[1.02] transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />

        {/* Top Bar: Open Pill + Zomato Rating Box */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/15 text-white px-3 py-1.5 rounded-full text-xs font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                settings.acceptOnlineOrders ? 'bg-emerald-400 animate-pulse' : 'bg-[#E53935]'
              }`}
            />
            <span>{settings.acceptOnlineOrders ? 'Open Now • 25–30 mins' : 'Orders Paused'}</span>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden shadow-xl text-center min-w-[70px]">
            <div className="bg-emerald-700 text-white px-2.5 py-1 flex items-center justify-center gap-1 font-bold text-sm">
              <span>4.8</span>
              <Star className="w-3.5 h-3.5 fill-white" />
            </div>
            <div className="px-2 py-1 text-[10px] font-bold text-gray-700 leading-tight uppercase tracking-wide">
              Jewar
              <br />
              Top Pick
            </div>
          </div>
        </div>

        {/* Bottom Editorial Headline + Info */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-[54px] text-white uppercase leading-[1.0] tracking-tight drop-shadow-[0_6px_20px_rgba(0,0,0,0.9)]">
              Fresh Off The <span className="text-[#FFC107]">Tandoor,</span>
              <br />
              Straight To Your Door.
            </h1>

            <p className="text-white/90 text-xs sm:text-sm font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              Chicken Dum Biryani • Charcoal Tandoori • Rumali Rolls • North Indian Curries
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-white/85 pt-0.5">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FFC107]" />
                Main Market Road, Jewar
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FFC107]" />
                {settings.openingHours}
              </span>
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full font-semibold text-[#FFC107]">
                <Bike className="w-3.5 h-3.5" />
                Free delivery ₹{deliverySettings.freeDeliveryMinOrder}+ (within{' '}
                {deliverySettings.freeDeliveryRadiusKm} km)
              </span>
            </div>
          </div>

          <button
            onClick={onOrderNow}
            className="sm:shrink-0 inline-flex items-center gap-2 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-5 py-3 rounded-xl text-sm shadow-[0_8px_24px_rgba(255,193,7,0.4)] hover:-translate-y-0.5 transition-all cursor-pointer self-start sm:self-end"
          >
            Order Now
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
