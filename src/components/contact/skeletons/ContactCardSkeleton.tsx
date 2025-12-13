import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

// Card skeleton variants for different card types
type CardSkeletonVariant =
    | "basic-info"
    | "contact-info"
    | "locations"
    | "work"
    | "education"
    | "languages"
    | "icebreakers"
    | "linkedin-posts"
    | "personality"
    | "communication"
    | "what-to-say"
    | "interests"
    | "conversation-starters"
    | "inside-9-to-5"
    | "off-the-clock"
    | "dms"
    | "emails"
    | "email-personalization"
    | "events"
    | "generic";

interface ContactCardSkeletonProps {
    variant?: CardSkeletonVariant;
}

// Basic Info Card Skeleton - larger card with avatar, name, title
function BasicInfoSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-start gap-4">
                <Skeleton className="w-16 h-16 rounded-full" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                </div>
            </div>
            <div className="mt-4 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
            </div>
        </div>
    );
}

// Contact Info Card Skeleton - email, phone, linkedin
function ContactInfoSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-2">
                        <Skeleton className="w-4 h-4 rounded" />
                        <Skeleton className="h-3 w-3/4" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Locations Card Skeleton
function LocationsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-24" />
            </div>
            <div className="space-y-2">
                {[1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-2">
                        <Skeleton className="w-3 h-3 rounded-full" />
                        <Skeleton className="h-3 w-2/3" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Work Experience Card Skeleton
function WorkSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-36" />
            </div>
            <div className="space-y-3">
                {[1, 2].map((i) => (
                    <div key={i} className="border-l-2 border-muted pl-3 space-y-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-3 w-1/3" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Education Card Skeleton
function EducationSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2">
                {[1, 2].map((i) => (
                    <div key={i} className="space-y-1">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Languages Card Skeleton
function LanguagesSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-6 w-16 rounded-full" />
                ))}
            </div>
        </div>
    );
}

// Icebreakers Card Skeleton
function IcebreakersSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="p-2 bg-muted/30 rounded">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5 mt-1" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// LinkedIn Posts Card Skeleton
function LinkedInPostsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-40" />
            </div>
            <div className="space-y-3">
                {[1, 2].map((i) => (
                    <div key={i} className="p-3 bg-muted/20 rounded space-y-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-5/6" />
                        <Skeleton className="h-3 w-2/3" />
                        <div className="flex gap-4 mt-2">
                            <Skeleton className="h-3 w-12" />
                            <Skeleton className="h-3 w-12" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Personality Card Skeleton
function PersonalitySkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-1">
                        <div className="flex justify-between">
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-3 w-8" />
                        </div>
                        <Skeleton className="h-2 w-full rounded-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Communication Card Skeleton
function CommunicationSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-40" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/5" />
            </div>
        </div>
    );
}

// What to Say / What not to Say Card Skeleton
function WhatToSaySkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-2">
                        <Skeleton className="w-4 h-4 rounded mt-0.5" />
                        <Skeleton className="h-3 w-5/6" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Interests Card Skeleton
function InterestsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-7 w-20 rounded-full" />
                ))}
            </div>
        </div>
    );
}

// Conversation Starters Card Skeleton
function ConversationStartersSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-44" />
            </div>
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="p-2 bg-muted/30 rounded">
                        <Skeleton className="h-3 w-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Inside 9 to 5 / Off the Clock Card Skeleton
function TimeBasedSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2">
                {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-3 w-full" />
                ))}
            </div>
        </div>
    );
}

