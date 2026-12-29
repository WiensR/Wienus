'use client';

import { Wind } from 'lucide-react';
import { useEffect, useState } from 'react';

const MOSCOW = {
  latitude: 55.7558,
  longitude: 37.6173,
  city: 'Москва',
};

const WeatherWidget = () => {
  const [data, setData] = useState({
    temperature: 0,
    condition: '',
    location: MOSCOW.city,
    humidity: 0,
    windSpeed: 0,
    icon: '',
    temperatureUnit: 'C',
    windSpeedUnit: 'm/s',
  });

  const [loading, setLoading] = useState(true);

  const updateWeather = async () => {
    const res = await fetch(`/api/weather`, {
      method: 'POST',
      body: JSON.stringify({
        lat: MOSCOW.latitude,
        lng: MOSCOW.longitude,
        measureUnit: localStorage.getItem('measureUnit') ?? 'Metric',
      }),
    });

    const data = await res.json();

    if (res.status !== 200) {
      console.error('Error fetching weather data');
      setLoading(false);
      return;
    }

    setData({
      temperature: data.temperature,
      condition: data.condition,
      location: MOSCOW.city,
      humidity: data.humidity,
      windSpeed: data.windSpeed,
      icon: data.icon,
      temperatureUnit: data.temperatureUnit,
      windSpeedUnit: data.windSpeedUnit,
    });
    setLoading(false);
  };

  useEffect(() => {
    updateWeather();
    const intervalId = setInterval(updateWeather, 30 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="bg-light-secondary dark:bg-dark-secondary rounded-2xl border border-light-200 dark:border-dark-200 shadow-sm flex flex-row items-center w-full h-24 min-h-[96px] max-h-[96px] px-3 py-2 gap-3">
      {loading ? (
        <>
          <div className="flex flex-col items-center justify-center w-16 min-w-16 max-w-16 h-full animate-pulse">
            <div className="h-10 w-10 rounded-full bg-light-raised dark:bg-dark-raised mb-2" />
            <div className="h-4 w-10 rounded bg-light-raised dark:bg-dark-raised" />
          </div>
          <div className="flex flex-col justify-between flex-1 h-full py-1 animate-pulse">
            <div className="flex flex-row items-center justify-between">
              <div className="h-3 w-20 rounded bg-light-raised dark:bg-dark-raised" />
              <div className="h-3 w-12 rounded bg-light-raised dark:bg-dark-raised" />
            </div>
            <div className="h-3 w-16 rounded bg-light-raised dark:bg-dark-raised mt-1" />
            <div className="flex flex-row justify-between w-full mt-auto pt-1 border-t border-light-200 dark:border-dark-200">
              <div className="h-3 w-16 rounded bg-light-raised dark:bg-dark-raised" />
              <div className="h-3 w-8 rounded bg-light-raised dark:bg-dark-raised" />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center w-16 min-w-16 max-w-16 h-full">
            <img
              src={`/weather-ico/${data.icon}.svg`}
              alt={data.condition}
              className="h-10 w-auto"
            />
            <span className="text-base font-semibold text-ink">
              {data.temperature}°{data.temperatureUnit}
            </span>
          </div>
          <div className="flex flex-col justify-between flex-1 h-full py-2">
            <div className="flex flex-row items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                {data.location}
              </span>
              <span className="flex items-center text-xs text-ink-secondary font-medium">
                <Wind className="w-3 h-3 mr-1" />
                {data.windSpeed} {data.windSpeedUnit}
              </span>
            </div>
            <span className="text-xs text-ink-secondary italic">
              {data.condition}
            </span>
            <div className="flex flex-row justify-between w-full mt-auto pt-2 border-t border-light-200/50 dark:border-dark-200/50 text-xs text-ink-secondary font-medium">
              <span>Humidity {data.humidity}%</span>
              <span className="font-semibold text-ink">Now</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherWidget;
