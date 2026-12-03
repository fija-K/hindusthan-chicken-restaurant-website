import { ArrowRight, Bike, Flame } from 'lucide-react';
import { DeliverySettings } from '@hc/shared-types';

interface HeroProps {
  deliverySettings: DeliverySettings;
  onOrderNow: () => void;
  onOpenFeaturedDish: () => void;
  onOpenLocation: () => void;
}

export function Hero({
  deliverySettings,
  onOrderNow,
  onOpenFeaturedDish,
  onOpenLocation,
}: HeroProps) {
  return (
    <section className="bg-[#111111] text-white rounded-b-[2rem] sm:rounded-b-[2.5rem] overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.22)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-14 grid lg:grid-cols-12 gap-7 sm:gap-10 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFC107]/15 border border-[#FFC107]/30 text-[#FFC107] text-[11px] sm:text-xs font-semibold tracking-wider uppercase">
            <Flame className="w-3.5 h-3.5 shrink-0" />
            Jewar, Uttar Pradesh
          </div>

          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.03] tracking-tight uppercase [text-shadow:0_0_24px_rgba(255,255,255,0.22),0_0_48px_rgba(255,193,7,0.14)]">
            Fresh Off The{' '}
            <span className="text-[#FFC107] [text-shadow:0_0_22px_rgba(255,193,7,0.55),0_0_44px_rgba(255,152,0,0.3)]">
              Tandoor,
            </span>
            <br />
            Straight To Your Door.
          </h1>

          <p className="text-white/80 text-sm sm:text-lg max-w-xl leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
            Order Chicken Dum Biryani, charcoal-grilled Tandoori, and Rumali Rolls directly from our kitchen.
          </p>

          <button
            type="button"
            onClick={onOpenLocation}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-xl text-xs font-medium text-white/90 transition-colors cursor-pointer"
          >
            <Bike className="w-4 h-4 text-[#FFC107] shrink-0" />
            <span>
              Free delivery on ₹{deliverySettings.freeDeliveryMinOrder}+ within{' '}
              {deliverySettings.freeDeliveryRadiusKm} km
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={onOrderNow}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-6 py-3.5 rounded-xl text-sm sm:text-base transition-all shadow-lg cursor-pointer"
            >
              Order Now
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOrderNow}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/25 font-semibold px-6 py-3.5 rounded-xl text-sm sm:text-base transition-all cursor-pointer"
            >
              View Menu
            </button>
          </div>
        </div>

        {/* Right Hero Dish Photo — Clickable to open Dish Detail */}
        <div className="lg:col-span-5">
          <button
            type="button"
            onClick={onOpenFeaturedDish}
            className="w-full text-left relative rounded-3xl overflow-hidden border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)] aspect-[16/11] sm:aspect-[4/3] group cursor-pointer block"
          >
            <img
              src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=85"
              alt="Hindustan Chicken Dum Biryani"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
              <div>
                <span className="inline-block bg-[#FFC107] text-[#111111] text-[10px] font-bold uppercase px-2 py-0.5 rounded mb-1">
                  Bestseller
                </span>
                <p className="font-display font-bold text-xl tracking-wide uppercase text-white drop-shadow">
                  Chicken Dum Biryani
                </p>
                <p className="text-xs text-white/75">Slow-cooked basmati with whole spices</p>
              </div>
              <div className="bg-white text-[#111111] font-bold px-3 py-1.5 rounded-xl text-sm shadow-md shrink-0">
                ₹180+
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
