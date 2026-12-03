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
    <div className="min-h-[100dvh] w-full flex flex-col lg:grid lg:grid-cols-2 bg-white">
      {/* Top (Mobile) / Left (Desktop) Visual Panel */}
      <div className="relative bg-[#111111] text-white h-52 sm:h-64 lg:h-auto lg:min-h-[100dvh] flex flex-col justify-between p-5 sm:p-8 lg:p-12 overflow-hidden shrink-0">
        <img
          src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1400&q=85"
          alt="Hindustan Chicken Dum Biryani"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/25" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#FFC107] text-[#111111] font-display font-extrabold text-base flex items-center justify-center shadow">
            HC
          </div>
          <div>
            <div className="font-display font-bold text-base sm:text-lg tracking-tight text-white leading-none">
              Hindustan Chicken
            </div>
            <div className="flex items-center gap-1 text-[11px] text-white/80 mt-0.5">
              <MapPin className="w-3 h-3 text-[#FFC107]" />
              <span>Jewar, Uttar Pradesh</span>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="relative z-10 max-w-lg">
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight [text-shadow:0_0_24px_rgba(255,255,255,0.22),0_0_48px_rgba(255,193,7,0.14)]">
            Fresh off the{' '}
            <span className="text-[#FFC107] [text-shadow:0_0_22px_rgba(255,193,7,0.55)]">
              tandoor,
            </span>{' '}
            straight to your door.
          </h1>
        </div>
      </div>

      {/* Bottom (Mobile) / Right (Desktop) Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-5 py-7 sm:px-10 lg:px-16 bg-white">
        <div className="w-full max-w-md mx-auto space-y-6">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111111] tracking-tight">
              Get started
            </h2>
            <p className="text-sm text-gray-500">
              Enter your name and mobile number to order food &amp; track delivery.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full border border-gray-300 focus:border-[#111111] rounded-xl px-4 py-3 text-base text-[#111111] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Mobile Number
              </label>
              <div className="flex items-center border border-gray-300 focus-within:border-[#111111] rounded-xl overflow-hidden transition-colors">
                <span className="px-3.5 py-3 bg-gray-50 border-r border-gray-200 text-base font-semibold text-gray-600 select-none">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-3 text-base text-[#111111] outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#E53935] font-medium">{error}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#FFC107] hover:bg-[#ffb300] active:scale-[0.99] text-[#111111] font-bold py-3.5 px-5 rounded-xl text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>Continue to Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Just browsing?</span>
            <button
              type="button"
              onClick={onSkip}
              className="font-semibold text-[#111111] underline cursor-pointer py-1"
            >
              Continue as guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
