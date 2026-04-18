import { Briefcase, Tags } from "lucide-react";
import { useState, useEffect } from "react";
import CardActions from "../ui/CardActions";
import { TranslateIcon } from "@/components/common/TranslateIcon";

interface IndustriesAndSpecialtiesCardProps {
    allIndustries?: string[] | null;
    specialities?: string[] | null;
}

export default function IndustriesAndSpecialtiesCard({
    allIndustries,
    specialities
}: IndustriesAndSpecialtiesCardProps) {
    const hasIndustries = allIndustries && allIndustries.length > 0;
    const hasSpecialities = specialities && specialities.length > 0;

    // Join specialties/industries for group-level language detection (individual tags are too short)
    const specialtiesJoined = specialities ? specialities.join(', ') : '';
    const industriesJoined = allIndustries ? allIndustries.join(', ') : '';
    const [displaySpecialties, setDisplaySpecialties] = useState<string[]>(specialities || []);
    const [displayIndustries, setDisplayIndustries] = useState<string[]>(allIndustries || []);

    useEffect(() => { setDisplaySpecialties(specialities || []); }, [specialities]);
    useEffect(() => { setDisplayIndustries(allIndustries || []); }, [allIndustries]);

    if (!hasIndustries && !hasSpecialities) {
        return null;
    }

    return (
        <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
            <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
                <Briefcase className="w-5 h-5 text-teams-accent" />
                Industries & Specialties
            </h2>

            <div className="space-y-4">
                {hasIndustries && (
                    <div>
                        <h3 className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            Industries
                            <TranslateIcon
                                text={industriesJoined}
                                onTranslated={(translated) => setDisplayIndustries(translated.split(', '))}
                                onRestored={() => setDisplayIndustries(allIndustries || [])}
                            />
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {displayIndustries.map((industry, index) => (
                                <span
                                    key={index}
                                    className="px-2 py-1 bg-teams-hover text-teams-foreground text-xs rounded-md"
                                >
                                    {industry}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {hasSpecialities && (
                    <div>
                        <h3 className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                            <Tags className="w-3 h-3" />
                            Specialties
                            <TranslateIcon
                                text={specialtiesJoined}
                                onTranslated={(translated) => setDisplaySpecialties(translated.split(', '))}
                                onRestored={() => setDisplaySpecialties(specialities || [])}
                            />
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {displaySpecialties.map((specialty, index) => (
                                <span
                                    key={index}
                                    className="px-2 py-1 bg-teams-accent/10 text-teams-accent text-xs rounded-md"
                                >
                                    {specialty}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <CardActions cardName="Industries & Specialties" />
        </div>
    );
}

