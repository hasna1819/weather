import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Wind,
  Droplets,
  Thermometer,
  Navigation,
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Cloud
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getCoordinates, getWeather, getWeatherIcon } from './service/weatherService';

/* ----------------------------- */
/* Helpers */
const getWeatherLabel = (code = 0) => {
  if (code === 0) return 'Clear Sky';
  if (code < 4) return 'Cloudy';
  if (code < 50) return 'Foggy';
  if (code < 70) return 'Rainy';
  if (code < 80) return 'Snowy';
  if (code < 90) return 'Showers';
  return 'Stormy';
};

/* Background Gradient (Sky Blue Style) */
const getBackgroundGradient = (code = 0, isDay = true) => {
  if (!isDay) return 'from-gray-900 via-gray-800 to-blue-100';
  return 'from-sky-400 via-sky-300 to-white'; // sky blue gradient
};

/* ----------------------------- */
/* Weather Icon Component */
const WeatherIcon = ({ code, isDay, className }) => {
  const iconName = getWeatherIcon(code, isDay);
  const icons = {
    Sun,
    Moon,
    CloudSun,
    CloudMoon,
    CloudFog,
    CloudRain,
    CloudSnow,
    CloudLightning,
    Cloud
  };
  const Icon = icons[iconName] ?? Cloud;
  return <Icon className={className} />;
};

/* ----------------------------- */
/* Main App */
function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const didInit = useRef(false);
  const abortRef = useRef(null);

  const fetchWeather = async (city) => {
    if (!city) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const coords = await getCoordinates(city);
      const data = await getWeather(coords.latitude, coords.longitude);

      if (!controller.signal.aborted) {
        setLocation(coords);
        setWeather(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err?.message || 'Unable to fetch weather data');
        setWeather(null);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    fetchWeather('New York');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const value = query.trim();
    if (value) fetchWeather(value);
  };

  if (!weather && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-400 via-sky-300 to-white text-white">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Sun size={48} className="text-yellow-400" />
        </motion.div>
      </div>
    );
  }

  const current = weather?.current;
  const isDay = current?.is_day === 1;
  const bgGradient = getBackgroundGradient(current?.weather_code, isDay);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className={`min-h-screen relative font-sans text-gray-900 p-4 md:p-8 bg-gradient-to-br ${bgGradient} overflow-hidden`}
    >
      {/* Sun */}
      {isDay && (
        <motion.div
          className="absolute top-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'mirror' }}
        >
          <Sun size={64} className="text-yellow-400" />
        </motion.div>
      )}

      {/* Floating White Clouds */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-48 h-24 bg-white/60 rounded-full filter blur-md"
          animate={{ x: [0, 300, 0], y: [0, 10, 0] }}
          transition={{ duration: 25 + i * 5, repeat: Infinity, repeatType: 'mirror' }}
          style={{ top: `${i * 10 + 5}%`, left: `${i * 12}%` }}
        />
      ))}

      {/* Rain */}
      {current?.weather_code >= 70 && current?.weather_code < 90 && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-[2px] h-4 bg-white/50"
              animate={{ y: [0, 600] }}
              transition={{ duration: 1 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`
              }}
            />
          ))}
        </div>
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          <form onSubmit={handleSearch} className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city..."
              className="w-full bg-white/30 border border-white/40 rounded-2xl py-3 pl-12 pr-4 text-gray-900 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 w-5 h-5" />
          </form>

          {error && <div className="bg-red-600/20 border border-red-500/40 text-red-800 p-3 rounded-xl">{error}</div>}

          {current && location && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/30 border border-white/40 rounded-3xl p-6 flex flex-col items-center shadow-md transition hover:scale-105 hover:shadow-lg"
            >
              <div className="text-center mb-4">
                <h2 className="text-xl font-semibold">{location.name}, {location.country}</h2>
                <p className="text-sm text-gray-700">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              </div>

              <WeatherIcon code={current.weather_code} isDay={isDay} className="w-32 h-32 mb-4 text-yellow-400" />
              <h1 className="text-6xl font-bold">{Math.round(current.temperature_2m)}°</h1>
              <p className="text-lg text-gray-800 mt-2">{getWeatherLabel(current.weather_code)}</p>

              <div className="grid grid-cols-3 gap-4 mt-6 text-center">
                <div>
                  <Wind className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-sm text-gray-700">Wind</span>
                  <p className="font-semibold">{current.wind_speed_10m} km/h</p>
                </div>
                <div>
                  <Droplets className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-sm text-gray-700">Humidity</span>
                  <p className="font-semibold">{current.relative_humidity_2m}%</p>
                </div>
                <div>
                  <Thermometer className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-sm text-gray-700">Feels Like</span>
                  <p className="font-semibold">{Math.round(current.apparent_temperature)}°</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Hourly Forecast */}
          <div className="bg-white/20 border border-white/40 rounded-3xl p-4">
            <h3 className="text-lg font-semibold mb-3">Hourly Forecast</h3>
            <div className="flex gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-sky-500/50 scrollbar-track-transparent">
              {weather?.hourly?.time?.slice(0, 24).map((time, i) => {
                if (i % 3 !== 0) return null;
                const hour = new Date(time).getHours();
                return (
                  <div key={time} className="flex flex-col items-center bg-white/30 rounded-xl p-3 min-w-[70px] hover:bg-white/40 transition">
                    <span className="text-sm">{hour}:00</span>
                    <WeatherIcon code={weather.hourly.weather_code[i]} isDay={hour > 6 && hour < 20} className="w-8 h-8 text-yellow-400" />
                    <span className="font-bold">{Math.round(weather.hourly.temperature_2m[i])}°</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Forecast */}
          <div className="bg-white/20 border border-white/40 rounded-3xl p-4">
            <h3 className="text-lg font-semibold mb-3">7-Day Forecast</h3>
            <div className="flex flex-col gap-2">
              {weather?.daily?.time?.map((time, i) => (
                <div key={time} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/40 transition">
                  <span>{i === 0 ? 'Today' : new Date(time).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                  <WeatherIcon code={weather.daily.weather_code[i]} isDay className="w-6 h-6 text-yellow-400" />
                  <div className="flex gap-2">
                    <span className="font-bold">{Math.round(weather.daily.temperature_2m_max[i])}°</span>
                    <span className="text-gray-700">{Math.round(weather.daily.temperature_2m_min[i])}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default App;
