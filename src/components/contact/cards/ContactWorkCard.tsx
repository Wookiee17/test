import { Calendar, MoreHorizontal, Building2 } from "lucide-react";
import { ContactData } from "@/types";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toTitleCase, GoLang_Company_Url, API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { CardLoadingState, CardError } from "@/types/loading";
import { normalizeApiError } from "@/utils/cardLoadingUtils";

interface ContactWorkCardProps {
  data: ContactData;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  loadingState?: CardLoadingState;
  onLoadingComplete?: (data: unknown) => void;
  onLoadingError?: (error: CardError) => void;
}

export default function ContactWorkCard({ data, onCompanyClick }: ContactWorkCardProps) {
  if (!data.work_list || data.work_list.length === 0) {
    return null;
  }

  const visibleWork = data.work_list.slice(0, 5);
  const hasMore = data.work_list.length > 5;
  const [loadingWorkId, setLoadingWorkId] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<Record<string, { domain?: string }>>({});

  const openCompanyTab = (companyId: string, companyName?: string, domain?: string) => {
    if (!companyId) return;

    // If callback is provided (e.g., from TabManager via Meeting/Contact tab context), use it
    if (onCompanyClick) {
      onCompanyClick(companyId, companyName || domain || "Company", domain ? `https://${domain}` : undefined);
      return;
    }

    // Fallback to existing navigation behavior
    const eventDetail = {
      id: companyId,
      name: companyName || domain || "Company",
      website: domain ? `https://${domain}` : undefined,
    };

    const navigateEvent = new CustomEvent("navigateToCompany", { detail: eventDetail });
    window.dispatchEvent(navigateEvent);
  };

  const fetchCompanyIdByDomain = async (domain: string) => {
    const authToken = localStorage.getItem('authToken') || '';
    const response = await fetch(
      `${API_BASE_URL}/1A2B3C4D?query=${encodeURIComponent(domain)}&${getAppVersionParam()}`,
      {
        method: 'GET',
        headers: {
          accept: 'application/json',
          authToken,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch company details');
    }

    const result = await response.json();
    const candidates = Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.companies)
          ? result.companies
          : Array.isArray(result?.Companies)
            ? result.Companies
            : null;

    const primaryData = candidates && candidates.length > 0 ? candidates[0] : result?.data ?? result ?? {};

    const companyId =
      primaryData?.id ||
      primaryData?.company_id ||
      primaryData?.companyId ||
      primaryData?.company?.id ||
      result?.company_id ||
      result?.companyId;

    const companyName =
      primaryData?.name ||
      primaryData?.company_name ||
      primaryData?.companyName ||
      primaryData?.company?.name;

    const resolvedDomain =
      primaryData?.domain ||
      primaryData?.company_domain ||
      domain;

    if (!companyId) {
      throw new Error('Company not found for provided domain');
    }

    openCompanyTab(companyId, companyName, resolvedDomain);
    toast({
      title: "Company opened",
      description: "Navigated to company details.",
    });
  };

  const fetchCompanyDomain = async (linkedinUrl: string, workId: string) => {
    if (!linkedinUrl) {
      toast({
        title: "Error",
        description: "No LinkedIn URL available for this company",
        variant: "destructive",
      });
      return;
    }

    setLoadingWorkId(workId);
    try {
      const encodedUrl = encodeURIComponent(linkedinUrl);
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/0F3A1C2D?x-client=saleslife&linkedin=${encodedUrl}`,
        {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'authToken': authToken || '',
          },
        }
      );

      if (!response.ok) {
        toast({
          title: "No domain found",
          description: "No domain found for selected company",
        });
        return;
      }

      const result = await response.json();
      const domain = result?.data?.domain || result?.domain;
      if (!domain) {
        toast({
          title: "No domain found",
          description: "No domain found for selected company",
        });
        return;
      }

      setCompanyData(prev => ({
        ...prev,
        [workId]: { domain }
      }));

      await fetchCompanyIdByDomain(domain);
    } catch (error) {
      console.error('Error fetching company domain:', error);
      toast({
        title: "No domain found",
        description: "No domain found for selected company",
      });
    } finally {
      setLoadingWorkId(null);
    }
  };

  const WorkItem = ({ work }: { work: (typeof data.work_list)[0] }) => (
    <div className="border-l-2 border-teams-divider pl-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {!!work.company_logo && (
            <img
              src={work.company_logo}
              alt=""
              className="w-6 h-6 rounded-sm object-contain bg-teams-card border border-teams-border flex-shrink-0"
            />
          )}
          <p className="text-sm font-medium">{toTitleCase(work.company_name)}</p>
        </div>
        {work.linkedin && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchCompanyDomain(work.linkedin, work.id || work.company_name)}
            disabled={loadingWorkId === (work.id || work.company_name)}
            className="flex-shrink-0"
          >
            {loadingWorkId === (work.id || work.company_name) ? (
              <Skeleton className="w-4 h-4 rounded" />
            ) : (
              <Building2 className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {toTitleCase(work.position || work.role)}
      </p>
      {work.employment_type && (
        <p className="text-xs text-muted-foreground">
          {toTitleCase(work.employment_type)}
        </p>
      )}
      {(work.from || work.to || work.is_current) && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {work.from || "Unknown"} -{" "}
          {work.is_current ? "Present" : work.to || "Unknown"}
        </p>
      )}
      {work.domain && (
        <p className="text-xs text-muted-foreground mt-1">
          <strong>Company Website:</strong>{" "}
          <a
            href={`https://${work.domain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teams-link hover:underline"
          >
            {work.domain}
          </a>
        </p>
      )}
    </div>
  );

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Work Experience
      </h2>
      <div className="space-y-4">
        {visibleWork.map((work) => (
          <WorkItem key={work.id} work={work} />
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Work Experience" />
        {hasMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.work_list.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Work Experience History</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <div className="space-y-4">
                  {data.work_list.map((work) => (
                    <WorkItem key={work.id} work={work} />
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

