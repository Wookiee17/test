import React, { useEffect, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { GoLang_API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";

interface ContactEvent {
  id?: string;
  title?: string;
  name?: string;
  subject?: string;
  type?: string;
  category?: string;
  date?: string;
  event_date?: string;
  timestamp?: string;
  start?: string;
  start_time?: string;
  location?: string;
  description?: string;
  link?: string | null;
  htmlbody?: string | null;
  [key: string]: unknown;
}

interface EventsResponse {
  data?: {
    events?: ContactEvent[];
    count?: number;
  };
}

interface ContactEventsCardProps {
  email: string;
}

const ContactEventsCard: React.FC<ContactEventsCardProps> = ({ email }) => {
  const [events, setEvents] = useState<ContactEvent[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState<number>(0);

  useEffect(() => {
    const fetchEvents = async () => {
      if (!email) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const authToken = localStorage.getItem("authToken") || "";
        const url = `${GoLang_API_BASE_URL}/44F2B16A?x-client=saleslife&email=${encodeURIComponent(
          email
        )}`;

        const response = await fetch(url, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch events: ${response.status}`);
        }

        const json: EventsResponse = await response.json();
        const eventsData = json?.data?.events || [];
        const count =
          typeof json?.data?.count === "number"
            ? json.data.count
            : eventsData.length;

        setEvents(eventsData);
        setTotalCount(count);
        setPageIndex(0);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Failed to load events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [email]);

  const getEventTitle = (event: ContactEvent): string => {
    return (
      event.title || event.name || event.subject || event.type || "Event"
    );
  };

  const getEventSubtitle = (event: ContactEvent): string => {
    const rawDate =
      event.date ||
      event.event_date ||
      event.timestamp ||
      event.start ||
      event.start_time;

    if (!rawDate) {
      return event.category || event.type || "";
    }

    const date = new Date(String(rawDate));
    if (isNaN(date.getTime())) {
      return event.category || event.type || String(rawDate);
    }

    const datePart = date.toLocaleDateString();
    const timePart = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    return `${datePart} • ${timePart}`;
  };

  const getEventLocation = (event: ContactEvent): string => {
    const raw = (event.location || event.description || "") as string;
    if (!raw) return "";

    const text = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!text) return "";

    return text.length > 120 ? `${text.slice(0, 117)}...` : text;
  };

  const handleEventClick = (event: ContactEvent) => {
    const rawUrl = (event.link as string | undefined) || (event.htmlbody as string | undefined);
    if (!rawUrl) {
      return;
    }

    if (typeof window !== "undefined") {
      try {
        window.open(rawUrl, "_blank", "noopener,noreferrer");
      } catch (err) {
        console.error("Failed to open meeting link:", err);
      }
    }
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xs font-semibold flex items-center text-teams-foreground">
          <Calendar className="w-5 h-5 mr-2 text-teams-accent" />
          Events
        </h2>
        {!loading && !error && totalCount > 0 && (
          <span className="text-xs text-muted-foreground">
            {totalCount} {totalCount === 1 ? "meeting" : "meetings"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-24">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teams-accent" />
        </div>
      ) : error ? (
        <div className="text-xs text-red-500 p-3 text-center bg-red-50/40 rounded-md">
          {error}
        </div>
      ) : events.length === 0 ? (
        <div className="text-xs text-muted-foreground p-3 text-center">
          No events found for this contact
        </div>
      ) : (
        <div className="space-y-3">
          {events
            .slice(pageIndex * 3, pageIndex * 3 + 3)
            .map((event, index) => (
            <div
              key={event.id || index}
              className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
              onClick={() => handleEventClick(event)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm text-teams-foreground line-clamp-1">
                    {getEventTitle(event)}
                  </h3>
                  <div className="mt-1 flex items-center text-xs text-muted-foreground">
                    <Clock className="w-3 h-3 mr-1" />
                    <span className="truncate">{getEventSubtitle(event)}</span>
                  </div>
                  {getEventLocation(event) && (
                    <div className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {getEventLocation(event)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {events.length > 3 && (
            <div className="mt-2 flex justify-between text-xs text-teams-link">
              {pageIndex > 0 ? (
                <button
                  type="button"
                  className="hover:text-teams-link-hover"
                  onClick={() =>
                    setPageIndex((prev) => (prev > 0 ? prev - 1 : prev))
                  }
                >
                  Previous 3
                </button>
              ) : (
                <span />
              )}

              {(pageIndex + 1) * 3 < events.length && (
                <button
                  type="button"
                  className="ml-auto hover:text-teams-link-hover"
                  onClick={() =>
                    setPageIndex((prev) =>
                      (prev + 1) * 3 < events.length ? prev + 1 : prev
                    )
                  }
                >
                  Next 3
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <CardActions cardName="Events" />
    </div>
  );
};

export default ContactEventsCard;



