import { useState } from 'react';
import { ArrowRight, Phone, User, Flame, MapPin } from 'lucide-react';

export interface CustomerProfile {
  name: string;
  phone: string;
}

interface WelcomeLoginProps {
  onLogin: (profile: CustomerProfile) => void;
  onSkip: () => void;
}

export function WelcomeLogin({ onLogin, onSkip }: WelcomeLoginProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    onLogin({
      name: name.trim(),
      phone: `+91 ${cleanedPhone.slice(-10)}`,
    });
  };

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.6)] grid md:grid-cols-12">
        {/* Left Visual Brand Panel */}
        <div className="md:col-span-6 relative bg-[#111111] text-white p-7 sm:p-9 flex flex-col justify-between min-h-[260px] md:min-h-[480px]">
          <img
            src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=85"
            alt="Hindustan Chicken Dum Biryani"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/40" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-xl flex items-center justify-center shadow">
              HC
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-wide text-[#FFC107] leading-none">
                HINDUSTAN CHICKEN
              </div>
              <div className="flex items-center gap-1 text-[11px] text-white/75 mt-0.5">
                <MapPin className="w-3 h-3 text-[#FFC107]" />
                <span>Jewar, Uttar Pradesh</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-2.5 mt-8">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFC107]/20 border border-[#FFC107]/30 text-[#FFC107] text-[10px] font-bold uppercase tracking-wider">
              <Flame className="w-3 h-3" />
              Direct Kitchen Ordering
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl uppercase leading-[1.03] tracking-tight [text-shadow:0_0_24px_rgba(255,255,255,0.2)]">
              Fresh Off The{' '}
              <span className="text-[#FFC107] [text-shadow:0_0_22px_rgba(255,193,7,0.55)]">
                Tandoor,
              </span>
              <br />
              Straight To Your Door.
            </h1>
            <p className="text-xs sm:text-sm text-white/75">
              Authentic Dum Biryani, Charcoal Tandoori &amp; Rumali Rolls.
            </p>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-white">
          <div className="space-y-1.5 mb-6">
            <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase text-[#111111]">
              Welcome
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Enter your name and mobile number to order &amp; track deliveries.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Your Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full border border-gray-200 focus:border-[#111111] rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Mobile Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5" />
                <span className="pl-10 pr-2 text-sm font-semibold text-gray-500 select-none">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98765 43210"
                  className="w-full border border-gray-200 focus:border-[#111111] rounded-xl pl-3 pr-4 py-3 text-sm outline-none transition-colors"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#E53935] bg-red-50 border border-red-200 rounded-xl px-3 py-2 font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#FFC107] hover:bg-[#ffb300] text-[#111111] font-bold py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>Continue to Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={onSkip}
            className="mt-5 text-xs font-semibold text-gray-500 hover:text-[#111111] underline text-center cursor-pointer"
          >
            Browse menu as guest
          </button>
        </div>
      </div>
    </div>
  );
}
