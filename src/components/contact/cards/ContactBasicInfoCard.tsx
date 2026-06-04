import { ContactData, ContactApiResponse } from "@/types";
import {
  User2,
  Linkedin,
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
import { toTitleCase } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";
import React from "react";
import { toast } from "@/components/ui/use-toast";

interface ContactBasicInfoCardProps {
  data: ContactData | ContactApiResponse;
  outreachCooldown?: string; // ISO date string from OutreachTask.FollowUpOn
  headerSlot?: React.ReactNode; // SAL-597: optional control rendered in the name row (e.g. stage selector)
}

function getWeatherIcon(icon?: string) {
  switch ((icon || "").toLowerCase()) {
    case "clear-day":
      return <Sun className="h-3.5 w-3.5 text-yellow-400" />;
    case "clear-night":
      return <Moon className="h-3.5 w-3.5 text-indigo-300" />;
    case "partly-cloudy-day":
      return <CloudSun className="h-3.5 w-3.5 text-yellow-300" />;
    case "partly-cloudy-night":
      return <CloudMoon className="h-3.5 w-3.5 text-indigo-300" />;
    case "cloudy":
      return <Cloud className="h-3.5 w-3.5 text-slate-300" />;
    case "rain":
      return <CloudRain className="h-3.5 w-3.5 text-blue-300" />;
    case "drizzle":
      return <CloudDrizzle className="h-3.5 w-3.5 text-blue-300" />;
    case "thunderstorm":
      return <CloudLightning className="h-3.5 w-3.5 text-yellow-300" />;
    case "snow":
      return <Snowflake className="h-3.5 w-3.5 text-cyan-200" />;
    case "fog":
    case "mist":
      return <CloudFog className="h-3.5 w-3.5 text-slate-300" />;
    default:
      return <Cloud className="h-3.5 w-3.5 text-slate-300" />;
  }
}

export default function ContactBasicInfoCard({ data, outreachCooldown, headerSlot }: ContactBasicInfoCardProps) {
  const contactData = 'data' in data ? data.data : data;
  const profilePic = contactData.profile_pic;
  const cacheBustedProfilePic = (() => {
    if (!profilePic) return "";
    const cacheKey = Date.now().toString();
    const separator = profilePic.includes("?") ? "&" : "?";
    return `${profilePic}${separator}cb=${cacheKey}`;
  })();
  const currentPlace = Array.isArray(contactData.place_list)
    ? contactData.place_list.find((place) => place.is_current)
    : undefined;

  const currentLocationLabel = currentPlace
    ? [currentPlace.city, currentPlace.state, currentPlace.country]
      .filter(Boolean)
      .join(", ")
    : "";

  let currentWeatherTempLabel = "";
  let currentWeatherIcon: JSX.Element | null = null;
  if (currentPlace && contactData.weather && currentPlace.city) {
    const weatherForCity = contactData.weather[currentPlace.city];
    if (weatherForCity) {
      const tempC = weatherForCity.temp_celsius;
      const tempF = weatherForCity.temp_fahrenheit;

      currentWeatherIcon = getWeatherIcon(weatherForCity.icon);

      const tempParts: string[] = [];
      if (typeof tempC === "number") {
        tempParts.push(`${tempC.toFixed(1)}°C`);
      }
      if (typeof tempF === "number") {
        tempParts.push(`${tempF.toFixed(1)}°F`);
      }

      const tempLabel = tempParts.join(" / ");
      currentWeatherTempLabel = tempLabel;
    }
  }
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      {/* <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Basic Information</h2> */}
      <div className="flex gap-6 mb-4 items-center">
        <div className="flex-shrink-0 flex items-center justify-center">
          {profilePic ? (
            <img
              src={cacheBustedProfilePic}
              alt={`${toTitleCase(contactData.first_name)} ${toTitleCase(contactData.last_name)}`}
              className="w-20 h-20 rounded-full object-cover border-2 border-teams-border"
            />
          ) : (
            <div className="w-20 h-20 rounded-full border-2 border-teams-border bg-teams-hover flex items-center justify-center">
              <User2 className="w-12 h-12 text-teams-foreground/50" />
            </div>
          )}
        </div>
        <div className="flex-grow space-y-2 min-w-0">
          {contactData.display_name && (
            <div className="flex items-center gap-2">
              <p className="text-xs">
                {toTitleCase(contactData.display_name)}
              </p>
              {contactData.linkedin_url && (
                <button
                  type="button"
                  className="p-1 rounded hover:bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    const linkedinUrl = contactData.linkedin_url?.startsWith("http")
                      ? contactData.linkedin_url
                      : `https://linkedin.com/in/${contactData.linkedin_url?.replace(/^\/+/g, "")}`;
                    const newWindow = window.open(linkedinUrl, 'linkedin_window', 'noopener,noreferrer,width=1024,height=768');
                    if (!newWindow) {
                      toast({ title: "Popup blocked", description: "Please allow popups for this site to open LinkedIn profiles." });
                    }
                  }}
                  title="View LinkedIn profile"
                >
                  <Linkedin className="w-4 h-4 text-blue-600" />
                </button>
              )}
              {/* SAL-597: manual stage override (dropdown) next to the name */}
              {headerSlot}
            </div>
          )}
          {/* Fallback: if there is no display name, still show the stage control */}
          {!contactData.display_name && headerSlot && (
            <div className="flex items-center">{headerSlot}</div>
          )}
          {(contactData.current_work?.company_name || contactData.current_work?.position) && (
            <div className="flex flex-col gap-1 text-sm">
              {contactData.current_work?.company_name && <span>{contactData.current_work.company_name}</span>}
              {contactData.current_work?.position && <span>{contactData.current_work.position}</span>}
            </div>
          )}
          {currentLocationLabel && (
            <p className="text-xs text-teams-foreground/80">
              {currentLocationLabel}
            </p>
          )}
          {(currentWeatherIcon || currentWeatherTempLabel) && (
            <p className="text-xs text-teams-foreground/80 flex items-center gap-1">
              {currentWeatherIcon && <span>{currentWeatherIcon}</span>}
              {currentWeatherTempLabel && <span>{currentWeatherTempLabel}</span>}
            </p>
          )}
          {/* {data.gender && (
            <p className="text-xs">
              {data.gender}
            </p>
          )}
          {data.birth_year && (
            <p className="text-xs">
              {data.birth_year}
            </p>
          )} */}
        </div>
      </div>
      {(Array.isArray(contactData.bio_key_points) && contactData.bio_key_points.length > 0) ? (
        <div className="border-t border-teams-border pt-4">
          <h3 className="text-xs font-medium mb-2">Bio</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-teams-foreground">
            {contactData.bio_key_points.map((point, idx) => (
              <li key={idx} className="break-words">{point}</li>
            ))}
          </ul>
        </div>
      ) : (
        contactData.bio && (
          <div className="border-t border-teams-border pt-4">
            <h3 className="text-xs font-medium mb-2">Bio</h3>
            <p className="text-xs text-teams-foreground whitespace-pre-wrap break-words">{contactData.bio}</p>
          </div>
        )
      )}
      <CardActions cardName="Basic Information" />
    </div>
  );
}


