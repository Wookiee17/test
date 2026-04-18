import React, { useMemo } from "react";
import { Pickaxe, GraduationCap, MapPin, MessageSquare, MoreHorizontal } from "lucide-react";
import { ContactData } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { useContactCardData } from "../hooks/useContactCardData";
import { TranslatableText } from "@/components/common/TranslatableText";

interface Props {
  data: ContactData;
  contactId: string;
}

export default function ContactIcebreakersCard({ data, contactId }: Props) {
  const { data: conversationStarters, isLoading: loadingCS, error: errorCS } = useContactCardData<string[]>({
    contactId,
    cardType: "icebreakers",
    enabled: !!contactId,
    fetchFn: async (signal) => {
      const authToken = localStorage.getItem("authToken") || "";
      const url = `${Person_enrichment_GoLang_API_BASE_URL}/773F2795?contact_id=${encodeURIComponent(
        contactId
      )}&x-client=saleslife`;
      const resp = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json", authToken },
        signal,
      });
      if (!resp.ok) {
        throw new Error("Unable to load icebreakers");
      }
      const json = await resp.json();
      const list: string[] = json?.data?.summary || [];
      return Array.isArray(list) ? list : [];
    },
  });

  const starters = conversationStarters || [];

  const cityFacts = (data as ContactData & { fun_fact_city?: Record<string, string> }).fun_fact_city;
  const collegeFacts = (data as ContactData & { fun_fact_college?: Record<string, string> }).fun_fact_college;

  const cityKeys: string[] = useMemo(() => {
    if (!cityFacts) return [];
    const keys = Object.keys(cityFacts).filter((k) => Boolean(cityFacts[k]));
    return Array.from(new Set(keys));
  }, [cityFacts]);

  const collegeKeys: string[] = useMemo(() => {
    if (!collegeFacts) return [];
    const keys = Object.keys(collegeFacts).filter((k) => Boolean(collegeFacts[k]));
    return Array.from(new Set(keys));
  }, [collegeFacts]);

  const primaryCity = cityKeys[0];
  const primaryCollege = collegeKeys[0];

  const hasAnyFunFacts = (cityFacts && cityKeys.length > 0) || (collegeFacts && collegeKeys.length > 0);

  const showMore = (cityFacts && cityKeys.length > 1) || (collegeFacts && collegeKeys.length > 1);

  if (loadingCS) {
    return (
      <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 animate-pulse">
        <div className="flex items-center mb-4">
          <div className="h-5 w-5 bg-teams-skeleton rounded mr-2"></div>
          <div className="h-4 w-1/4 bg-teams-skeleton rounded"></div>
        </div>
        <div className="space-y-3">
          <div className="h-3 w-3/4 bg-teams-skeleton rounded"></div>
          <div className="h-3 w-5/6 bg-teams-skeleton rounded"></div>
          <div className="h-3 w-2/3 bg-teams-skeleton rounded"></div>
        </div>
      </div>
    );
  }

  if (!hasAnyFunFacts && starters.length === 0 && !loadingCS) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <Pickaxe className="h-5 w-5 text-teams-primary mr-2" />
          <h3 className="text-xs font-semibold">Icebreakers</h3>
        </div>
      </div>

      {errorCS && (
        <div className="text-xs text-teams-foreground-muted mb-3">
          {errorCS.trim().startsWith("{") || errorCS.includes('"success"')
            ? "Unable to load icebreakers"
            : errorCS}
        </div>
      )}

      {/* Conversation starters - show only when we have items (placed above fun facts) */}
      {starters.length > 0 && (
        <div className="mt-2 mb-4">
          <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
            <MessageSquare className="h-4 w-4 text-teams-muted" />
            <span className="font-medium">Conversation starters</span>
          </div>
          <ul className="list-disc pl-5 space-y-2">
            {starters.map((item, idx) => (
              <li key={idx} className="text-xs text-teams-foreground">
                <TranslatableText text={item} className="text-xs text-teams-foreground" as="span" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Fun facts preview */}
      {hasAnyFunFacts && (
        <div className="space-y-4">
          {primaryCity && cityFacts?.[primaryCity] && (
            <div>
              <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
                <MapPin className="h-4 w-4 text-teams-muted" />
                <span className="font-medium">Fun fact about city</span>
              </div>
              <div className="text-xs text-teams-foreground">
                <span className="font-medium">{primaryCity}: </span>
                <TranslatableText text={cityFacts[primaryCity]} className="text-xs text-teams-foreground" as="span" />
              </div>
            </div>
          )}

          {primaryCollege && collegeFacts?.[primaryCollege] && (
            <div>
              <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
                <GraduationCap className="h-4 w-4 text-teams-muted" />
                <span className="font-medium">Fun fact about college</span>
              </div>
              <div className="text-xs text-teams-foreground">
                <span className="font-medium">{primaryCollege}: </span>
                <TranslatableText text={collegeFacts[primaryCollege]} className="text-xs text-teams-foreground" as="span" />
              </div>
            </div>
          )}
        </div>
      )}



      {/* Actions and More */}
      <div className="mt-4 flex justify-between items-center">
        <CardActions className="mr-2" cardName="Icebreakers" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-teams-link hover:text-teams-link-hover">
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Icebreakers</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-6">
                {starters.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
                      <MessageSquare className="h-4 w-4 text-teams-muted" />
                      <span className="font-medium">Conversation starters</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-2">
                      {starters.map((item, idx) => (
                        <li key={`cs-${idx}`} className="text-xs text-teams-foreground">
                          <TranslatableText text={item} className="text-xs text-teams-foreground" as="span" />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {cityFacts && cityKeys.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
                      <MapPin className="h-4 w-4 text-teams-muted" />
                      <span className="font-medium">Fun facts about city</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-2">
                      {cityKeys.map((city, idx) => {
                        const fact = cityFacts[city!];
                        if (!fact) return null;
                        return (
                          <li key={`city-${city}-${idx}`} className="text-xs text-teams-foreground">
                            <span className="font-medium">{city}: </span>
                            <TranslatableText text={fact} className="text-xs text-teams-foreground" as="span" />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {collegeFacts && collegeKeys.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
                      <GraduationCap className="h-4 w-4 text-teams-muted" />
                      <span className="font-medium">Fun facts about college</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-2">
                      {collegeKeys.map((school, idx) => {
                        const fact = collegeFacts[school!];
                        if (!fact) return null;
                        return (
                          <li key={`college-${school}-${idx}`} className="text-xs text-teams-foreground">
                            <span className="font-medium">{school}: </span>
                            <TranslatableText text={fact} className="text-xs text-teams-foreground" as="span" />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

