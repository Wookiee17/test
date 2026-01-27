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
import React, { useMemo } from "react";

interface ContactBasicInfoCardProps {
  data: ContactData | ContactApiResponse;
  outreachCooldown?: string; // ISO date string from OutreachTask.FollowUpOn
}

// Helper to determine outreach priority color (same logic as in ContactListSimple)
function getOutreachPriorityColor(outreachCooldown?: string): string | null {
  if (!outreachCooldown) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cooldownDate = new Date(outreachCooldown);
  cooldownDate.setHours(0, 0, 0, 0);

  const diffTime = cooldownDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    // Due date is in the future (not past) - green
    return "#10B981"; // green
  } else if (diffDays === 0) {
    // Due date is today - yellow
    return "#F59E0B"; // yellow/amber
  } else {
    // Due date is in the past - red
    return "#EF4444"; // red
  }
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

export default function ContactBasicInfoCard({ data, outreachCooldown }: ContactBasicInfoCardProps) {
  const contactData = 'data' in data ? data.data : data;
  const profilePic = contactData.profile_pic;
  const cacheBustedProfilePic = useMemo(() => {
    if (!profilePic) return "";
    const cacheKey = Date.now().toString();
    const separator = profilePic.includes("?") ? "&" : "?";
    return `${profilePic}${separator}cb=${cacheKey}`;
  }, [profilePic]);
  const priorityColor = getOutreachPriorityColor(outreachCooldown);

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
        tempParts.push(`${tempC.toFixed(1)}Â°C`);
      }
      if (typeof tempF === "number") {
        tempParts.push(`${tempF.toFixed(1)}Â°F`);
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
              {contactData.linkedin_url && priorityColor && (
                <div className="relative flex-shrink-0" title="Outreach due">
                  <Linkedin className="w-4 h-4 text-blue-600" />
                  <div
                    className="absolute -top-1 -right-1 w-2 h-2 rounded-full border border-white"
                    style={{ backgroundColor: priorityColor }}
                  />
                </div>
              )}
            </div>
          )}
          {(contactData.email || contactData.email_ids?.length > 0) && (
            <div className="flex flex-col gap-1 text-sm">
              <span>{contactData.current_work?.company_name}</span>
              <span>{contactData.current_work?.position}</span>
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