// DMs Card Skeleton
function DMsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-20" />
            </div>
            <div className="space-y-3">
                {[1, 2].map((i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                        <div className={`w-3/4 p-3 rounded-lg ${i % 2 === 0 ? 'bg-primary/10' : 'bg-muted/30'}`}>
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-4/5 mt-1" />
                            <Skeleton className="h-2 w-16 mt-2" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Emails Card Skeleton
function EmailsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-20" />
            </div>
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="p-3 bg-muted/20 rounded border border-muted/30">
                        <div className="flex justify-between items-start mb-2">
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5 mt-1" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// Email Personalization Card Skeleton
function EmailPersonalizationSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-44" />
            </div>
            <div className="space-y-3">
                <div className="flex gap-2 mb-3">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-8 w-24 rounded" />
                    ))}
                </div>
                <div className="p-3 bg-muted/20 rounded">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-5/6 mt-1" />
                    <Skeleton className="h-3 w-4/5 mt-1" />
                    <Skeleton className="h-3 w-3/4 mt-1" />
                </div>
            </div>
        </div>
    );
}

// Events Card Skeleton
function EventsSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-3">
                {[1, 2].map((i) => (
                    <div key={i} className="p-3 bg-muted/20 rounded">
                        <Skeleton className="h-4 w-3/4" />
                        <div className="flex gap-4 mt-2">
                            <Skeleton className="h-3 w-20" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Generic Card Skeleton
function GenericSkeleton() {
    return (
        <div className="bg-card rounded-lg p-4 border border-input mb-4">
            <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-3 w-3/4" />
            </div>
        </div>
    );
}

// Main ContactCardSkeleton component
export default function ContactCardSkeleton({ variant = "generic" }: ContactCardSkeletonProps) {
    switch (variant) {
        case "basic-info":
            return <BasicInfoSkeleton />;
        case "contact-info":
            return <ContactInfoSkeleton />;
        case "locations":
            return <LocationsSkeleton />;
        case "work":
            return <WorkSkeleton />;
        case "education":
            return <EducationSkeleton />;
        case "languages":
            return <LanguagesSkeleton />;
        case "icebreakers":
            return <IcebreakersSkeleton />;
        case "linkedin-posts":
            return <LinkedInPostsSkeleton />;
        case "personality":
            return <PersonalitySkeleton />;
        case "communication":
            return <CommunicationSkeleton />;
        case "what-to-say":
            return <WhatToSaySkeleton />;
        case "interests":
            return <InterestsSkeleton />;
        case "conversation-starters":
            return <ConversationStartersSkeleton />;
        case "inside-9-to-5":
        case "off-the-clock":
            return <TimeBasedSkeleton />;
        case "dms":
            return <DMsSkeleton />;
        case "emails":
            return <EmailsSkeleton />;
        case "email-personalization":
            return <EmailPersonalizationSkeleton />;
        case "events":
            return <EventsSkeleton />;
        default:
            return <GenericSkeleton />;
    }
}

// Export grouped skeleton sets for each tab
export function PersonalIntelligenceSkeletons() {
    return (
        <>
            <ContactCardSkeleton variant="basic-info" />
            <ContactCardSkeleton variant="contact-info" />
            <ContactCardSkeleton variant="locations" />
            <ContactCardSkeleton variant="work" />
            <ContactCardSkeleton variant="education" />
            <ContactCardSkeleton variant="languages" />
            <ContactCardSkeleton variant="icebreakers" />
            <ContactCardSkeleton variant="linkedin-posts" />
        </>
    );
}

export function BehavioralIntelligenceSkeletons() {
    return (
        <>
            <ContactCardSkeleton variant="personality" />
            <ContactCardSkeleton variant="communication" />
            <ContactCardSkeleton variant="what-to-say" />
            <ContactCardSkeleton variant="what-to-say" />
            <ContactCardSkeleton variant="conversation-starters" />
            <ContactCardSkeleton variant="inside-9-to-5" />
            <ContactCardSkeleton variant="off-the-clock" />
        </>
    );
}

export function ProspectingIntelligenceSkeletons() {
    return (
        <>
            <ContactCardSkeleton variant="dms" />
            <ContactCardSkeleton variant="emails" />
            <ContactCardSkeleton variant="email-personalization" />
            <ContactCardSkeleton variant="events" />
        </>
    );
}
