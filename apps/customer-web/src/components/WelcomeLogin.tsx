import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';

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
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-white">
      {/* Left Full-Bleed Photography Panel */}
      <div className="lg:col-span-7 relative bg-[#111111] text-white min-h-[300px] sm:min-h-[360px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1500&q=85"
          alt="Hindustan Chicken Charcoal Tandoori"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/30" />

        {/* Top Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-xl flex items-center justify-center shadow">
            HC
          </div>
          <div>
            <div className="font-display font-bold text-xl tracking-wide text-[#FFC107] leading-none">
              HINDUSTAN CHICKEN
            </div>
            <div className="flex items-center gap-1 text-xs text-white/80 mt-0.5">
              <MapPin className="w-3 h-3 text-[#FFC107]" />
              <span>Jewar, Uttar Pradesh</span>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Headline */}
        <div className="relative z-10 max-w-xl space-y-3 mt-10">
          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl uppercase leading-[1.0] tracking-tight [text-shadow:0_0_24px_rgba(255,255,255,0.22),0_0_48px_rgba(255,193,7,0.14)]">
            Fresh Off The{' '}
            <span className="text-[#FFC107] [text-shadow:0_0_22px_rgba(255,193,7,0.55),0_0_44px_rgba(255,152,0,0.3)]">
              Tandoor,
            </span>
            <br />
            Straight To Your Door.
          </h1>
          <p className="text-sm sm:text-base text-white/80">
            Chicken Dum Biryani, Charcoal Tandoori &amp; Rumali Rolls — cooked fresh to order.
          </p>
        </div>
      </div>

      {/* Right Full-Height White Form Panel */}
      <div className="lg:col-span-5 bg-white flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
        <div className="w-full max-w-sm mx-auto space-y-7">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-3xl uppercase text-[#111111] tracking-tight">
              Order Online
            </h2>
            <p className="text-sm text-gray-500">
              Sign in with your name and mobile number to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full border border-gray-300 focus:border-[#111111] rounded-lg px-4 py-3 text-sm text-[#111111] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Mobile Number
              </label>
              <div className="flex items-center border border-gray-300 focus-within:border-[#111111] rounded-lg overflow-hidden transition-colors">
                <span className="px-3.5 py-3 bg-gray-50 border-r border-gray-200 text-sm font-semibold text-gray-600 select-none">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-3 text-sm text-[#111111] outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#E53935] font-medium">{error}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#111111] hover:bg-black text-[#FFC107] font-bold py-3.5 px-5 rounded-lg text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>Continue to Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Just looking around?</span>
            <button
              type="button"
              onClick={onSkip}
              className="font-bold text-[#111111] underline cursor-pointer"
            >
              Browse as guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
