import { ArrowRight, Bike, Flame, Star } from 'lucide-react';
import { DeliverySettings } from '@hc/shared-types';

interface HeroProps {
  deliverySettings: DeliverySettings;
  onOrderNow: () => void;
}

export function Hero({ deliverySettings, onOrderNow }: HeroProps) {
  return (
    <section className="bg-[#111111] text-white rounded-b-[2rem] overflow-hidden shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFC107]/15 border border-[#FFC107]/30 text-[#FFC107] text-xs font-semibold tracking-wider uppercase">
            <Flame className="w-3.5 h-3.5" />
            Jewar, Uttar Pradesh • Direct Kitchen Delivery
          </div>

          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight uppercase">
            Fresh Off The <span className="text-[#FFC107]">Tandoor,</span>
            <br />
            Straight To Your Door.
          </h1>

          <p className="text-white/75 text-base sm:text-lg max-w-xl leading-relaxed">
            Order authentic Chicken Dum Biryani, charcoal-grilled Tandoori, and smoky Rolls directly from our kitchen. Live order confirmation &amp; real-time tracking.
          </p>

          {/* Zomato-style Quick Trust Badges */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-medium">
              <Star className="w-3.5 h-3.5 text-[#FFC107] fill-[#FFC107]" />
              <span>4.8 Rating (1,500+ orders)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-medium">
              <Bike className="w-3.5 h-3.5 text-[#FFC107]" />
              <span>
                Free delivery on ₹{deliverySettings.freeDeliveryMinOrder}+ within{' '}
                {deliverySettings.freeDeliveryRadiusKm} km
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onOrderNow}
              className="inline-flex items-center gap-2 bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold px-6 py-3 rounded-xl text-sm sm:text-base transition-all shadow-md cursor-pointer"
            >
              Order Now
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOrderNow}
              className="inline-flex items-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/25 font-semibold px-6 py-3 rounded-xl text-sm sm:text-base transition-all cursor-pointer"
            >
              View Full Menu
            </button>
          </div>
        </div>

        {/* Right Hero Dish Photo */}
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl aspect-[4/3] group">
            <img
              src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=85"
              alt="Hindustan Chicken Dum Biryani"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div>
                <span className="inline-block bg-[#FFC107] text-[#111111] text-[10px] font-bold uppercase px-2 py-0.5 rounded mb-1">
                  House Special
                </span>
                <p className="font-display font-bold text-xl tracking-wide uppercase text-white">
                  Chicken Dum Biryani
                </p>
                <p className="text-xs text-white/75">Slow-cooked basmati with whole spices</p>
              </div>
              <div className="bg-white text-[#111111] font-bold px-3 py-1.5 rounded-xl text-sm shadow">
                ₹180+
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
