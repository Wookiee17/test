import { MapPin } from "lucide-react";
import { ContactData } from "@/types";
import { Card } from "@/components/ui/card";
import CardActions from "@/components/ui/CardActions";
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  Snowflake,
  CloudFog,
  CloudDrizzle,
  CloudLightning,
} from "lucide-react";

interface ContactLocationsCardProps {
  data: ContactData;
}

export default function ContactLocationsCard({ data }: ContactLocationsCardProps) {
  if (!data.place_list || data.place_list.length === 0) {
    return null;
  }

  // Weather helpers
  type CityWeather = {
    conditions?: string;
    description?: string;
    temp_celsius?: number;
    feels_like_celsius?: number;
    temp_fahrenheit?: number;
    feels_like_fahrenheit?: number;
    icon?: string;
  };
  type WeatherMap = Record<string, CityWeather>;
  const weatherData = (
    data as ContactData & { weather?: WeatherMap }
  ).weather;

  const getIconFor = (icon?: string) => {
    switch ((icon || "").toLowerCase()) {
      case "clear-day":
        return <Sun className="h-4 w-4 text-yellow-400" />;
      case "clear-night":
        return <Moon className="h-4 w-4 text-indigo-300" />;
      case "partly-cloudy-day":
        return <CloudSun className="h-4 w-4 text-yellow-300" />;
      case "partly-cloudy-night":
        return <CloudMoon className="h-4 w-4 text-indigo-300" />;
      case "cloudy":
        return <Cloud className="h-4 w-4 text-slate-300" />;
      case "rain":
        return <CloudRain className="h-4 w-4 text-blue-300" />;
      case "drizzle":
        return <CloudDrizzle className="h-4 w-4 text-blue-300" />;
      case "thunderstorm":
        return <CloudLightning className="h-4 w-4 text-yellow-300" />;
      case "snow":
        return <Snowflake className="h-4 w-4 text-cyan-200" />;
      case "fog":
      case "mist":
        return <CloudFog className="h-4 w-4 text-slate-300" />;
      default:
        return <Cloud className="h-4 w-4 text-slate-300" />;
    }
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Locations</h2>
      <div className="space-y-2">
        {data.place_list.map((place) => {
          const city = place.city || "";
          const weatherForCity = city && weatherData ? weatherData[city] : undefined;
          const temp = weatherForCity?.temp_celsius;
          const tempF = weatherForCity?.temp_fahrenheit;

          return (
            <div key={place.id} className="text-xs flex items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-teams-foreground/90">
                <MapPin className="h-4 w-4 mt-0.5 text-teams-muted" />
                <span>
                  {[place.city, place.state, place.country].filter(Boolean).join(", ")}
                </span>
              </div>

              {weatherForCity && (
                <div className="flex items-center gap-2 text-xs text-teams-foreground/80">
                  {getIconFor(weatherForCity.icon)}
                  {(typeof temp === "number" || typeof tempF === "number") && (
                    <span>
                      {typeof temp === "number" && `${temp.toFixed(1)}Â°C`}
                      {typeof temp === "number" && typeof tempF === "number" && " / "}
                      {typeof tempF === "number" && `${tempF.toFixed(1)}Â°F`}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <CardActions cardName="Locations" />
    </div>
  );
}

