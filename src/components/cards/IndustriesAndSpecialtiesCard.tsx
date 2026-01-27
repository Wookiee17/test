import { Briefcase, Tags } from "lucide-react";
import CardActions from "../ui/CardActions";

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
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {allIndustries.map((industry, index) => (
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
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {specialities.map((specialty, index) => (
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

