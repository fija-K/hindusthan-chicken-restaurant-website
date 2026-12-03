import { useState } from 'react';
import { Crosshair, MapPin, X, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  RESTAURANT_COORDS,
  UserLocation,
  calculateEstimatedRoadKm,
  reverseGeocodePlace,
} from '../utils/location';

interface LocationModalProps {
  currentLocation: UserLocation;
  maxRadiusKm: number;
  onSelectLocation: (loc: UserLocation) => void;
  onClose: () => void;
}

const DEMO_PRESETS: { label: string; lat: number; lng: number }[] = [
  { label: 'Main Market, Jewar, UP', lat: 28.1286, lng: 77.5567 },
  { label: 'Jewar Airport Road, Jewar, UP', lat: 28.149, lng: 77.585 },
  { label: 'Pari Chowk, Greater Noida, UP', lat: 28.4651, lng: 77.5111 },
];

export function LocationModal({
  currentLocation,
  maxRadiusKm,
  onSelectLocation,
  onClose,
}: LocationModalProps) {
  const [loadingGps, setLoadingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setLoadingGps(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const distanceKm = calculateEstimatedRoadKm(
          RESTAURANT_COORDS.lat,
          RESTAURANT_COORDS.lng,
          latitude,
          longitude
        );
        const label = await reverseGeocodePlace(latitude, longitude);
        const isServiceable = distanceKm <= maxRadiusKm;

        onSelectLocation({
          label,
          lat: latitude,
          lng: longitude,
          distanceKm,
          isServiceable,
          source: 'GPS',
        });
        setLoadingGps(false);
        onClose();
      },
      (err) => {
        setLoadingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('Location permission denied. Please allow GPS access or pick a demo area below.');
        } else {
          setGpsError('Unable to fetch your GPS location. Please try again.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePreset = (preset: { label: string; lat: number; lng: number }) => {
    const distanceKm = calculateEstimatedRoadKm(
      RESTAURANT_COORDS.lat,
      RESTAURANT_COORDS.lng,
      preset.lat,
      preset.lng
    );
    onSelectLocation({
      label: preset.label,
      lat: preset.lat,
      lng: preset.lng,
      distanceKm,
      isServiceable: distanceKm <= maxRadiusKm,
      source: 'PRESET',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FFC107]" />
            <h2 className="font-display font-bold text-lg uppercase tracking-wide text-[#FFC107]">
              Select Delivery Location
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Current Status */}
          <div
            className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
              currentLocation.isServiceable
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-[#E53935]'
            }`}
          >
            {currentLocation.isServiceable ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#E53935] shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">
                Current: {currentLocation.label} ({currentLocation.distanceKm} km from kitchen)
              </div>
              <div className="mt-0.5 opacity-85">
                {currentLocation.isServiceable
                  ? `Service available! Within ${maxRadiusKm} km Jewar delivery zone.`
                  : `Service not available here. Delivery is currently limited to Jewar (within ${maxRadiusKm} km).`}
              </div>
            </div>
          </div>

          {/* Detect GPS Button */}
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={loadingGps}
            className="w-full bg-[#FFC107] hover:bg-[#ffb300] disabled:opacity-60 text-[#111111] font-bold py-3.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            {loadingGps ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Detecting your GPS location...
              </>
            ) : (
              <>
                <Crosshair className="w-4 h-4" />
                Use My Current GPS Location
              </>
            )}
          </button>

          {gpsError && (
            <p className="text-xs text-[#E53935] bg-red-50 border border-red-200 rounded-xl p-3">
              {gpsError}
            </p>
          )}

          {/* Quick Test Locations */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
              Quick Test Locations
            </p>
            <div className="space-y-2">
              {DEMO_PRESETS.map((preset) => {
                const km = calculateEstimatedRoadKm(
                  RESTAURANT_COORDS.lat,
                  RESTAURANT_COORDS.lng,
                  preset.lat,
                  preset.lng
                );
                const ok = km <= maxRadiusKm;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePreset(preset)}
                    className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-[#111111] hover:bg-[#FFF9EB] text-left transition-all cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#111111]">{preset.label}</div>
                      <div className="text-[11px] text-gray-500">~{km} km from Hindustan Chicken</div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ok
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-[#E53935]'
                      }`}
                    >
                      {ok ? 'Available' : 'Outside Jewar'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
