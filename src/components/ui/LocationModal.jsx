import { useState } from 'react';
import { MapPin, Compass, X, Check } from 'lucide-react';
import { LOCATION_DIRECTORY } from '../../utils/locationHelpers';

export default function LocationModal({ isOpen, onClose, currentLocation, onSelectLocation }) {
  const [country, setCountry] = useState(currentLocation?.country || 'India');
  const [state, setState] = useState(currentLocation?.state || 'Tamil Nadu');
  const [district, setDistrict] = useState(currentLocation?.district || 'Madurai');
  const [city, setCity] = useState(currentLocation?.city || 'Madurai');
  const [gpsStatus, setGpsStatus] = useState('');

  if (!isOpen) return null;

  const countries = Array.from(new Set(LOCATION_DIRECTORY.map((l) => l.country)));
  const states = Array.from(
    new Set(LOCATION_DIRECTORY.filter((l) => l.country === country && l.state).map((l) => l.state))
  );
  const districts = Array.from(
    new Set(
      LOCATION_DIRECTORY.filter(
        (l) => l.country === country && (!state || l.state === state) && l.district
      ).map((l) => l.district)
    )
  );
  const cities = Array.from(
    new Set(
      LOCATION_DIRECTORY.filter(
        (l) =>
          l.country === country &&
          (!state || l.state === state) &&
          (!district || l.district === district) &&
          l.city
      ).map((l) => l.city)
    )
  );

  function handleCountryChange(nextCountry) {
    setCountry(nextCountry);
    const firstMatch = LOCATION_DIRECTORY.find((l) => l.country === nextCountry);
    setState(firstMatch?.state || '');
    setDistrict(firstMatch?.district || '');
    setCity(firstMatch?.city || '');
  }

  function handleStateChange(nextState) {
    setState(nextState);
    const firstMatch = LOCATION_DIRECTORY.find(
      (l) => l.country === country && l.state === nextState
    );
    setDistrict(firstMatch?.district || '');
    setCity(firstMatch?.city || '');
  }

  function handleDistrictChange(nextDistrict) {
    setDistrict(nextDistrict);
    const firstMatch = LOCATION_DIRECTORY.find(
      (l) => l.country === country && l.state === state && l.district === nextDistrict
    );
    setCity(firstMatch?.city || nextDistrict);
  }

  function handleOptionalGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser location is unavailable. Please select manually below.');
      return;
    }
    setGpsStatus('Detecting approximate region...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error('Lookup failed');
          const data = await res.json();
          const addr = data.address || {};
          const detectedCity = addr.city || addr.town || addr.village || addr.county || '';
          const detectedState = addr.state || '';
          const detectedCountry = addr.country || 'India';
          setCountry(detectedCountry);
          setState(detectedState);
          setDistrict(addr.state_district || detectedCity);
          setCity(detectedCity || addr.state_district || '');
          setGpsStatus(`Detected: ${[detectedCity, detectedState, detectedCountry].filter(Boolean).join(', ')}`);
        } catch {
          setGpsStatus('Could not resolve city name. Manual selection works without GPS.');
        }
      },
      () => {
        setGpsStatus('Location permission declined. Manual selection is always supported.');
      },
      { timeout: 6000 }
    );
  }

  function handleSave(e) {
    e.preventDefault();
    onSelectLocation({ country, state, district, city });
    onClose();
  }

  const quickPresets = [
    { label: 'Madurai, TN', country: 'India', state: 'Tamil Nadu', district: 'Madurai', city: 'Madurai' },
    { label: 'Chennai, TN', country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai' },
    { label: 'Coimbatore, TN', country: 'India', state: 'Tamil Nadu', district: 'Coimbatore', city: 'Coimbatore' },
    { label: 'Bengaluru, KA', country: 'India', state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru' },
    { label: 'New Delhi, IN', country: 'India', state: 'Delhi', district: 'New Delhi', city: 'New Delhi' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#9B1B1B]/10 text-[#9B1B1B]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900">Select Your Location</h3>
              <p className="text-xs text-zinc-500">
                Prioritizes city, nearby districts, state, national, and world updates.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location modal"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Quick Select</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {quickPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setCountry(preset.country);
                  setState(preset.state);
                  setDistrict(preset.district);
                  setCity(preset.city);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  city === preset.city && state === preset.state
                    ? 'border-[#9B1B1B] bg-[#9B1B1B] text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-700">Country</label>
            <select
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">State / Region</label>
            {states.length > 0 ? (
              <select
                value={state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All States</option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State or province"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">District</label>
            {districts.length > 0 ? (
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">City / Town</label>
            {cities.length > 0 ? (
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city or town"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            )}
          </div>

          <div className="sm:col-span-2 mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={handleOptionalGps}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B1B1B] hover:underline"
            >
              <Compass className="h-4 w-4" />
              Use optional GPS detect
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1515]"
              >
                <Check className="h-4 w-4" />
                Apply Location
              </button>
            </div>
          </div>
          {gpsStatus && <p className="sm:col-span-2 text-xs text-zinc-600">{gpsStatus}</p>}
        </form>
      </div>
    </div>
  );
}
