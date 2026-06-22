"use client";

import { useEffect, useState } from "react";

export interface Weather {
  temp: number;
  condition: string;
}

// WMO weather code -> simple condition bucket used by the stylist
function codeToCondition(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code >= 45 && code <= 48) return "Cloudy";
  if (code >= 51 && code <= 67) return "Rain";
  if (code >= 71 && code <= 86) return "Snow";
  if (code >= 95) return "Rain";
  return "Clear";
}

export function useWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Location not available");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
            `&longitude=${longitude}&current=temperature_2m,weather_code`;
          const res = await fetch(url);
          const data = await res.json();
          setWeather({
            temp: Math.round(data.current.temperature_2m),
            condition: codeToCondition(data.current.weather_code),
          });
        } catch {
          setError("Could not load weather");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Location permission denied");
        setLoading(false);
      },
      { timeout: 8000 }
    );
  }, []);

  return { weather, loading, error };
}
