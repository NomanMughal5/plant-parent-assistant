export type Weather = { temp: number; humidity: number; code: number; label: string };
const CODES: Record<number, string> = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 71: "Snow", 73: "Snow", 75: "Heavy snow", 80: "Showers", 81: "Showers", 82: "Storm showers", 95: "Thunderstorm" };

export async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code`);
  const j = await r.json();
  const c = j.current;
  return { temp: c.temperature_2m, humidity: c.relative_humidity_2m, code: c.weather_code, label: CODES[c.weather_code as number] ?? "—" };
}

export async function geocode(city: string): Promise<{ name: string; latitude: number; longitude: number } | null> {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
  const j = await r.json();
  const g = j.results?.[0];
  return g ? { name: `${g.name}${g.country ? ", " + g.country : ""}`, latitude: g.latitude, longitude: g.longitude } : null;
}

export function weatherTip(w: Weather): string {
  if (w.temp >= 30) return "Hot day — check soil on outdoor and sunny-window plants this evening.";
  if (w.temp <= 5) return "Cold snap — move tender outdoor plants inside and skip fertilizing.";
  if (w.humidity < 35) return "Dry air — tropical plants will appreciate grouping or a humidity tray.";
  if (w.code >= 61 && w.code <= 82) return "Rain today — skip watering checks for outdoor pots with drainage.";
  return "Mild conditions — a good day for routine soil checks.";
}
