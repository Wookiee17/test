import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  Plus,
  X,
  Loader2,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import type { RoleFilterItem } from "@/hooks/useRoleFiltersForList";
import {
  API_BASE_URL,
  GoLang_API_BASE_URL,
  cn,
  CreateCompany,
  EditCompany,
  DeleteCompany,
  getAppVersionParam,
} from "@/lib/utils";
import {
  addCompanyToCache,
  updateCompanyInCache,
  removeCompanyFromCache,
} from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { Company, TeamMember } from "@/types";
import { Badge } from "@/components/ui/badge";
import { SyncLoader } from "react-spinners";
import { trackEvent } from "@/utils/tracking";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type ValidationErrors = {
  name?: string;
  website?: string;
};

const REQUIRED_FIELD_MESSAGES = {
  name: "Company name is required",
  website: "Domain is required",
} as const;

const trimValue = (value?: string) => (value ?? "").trim();

const validateCompanyFields = (
  nameValue: string,
  websiteValue: string
): ValidationErrors => {
  const errors: ValidationErrors = {};
  if (!nameValue) {
    errors.name = REQUIRED_FIELD_MESSAGES.name;
  }
  if (!websiteValue) {
    errors.website = REQUIRED_FIELD_MESSAGES.website;
  }
  return errors;
};

const extractCompanyId = (payload: unknown): string | undefined => {
  if (!payload) return undefined;
  if (typeof payload === "string" || typeof payload === "number") {
    return payload.toString();
  }

  if (typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    const candidates = [data.companyId, data.id];
    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate) {
        return candidate;
      }
      if (typeof candidate === "number") {
        return candidate.toString();
      }
    }

    if (typeof data.data === "object" && data.data !== null) {
      return extractCompanyId(data.data);
    }
  }

  return undefined;
};

type SecondaryNavProps = {
  selectedMenu: string;
  handleGroupClick: (groupName: string) => void;
  selectedCompany: string;
  companies: Company[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddCompany?: (company: Omit<Company, "id">) => void;
  refreshCompanies: (
    pageNum?: number,
    isInitialLoad?: boolean
  ) => Promise<void>;
  setSelectedSecondaryItem?: (item: string | null) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isSearching: boolean;
  onCompanyAdded?: (companyName: string) => void;
  onCompanyDeleted?: (companyId: string) => void;
  onIndustryFilterChange?: (industry: string | null) => void;
  selectedIndustryFilter?: string | null;
  onSortChange?: (sortBy: "name" | "date", order: "asc" | "desc") => void; // New prop for sorting
  sortBy?: "name" | "date";
  sortOrder?: "asc" | "desc";
  roleFilters?: RoleFilterItem[];
  selectedRoleFilterId?: string | null;
  onRoleFilterChange?: (filterId: string | null) => void;
  isTeamManager?: boolean;
  currentUserId?: string;
  teamMembers?: TeamMember[];
  selectedMemberUserIds?: string[];
  onMemberFilterChange?: (ids: string[]) => void;
};

export default function CompanyListSimple({
  selectedSecondaryItem,
  selectedMenu,
  selectedCompany,
  handleGroupClick,
  companies,
  className,
  onAddCompany,
  refreshCompanies,
  setSelectedSecondaryItem,
  searchValue,
  onSearchChange,
  onClearSearch,
  isLoading,
  hasMore,
  onLoadMore,
  isSearching,
  onCompanyAdded,
  onCompanyDeleted,
  onIndustryFilterChange,
  selectedIndustryFilter,
  onSortChange,
  sortBy: controlledSortBy,
  sortOrder: controlledSortOrder,
  roleFilters,
  selectedRoleFilterId,
  onRoleFilterChange,
  isTeamManager = false,
  currentUserId = "",
  teamMembers = [],
  selectedMemberUserIds = [],
  onMemberFilterChange,
}: SecondaryNavProps) {
  const navigate = useNavigate();

  const addNameErrorId = "add-company-name-error";
  const addWebsiteErrorId = "add-company-website-error";
  const editNameErrorId = "edit-company-name-error";
  const editWebsiteErrorId = "edit-company-website-error";

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCompanyForAction, setSelectedCompanyForAction] =
    useState<Company | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [roleFilterExpanded, setRoleFilterExpanded] = useState(false);
  const [memberFilterExpanded, setMemberFilterExpanded] = useState(false);
  const [industryFilterExpanded, setIndustryFilterExpanded] = useState(false);
  const [showSorting, setShowSorting] = useState(false);
  const [sortBy, setSortBy] = useState<"name" | "date">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (controlledSortBy) {
      setSortBy(controlledSortBy);
    }
    if (controlledSortOrder) {
      setSortOrder(controlledSortOrder);
    }
  }, [controlledSortBy, controlledSortOrder]);

  // Team member filter options from API
  const companyMemberFilterOptions = teamMembers.map((m) => ({
    userId: m.id,
    name: `${m.firstName} ${m.lastName}`,
  }));

  // Industry interfaces
  interface Industry {
    id: string; // This will be the 'code' from API
    name: string; // This will be the 'title' from API
  }

  // Interface for the raw industry data from API
  interface IndustryApiItem {
    code: string;
    title: string;
  }

  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(
    selectedIndustryFilter || null
  );
  const [industryFilterSearch, setIndustryFilterSearch] = useState("");
  const [industriesFetched, setIndustriesFetched] = useState(false);

  // Sync selectedIndustry with prop from parent (parent passes name)
  useEffect(() => {
    setSelectedIndustry(selectedIndustryFilter || null);
  }, [selectedIndustryFilter]);

  // Add state for industry dropdown (for add/edit forms)
  const [selectedIndustryForAdd, setSelectedIndustryForAdd] =
    useState<Industry | null>(null);
  const [selectedIndustryForEdit, setSelectedIndustryForEdit] =
    useState<Industry | null>(null);
  const [industrySearchAdd, setIndustrySearchAdd] = useState("");
  const [industrySearchEdit, setIndustrySearchEdit] = useState("");
  const [industryPopoverAddOpen, setIndustryPopoverAddOpen] = useState(false);
  const [industryPopoverEditOpen, setIndustryPopoverEditOpen] = useState(false);
  const [filteredIndustriesAdd, setFilteredIndustriesAdd] = useState<
    Industry[]
  >([]);
  const [filteredIndustriesEdit, setFilteredIndustriesEdit] = useState<
    Industry[]
  >([]);

  // Local refs for infinite scrolling
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  // Refs for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);

  // Fetch industries only once when component mounts
  useEffect(() => {
    if (industriesFetched) return; // Prevent multiple calls

    const fetchIndustries = async () => {
      try {
        // Use the same GoLang API endpoint as ContactListSimple
        const industryEndpoint = `${GoLang_API_BASE_URL}/C3DDE147`;
        console.log(
          "[CompanyListSimple] Fetching industries from GoLang API:",
          industryEndpoint
        );

        const response = await fetch(industryEndpoint, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        });

        console.log(
          "[CompanyListSimple] Industries API response status:",
          response.status
        );

        if (response.ok) {
          const data = await response.json();

          // Handle the GoLang API response structure { data: [{ code, title }] }
          if (data.data && Array.isArray(data.data)) {
            console.log(
              "[CompanyListSimple] Setting industries:",
              data.data.length,
              "items"
            );

            // Map the API response to our expected structure (id, name)
            const formattedIndustries = data.data.map(
              (industry: IndustryApiItem) => ({
                id:
                  industry.code ||
                  `industry-${industry.title
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`,
                name: industry.title,
              })
            );

            setIndustries(formattedIndustries);
            setFilteredIndustriesAdd(formattedIndustries);
            setFilteredIndustriesEdit(formattedIndustries);
            setIndustriesFetched(true);
          } else {
            console.log(
              "[CompanyListSimple] Unexpected API response structure:",
              data
            );
            setFallbackIndustries();
          }
        } else {
          console.error(
            "[CompanyListSimple] Industries API failed with status:",
            response.status
          );
          setFallbackIndustries();
        }
      } catch (error) {
        console.error("[CompanyListSimple] Error fetching industries:", error);
        setFallbackIndustries();
      }
    };

    const setFallbackIndustries = () => {
      // Use test industries as fallback
      const testIndustriesData = [
        "Artificial Intelligence",
        "Automotive",
        "B2B E-commerce",
        "Banking",
        "Environmental Services",
        "Finance",
        "Financial Services",
        "Food & Beverages",
        "Hospital & Health Care",
        "Hospitality",
        "Information Technology & Services",
        "Logistics",
        "Machinery",
        "Management Consulting",
        "Package/Freight Delivery",
        "Pharmaceuticals",
        "Professional, Scientific, and Technical Services",
        "Research",
        "Software",
        "Technology",
        "Transportation/Trucking/Railroad",
        "Utilities",
      ];

      const testIndustries = testIndustriesData.map((industryName, index) => ({
        id: `test-${index}-${industryName.toLowerCase().replace(/\s+/g, "-")}`,
        name: industryName,
      }));

      console.log(
        "[CompanyListSimple] Using test industries as fallback:",
        testIndustries.length
      );
      setIndustries(testIndustries);
      setFilteredIndustriesAdd(testIndustries);
      setFilteredIndustriesEdit(testIndustries);
      setIndustriesFetched(true);
    };

    fetchIndustries();
  }, []); // Empty dependency array to run only once

  // Handle industry search for Add form
  const handleIndustrySearchAdd = useCallback(
    (searchTerm: string) => {
      setIndustrySearchAdd(searchTerm);
      if (!searchTerm.trim()) {
        setFilteredIndustriesAdd(industries);
        return;
      }

      const filtered = industries.filter((industry) =>
        industry.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredIndustriesAdd(filtered);
    },
    [industries]
  );

  // Handle industry search for Edit form
  const handleIndustrySearchEdit = useCallback(
    (searchTerm: string) => {
      setIndustrySearchEdit(searchTerm);
      if (!searchTerm.trim()) {
        setFilteredIndustriesEdit(industries);
        return;
      }

      const filtered = industries.filter((industry) =>
        industry.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredIndustriesEdit(filtered);
    },
    [industries]
  );

  // Handle selecting an industry from Add form search results
  const handleSelectIndustryAdd = (industry: Industry) => {
    setSelectedIndustryForAdd(industry);
    setIndustrySearchAdd(industry.name);
    setIndustryPopoverAddOpen(false);
  };

  // Handle selecting an industry from Edit form search results
  const handleSelectIndustryEdit = (industry: Industry) => {
    setSelectedIndustryForEdit(industry);
    setIndustrySearchEdit(industry.name);
    setIndustryPopoverEditOpen(false);
  };

  // Handle creating custom industry for Add form if not found
  const handleCreateCustomIndustryAdd = () => {
    if (!industrySearchAdd.trim()) return;

    const customIndustry: Industry = {
      id: crypto.randomUUID(),
      name: industrySearchAdd.trim(),
    };

    // Add to industries list
    setIndustries((prev) => [...prev, customIndustry]);
    setFilteredIndustriesAdd((prev) => [...prev, customIndustry]);
    setFilteredIndustriesEdit((prev) => [...prev, customIndustry]);

    // Select this industry
    setSelectedIndustryForAdd(customIndustry);
    setIndustryPopoverAddOpen(false);
  };

  // Handle creating custom industry for Edit form if not found
  const handleCreateCustomIndustryEdit = () => {
    if (!industrySearchEdit.trim()) return;

    const customIndustry: Industry = {
      id: crypto.randomUUID(),
      name: industrySearchEdit.trim(),
    };

    // Add to industries list
    setIndustries((prev) => [...prev, customIndustry]);
    setFilteredIndustriesAdd((prev) => [...prev, customIndustry]);
    setFilteredIndustriesEdit((prev) => [...prev, customIndustry]);

    // Select this industry
    setSelectedIndustryForEdit(customIndustry);
    setIndustryPopoverEditOpen(false);
  };

  const [newCompany, setNewCompany] = useState<
    Omit<Company, "id"> & { linkedin_url?: string }
  >({
    name: "",
    website: "",
    linkedin_url: "",
    otherDomains: "",
    isActive: true,
    userId: "", // This should be set by the parent component
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    success: true,
    status_code: 200,
    message: "Company created successfully",
    data: {
      id: "",
      company_overview: {
        name: null,
        industry_type: null,
        founding_year: null,
        mission: null,
        vision: null,
        tagline: null,
        summary: null,
      },
      history_future_outlook: {
        history: null,
        timelines: [],
        future_milestones: null,
        strategic_planning: null,
      },
      branding_operations: {
        logo: null,
        contact_details: null,
        tags: null,
        domain: null,
        headquarters: null,
        other_locations: null,
        corporate_hierarchy: null,
      },
      funding_events: [],
      workforce_overview: {
        total_headcount: null,
        dept_headcount: null,
      },
      achievements_recognition: [],
      financial_overview: {
        stock_ticker_symbol: null,
        listed_market_exchange: null,
        annual_revenue_displayed: null,
        annual_revenue_numeric: null,
        total_funding_received: null,
        last_funding_round_date: null,
        latest_funding_stage: null,
      },
    },
  });
  const [newCompanyErrors, setNewCompanyErrors] = useState<ValidationErrors>({});
  const [editCompanyErrors, setEditCompanyErrors] = useState<ValidationErrors>({});

  // Stable callback for intersection observer
  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !isLoading) {
        onLoadMore();
      }
    },
    [hasMore, isLoading, onLoadMore]
  );

  // Initialize intersection observer for infinite scrolling
  useEffect(() => {
    // Disconnect previous observer if exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(handleIntersection, {
      threshold: 0.1,
      rootMargin: "100px",
    });

    // Observe loading element if it exists
    if (loadingRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [handleIntersection]);

  // Handle click outside to close filter/sort dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close sort dropdown if clicking outside
      if (showSorting &&
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(target) &&
        sortButtonRef.current &&
        !sortButtonRef.current.contains(target)) {
        setShowSorting(false);
      }

      // Close filter dropdown if clicking outside
      if (showFilters &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(target) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(target)) {
        setShowFilters(false);
        setIndustryFilterSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilters, showSorting]);

  const formatWebsiteUrl = (url: string): string => {
    if (!url) return "";

    // Remove any leading/trailing whitespace
    let formattedUrl = url.trim();

    // If URL doesn't start with http:// or https://, add https://
    if (!formattedUrl.match(/^https?:\/\//i)) {
      // If it also doesn't start with www., add it
      if (!formattedUrl.match(/^www\./i)) {
        formattedUrl = `https://www.${formattedUrl}`;
      } else {
        formattedUrl = `https://${formattedUrl}`;
      }
    } else if (formattedUrl.match(/^http:\/\//i)) {
      // If it's http://, change to https://
      formattedUrl = formattedUrl.replace(/^http:\/\//i, "https://");

      // Ensure www. is present after https://
      if (!formattedUrl.match(/^https:\/\/www\./i)) {
        formattedUrl = formattedUrl.replace(/^(https?:\/\/)(.*)$/i, "$1www.$2");
      }
    } else if (!formattedUrl.match(/^https:\/\/www\./i)) {
      // If it's https:// but missing www.
      formattedUrl = formattedUrl.replace(/^(https?:\/\/)(.*)$/i, "$1www.$2");
    }

    return formattedUrl;
  };

  const trackValidationFailure = useCallback(
    (form: "add" | "edit", errors: ValidationErrors) => {
      const invalidFields = Object.entries(errors)
        .filter(([, message]) => Boolean(message))
        .map(([field]) => field)
        .join(",");
      if (!invalidFields) return;

      void trackEvent({
        page: "Company",
        element: "company_form.validation_failed",
        pageAction: form === "add" ? "AddValidationFailed" : "EditValidationFailed",
        invalidFields,
      }).catch(() => {
        /* non-blocking */
      });
    },
    []
  );

  const handleFallbackNavigation = useCallback(
    (companyId: string, statusCode?: number) => {
      void (async () => {
        await trackEvent({
          page: "Company",
          element: "company_form.navigate_after_error",
          pageAction: "NavigateAfterError",
          companyId,
          statusCode: statusCode?.toString() ?? "unknown",
        }).catch(() => {
          /* ignore tracking errors */
        });
        setShowAddModal(false);
        navigate(`/a/${companyId}`);
      })();
    },
    [navigate]
  );

  const showFallbackNavigationToast = useCallback(
    (companyId: string, statusCode?: number) => {
      toast({
        title: "Company already exists",
        description:
          "We detected an existing record for this company. Open it to continue.",
        action: (
          <ToastAction
            altText="Open company"
            onClick={() => handleFallbackNavigation(companyId, statusCode)}
          >
            Open company
          </ToastAction>
        ),
      });
    },
    [handleFallbackNavigation]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedName = trimValue(newCompany.name);
    const trimmedWebsite = trimValue(newCompany.website);
    const validation = validateCompanyFields(trimmedName, trimmedWebsite);
    if (Object.keys(validation).length) {
      setNewCompanyErrors(validation);
      trackValidationFailure("add", validation);
      return;
    }

    setIsSubmitting(true);
    setNewCompany((prev) => ({
      ...prev,
      name: trimmedName,
      website: trimmedWebsite,
    }));

    try {
      const formattedWebsite = trimmedWebsite
        ? formatWebsiteUrl(trimmedWebsite)
        : "";

      const response = await fetch(`${API_BASE_URL}/${CreateCompany}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Name: trimmedName,
          Website: formattedWebsite,
          linkedin_url: (newCompany.linkedin_url || "").trim() || null,
          OtherDomains: newCompany.otherDomains,
          Industry: selectedIndustryForAdd?.name || null,
        }),
      });

      const responseText = await response.text();
      let parsedBody: unknown;
      if (responseText) {
        try {
          parsedBody = JSON.parse(responseText);
        } catch (parseError) {
          console.error("[CompanyListSimple] Failed to parse response:", parseError);
        }
      }

      if (!response.ok) {
        const fallbackId = extractCompanyId(parsedBody);
        if (fallbackId) {
          // Show toast notification
          toast({
            title: "Company already present",
            description: "Opening existing company...",
          });
          
          // Navigate directly to the company
          handleFallbackNavigation(fallbackId, response.status);
          return;
        }
        throw new Error("Failed to create company");
      }

      const companyId = extractCompanyId(parsedBody);

      // Call LinkedIn domain API if linkedin_url is present
      const linkedinUrl = (newCompany.linkedin_url || "").trim();
      if (linkedinUrl && companyId) {
        try {
          const encodedLinkedin = encodeURIComponent(linkedinUrl);
          const domainResponse = await fetch(
            `${GoLang_API_BASE_URL}/0F3A1C2D?x-client=saleslife&linkedin=${encodedLinkedin}`,
            {
              method: "GET",
              headers: {
                accept: "application/json",
                authToken: localStorage.getItem("authToken") || "",
              },
            }
          );
          if (domainResponse.ok) {
            const domainData = await domainResponse.json();
            console.log("[CompanyListSimple] LinkedIn domain API response:", domainData);
          } else {
            console.warn(
              "[CompanyListSimple] LinkedIn domain API failed:",
              domainResponse.status
            );
          }
        } catch (domainError) {
          console.error(
            "[CompanyListSimple] Error calling LinkedIn domain API:",
            domainError
          );
        }
      }

      if (onAddCompany) {
        onAddCompany({
          ...newCompany,
          name: trimmedName,
          website: trimmedWebsite,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        });
      }

      // Track company creation
      await trackEvent({
        page: "Company",
        element: "CompanyAdded",
        pageAction: "Added",
        companyName: trimmedName,
        companyId,
      });

      toast({
        title: "Success",
        description: `Company "${trimmedName}" created successfully`,
        variant: "default",
      });

      // Update cache with new company
      if (companyId) {
        try {
          const createdCompany: Company = {
            ...newCompany,
            name: trimmedName,
            website: trimmedWebsite,
            id: companyId,
            createdDate: new Date().toISOString(),
            modifiedDate: new Date().toISOString(),
          };
          await addCompanyToCache(createdCompany);
          console.log("[CompanyListSimple] Added new company to cache");
        } catch (cacheError) {
          console.error(
            "[CompanyListSimple] Failed to add company to cache:",
            cacheError
          );
        }
      }

      await refreshCompanies(1, true);

      if (onCompanyAdded) {
        onCompanyAdded(trimmedName);
      }

      setNewCompanyErrors({});
      setNewCompany({
        name: "",
        website: "",
        linkedin_url: "",
        otherDomains: "",
        isActive: true,
        userId: "",
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        success: true,
        status_code: 200,
        message: "Company created successfully",
        data: {
          id: "",
          company_overview: {
            name: null,
            industry_type: null,
            founding_year: null,
            mission: null,
            vision: null,
            tagline: null,
            summary: null,
          },
          history_future_outlook: {
            history: null,
            timelines: [],
            future_milestones: null,
            strategic_planning: null,
          },
          branding_operations: {
            logo: null,
            contact_details: null,
            tags: null,
            domain: null,
            headquarters: null,
            other_locations: null,
            corporate_hierarchy: null,
          },
          funding_events: [],
          workforce_overview: {
            total_headcount: null,
            dept_headcount: null,
          },
          achievements_recognition: [],
          financial_overview: {
            stock_ticker_symbol: null,
            listed_market_exchange: null,
            annual_revenue_displayed: null,
            annual_revenue_numeric: null,
            total_funding_received: null,
            last_funding_round_date: null,
            latest_funding_stage: null,
          },
        },
      });
      setShowAddModal(false);
      setSelectedIndustryForAdd(null);
      setIndustrySearchAdd("");
      setIndustryPopoverAddOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      setError(message);
      toast({
        title: "Error",
        description: message || "Failed to create company. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCompanyForAction) return;

    setError(null);

    const trimmedName = trimValue(selectedCompanyForAction.name);
    const trimmedWebsite = trimValue(selectedCompanyForAction.website);
    const validation = validateCompanyFields(trimmedName, trimmedWebsite);
    if (Object.keys(validation).length) {
      setEditCompanyErrors(validation);
      trackValidationFailure("edit", validation);
      return;
    }

    setIsSubmitting(true);
    const companyForUpdate: Company = {
      ...selectedCompanyForAction,
      name: trimmedName,
      website: trimmedWebsite,
    };
    setSelectedCompanyForAction(companyForUpdate);

    try {
      const formattedWebsite = trimmedWebsite
        ? formatWebsiteUrl(trimmedWebsite)
        : "";

      const response = await fetch(
        `${API_BASE_URL}/${EditCompany}/${companyForUpdate.id}?${getAppVersionParam()}`,
        {
          method: "PUT",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            Name: trimmedName,
            Website: formattedWebsite,
            linkedin_url: (companyForUpdate.linkedin || "").trim() || null,
            OtherDomains: companyForUpdate.otherDomains,
            Industry:
              selectedIndustryForEdit?.name ||
              (companyForUpdate as any).industry ||
              companyForUpdate.data?.company_overview?.industry_type ||
              null,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update company");
      }

      const linkedinUrlEdit = (companyForUpdate.linkedin || "").trim();
      if (linkedinUrlEdit) {
        try {
          const encodedLinkedinEdit = encodeURIComponent(linkedinUrlEdit);
          const domainResponseEdit = await fetch(
            `${GoLang_API_BASE_URL}/0F3A1C2D?x-client=saleslife&linkedin=${encodedLinkedinEdit}`,
            {
              method: "GET",
              headers: {
                accept: "application/json",
                authToken: localStorage.getItem("authToken") || "",
              },
            }
          );
          if (domainResponseEdit.ok) {
            const domainDataEdit = await domainResponseEdit.json();
            console.log(
              "[CompanyListSimple] LinkedIn domain API response (edit):",
              domainDataEdit
            );
          } else {
            console.warn(
              "[CompanyListSimple] LinkedIn domain API failed (edit):",
              domainResponseEdit.status
            );
          }
        } catch (domainErrorEdit) {
          console.error(
            "[CompanyListSimple] Error calling LinkedIn domain API (edit):",
            domainErrorEdit
          );
        }
      }

      await trackEvent({
        page: "Company",
        element: "CompanyUpdated",
        pageAction: "Edited",
        companyName: trimmedName,
        companyId: companyForUpdate.id,
      });

      toast({
        title: "Success",
        description: `Company "${trimmedName}" updated successfully`,
        variant: "default",
      });

      try {
        const updatedCompany: Company = {
          ...companyForUpdate,
          modifiedDate: new Date().toISOString(),
        };
        await updateCompanyInCache(updatedCompany);
        console.log("[CompanyListSimple] Updated company in cache");
      } catch (cacheError) {
        console.error(
          "[CompanyListSimple] Failed to update company in cache:",
          cacheError
        );
      }

      setEditCompanyErrors({});
      setShowEditModal(false);
      setSelectedCompanyForAction(null);
      if (refreshCompanies) await refreshCompanies(1, true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      setError(message);
      toast({
        title: "Error",
        description: "Failed to update company. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Companies are now sorted via API calls in Dashboard
  // No local sorting needed - just use the companies array as-is
  const displayCompanies = companies;

  const toggleSortOrder = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);
    if (onSortChange) {
      onSortChange(sortBy, newOrder);
    }
  };

  const handleSortByChange = (newSortBy: "name" | "date") => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder("asc");
      if (onSortChange) {
        onSortChange(newSortBy, "asc");
      }
    }
  };

  return (
    <div
      className={cn(
        "w-100 h-full bg-teams border-r border-teams-divider flex flex-col",
        className
      )}
    >
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-[20px] font-semibold">Companies</h2>
        <div className="flex gap-2">
          <button
            ref={sortButtonRef}
            onClick={() => setShowSorting(!showSorting)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            title="Sort companies"
          >
            <ArrowUpDown className="w-5 h-5 text-foreground" />
          </button>
          <button
            ref={filterButtonRef}
            onClick={() => setShowFilters(!showFilters)}
            className={`relative w-8 h-8 rounded-md flex items-center justify-center teams-transition ${(selectedIndustry || selectedRoleFilterId)
              ? "bg-teams-icon-hover text-white"
              : "bg-teams-hover"
              }`}
            title="Filter companies"
          >
            <Filter className="w-5 h-5" />
            {(selectedIndustry || selectedRoleFilterId) && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border border-white" />
            )}
          </button>
          <button
            onClick={async () => {
              await trackEvent({
                page: "Company",
                element: "AddCompanyButton",
                pageAction: "ListViewed",
              });

              // Reset all form state for Add Company modal
              setNewCompany({
                name: "",
                website: "",
                linkedin_url: "",
                otherDomains: "",
                isActive: true,
                userId: "",
                createdDate: new Date().toISOString(),
                modifiedDate: new Date().toISOString(),
                success: true,
                status_code: 200,
                message: "Company created successfully",
                data: {
                  id: "",
                  company_overview: {
                    name: null,
                    industry_type: null,
                    founding_year: null,
                    mission: null,
                    vision: null,
                    tagline: null,
                    summary: null,
                  },
                  history_future_outlook: {
                    history: null,
                    timelines: [],
                    future_milestones: null,
                    strategic_planning: null,
                  },
                  branding_operations: {
                    logo: null,
                    contact_details: null,
                    tags: null,
                    domain: null,
                    headquarters: null,
                    other_locations: null,
                    corporate_hierarchy: null,
                  },
                  funding_events: [],
                  workforce_overview: {
                    total_headcount: null,
                    dept_headcount: null,
                  },
                  achievements_recognition: [],
                  financial_overview: {
                    stock_ticker_symbol: null,
                    listed_market_exchange: null,
                    annual_revenue_displayed: null,
                    annual_revenue_numeric: null,
                    total_funding_received: null,
                    last_funding_round_date: null,
                    latest_funding_stage: null,
                  },
                },
              });
              setNewCompanyErrors({});
              setSelectedIndustryForAdd(null);
              setIndustrySearchAdd("");
              setIndustryPopoverAddOpen(false);
              setError(null);

              setShowAddModal(true);
            }}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            title="Add Company"
          >
            <Plus className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      {showSorting && (
        <div ref={sortDropdownRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Sort by:</div>
            <button
              onClick={() => setShowSorting(false)}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleSortByChange("name")}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === "name"
                ? "bg-teams-icon-hover text-white"
                : "bg-teams-hover hover:bg-teams-hover-darker"
                }`}
            >
              <span>Name</span>
              {sortBy === "name" &&
                (sortOrder === "asc" ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                ))}
            </button>
            <button
              onClick={() => handleSortByChange("date")}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === "date"
                ? "bg-teams-icon-hover text-white"
                : "bg-teams-hover hover:bg-teams-hover-darker"
                }`}
            >
              <span>Last Modified</span>
              {sortBy === "date" &&
                (sortOrder === "asc" ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                ))}
            </button>
          </div>
        </div>
      )}

      {showFilters && (
        <div ref={filterDropdownRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Filter companies</div>
            <button
              onClick={() => {
                setShowFilters(false);
                setIndustryFilterSearch("");
              }}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>

          {/* Role Filter Section */}
          {roleFilters && roleFilters.length > 0 && (
            <div className="mb-1">
              <button
                onClick={() => setRoleFilterExpanded(!roleFilterExpanded)}
                className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
              >
                <span>By Role</span>
                {roleFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {roleFilterExpanded && (
                <div className="flex flex-col gap-1 mt-1 mb-2">
                  <button
                    onClick={() => onRoleFilterChange?.(null)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                      !selectedRoleFilterId
                        ? 'bg-teams-icon-hover text-white'
                        : 'bg-teams-hover hover:bg-teams-hover-darker'
                    }`}
                  >
                    <span>All (No Filter)</span>
                    {!selectedRoleFilterId && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                  {roleFilters.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => onRoleFilterChange?.(f.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                        selectedRoleFilterId === f.id
                          ? 'bg-teams-icon-hover text-white'
                          : 'bg-teams-hover hover:bg-teams-hover-darker'
                      }`}
                    >
                      <span>{f.name}{f.isDefault ? ' (Default)' : ''}</span>
                      {selectedRoleFilterId === f.id && <Check className="w-4 h-4 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Team Members Filter — manager only */}
          {isTeamManager && companyMemberFilterOptions.length > 0 && (
            <div className="mb-1">
              <button
                onClick={() => setMemberFilterExpanded(!memberFilterExpanded)}
                className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
              >
                <span>By Team Member</span>
                {memberFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {memberFilterExpanded && (
                <div className="flex flex-col gap-1 mt-1 mb-2">
                  {companyMemberFilterOptions.map((member) => {
                    const isSelected = selectedMemberUserIds.includes(member.userId);
                    return (
                      <button
                        key={member.userId}
                        onClick={() => {
                          const next = isSelected
                            ? selectedMemberUserIds.filter((id) => id !== member.userId)
                            : [...selectedMemberUserIds, member.userId];
                          onMemberFilterChange?.(next);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                          isSelected
                            ? 'bg-teams-icon-hover text-white'
                            : 'bg-teams-hover hover:bg-teams-hover-darker'
                        }`}
                      >
                        <span>{member.name}</span>
                        {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Divider - only when role filters or team member filter are present */}
          {(roleFilters && roleFilters.length > 0) || (isTeamManager && companyMemberFilterOptions.length > 0) ? (
            <div className="border-t border-teams-border my-2" />
          ) : null}

          {/* Industry Filter Section */}
          <div className="mb-1">
            <button
              onClick={() => setIndustryFilterExpanded(!industryFilterExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>By Industry ({industries.length})</span>
              {industryFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {industryFilterExpanded && (
              <>
                <div className="mb-2 mt-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-teams-foreground/50" />
                    <input
                      type="text"
                      placeholder="Search industries..."
                      value={industryFilterSearch}
                      onChange={(e) => setIndustryFilterSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-teams-secondary border border-teams-border rounded-md text-sm text-teams-foreground placeholder-teams-foreground/50 focus:outline-none focus:ring-2 focus:ring-teams-accent"
                    />
                  </div>
                </div>
                <div className="max-h-40 overflow-y-auto">
                  <button
                    onClick={() => {
                      console.log("All Industries selected");
                      setSelectedIndustry(null);
                      if (onIndustryFilterChange) onIndustryFilterChange(null);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${!selectedIndustry
                      ? "bg-teams-icon-hover text-white"
                      : "bg-teams-hover hover:bg-teams-hover-darker"
                      }`}
                  >
                    <span>All Industries</span>
                    {!selectedIndustry && <Check className="w-4 h-4" />}
                  </button>
                  {industries.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground italic">
                      Loading industries...
                    </div>
                  ) : (
                    (() => {
                      const filteredIndustries = industries.filter((industry) =>
                        industry.name
                          .toLowerCase()
                          .includes(industryFilterSearch.toLowerCase())
                      );

                      if (filteredIndustries.length === 0) {
                        return (
                          <div className="px-3 py-2 text-xs text-muted-foreground italic">
                            No industries found matching "{industryFilterSearch}"
                          </div>
                        );
                      }

                      return filteredIndustries.map((industry) => (
                        <button
                          key={industry.id}
                          onClick={() => {
                            console.log("Industry selected:", industry.name);
                            setSelectedIndustry(industry.name);
                            if (onIndustryFilterChange) onIndustryFilterChange(industry.name);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm text-left ${selectedIndustry === industry.name
                            ? "bg-teams-icon-hover text-white"
                            : "bg-teams-hover hover:bg-teams-hover-darker"
                            }`}
                        >
                          <span className="truncate" title={industry.name}>
                            {industry.name}
                          </span>
                          {selectedIndustry === industry.name && (
                            <Check className="w-4 h-4 flex-shrink-0" />
                          )}
                        </button>
                      ));
                    })()
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchValue && (
            <button
              onClick={onClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
            >
              <X className="w-3 h-3 text-foreground" />
            </button>
          )}
        </div>
        {(selectedIndustry || selectedRoleFilterId || selectedMemberUserIds.length > 0) && (
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-xs text-muted-foreground">
                Filtered by:
              </span>
              {selectedIndustry && (
                <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                  {selectedIndustry}
                </span>
              )}
              {selectedRoleFilterId && (
                <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                  By Role: {roleFilters?.find(f => f.id === selectedRoleFilterId)?.name ?? 'Filter'}
                </span>
              )}
              {selectedMemberUserIds.map(id => {
                const member = teamMembers.find(m => m.id === id);
                return member ? (
                  <span key={id} className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                    {member.firstName} {member.lastName}
                  </span>
                ) : null;
              })}
            </div>
            <button
              onClick={() => {
                if (selectedIndustry) {
                  setSelectedIndustry(null);
                  if (onIndustryFilterChange) {
                    onIndustryFilterChange(null);
                  }
                }
                if (selectedRoleFilterId) {
                  onRoleFilterChange?.(null);
                }
                if (selectedMemberUserIds.length > 0) {
                  onMemberFilterChange?.([]);
                }
              }}
              className="text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              Clear filter
            </button>
          </div>
        )}
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto">
        {displayCompanies.map((company, index) => (
          <div
            key={`${company.id}-${index}`}
            onClick={() => {
              handleGroupClick(company.id);
              if (setSelectedSecondaryItem) {
                setSelectedSecondaryItem(company.id);
              }

              // Track company tap (non-blocking; should not break navigation)
              void trackEvent({
                page: "Company",
                element: "CompanyTapped",
                pageAction: "Viewed",
                companyName: company.name,
                companyId: company.id,
              }).catch(() => {
                // Ignore tracking errors
              });
            }}
            className={cn(
              "group px-4 py-3 cursor-pointer teams-transition",
              selectedSecondaryItem === company.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {company.name}
                    </h3>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await trackEvent({
                          page: "Company",
                          element: "CompanyEditButton",
                          pageAction: "Edited",
                          companyName: company.name,
                          companyId: company.id,
                        });
                        setSelectedCompanyForAction(company);

                        // Reset and set the industry dropdown to match the company's current industry
                        const currentIndustry =
                          (company as any).industry ||
                          company.data?.company_overview?.industry_type;
                        if (currentIndustry) {
                          const matchingIndustry = industries.find(
                            (ind) => ind.name === currentIndustry
                          );
                          setSelectedIndustryForEdit(matchingIndustry || null);
                        } else {
                          setSelectedIndustryForEdit(null);
                        }

                        setShowEditModal(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await trackEvent({
                          page: "Company",
                          element: "CompanyDeleteButton",
                          pageAction: "Deleted",
                          companyName: company.name,
                          companyId: company.id,
                        });
                        setSelectedCompanyForAction(company);
                        setShowDeleteConfirm(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
                    >
                      <Trash2 className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>
                <p
                  className={cn("text-xs text-muted-foreground truncate mt-1")}
                >
                  {company.website || company.domain}
                  {((company as any).industry ||
                    company.data?.company_overview?.industry_type) && (
                      <span className="text-xs text-muted-foreground block truncate">
                        {(company as any).industry ||
                          company.data?.company_overview?.industry_type}
                      </span>
                    )}
                </p>
                {isTeamManager && company.ownerName && company.ownerUserId !== currentUserId && (
                  <div className="mt-0.5">
                    <Badge className="text-xs px-1.5 py-0 bg-blue-100 hover:bg-blue-100 text-blue-700 border border-blue-200 font-normal dark:hover:bg-blue-900/50 pointer-events-none">
                      {company.ownerName}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {companies.length === 0 && !isLoading && (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            {searchValue
              ? "No companies found matching your search"
              : "No companies found"}
          </div>
        )}

        {/* Loading indicator for infinite scroll */}
        <div
          ref={loadingRef}
          className="py-4 flex justify-center"
          style={{ minHeight: "40px" }}
        >
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <SyncLoader color="#4F46E5" size={8} margin={2} />
              <span>
                Loading {isSearching ? "search results" : "more companies"}...
              </span>
            </div>
          )}
          {!isLoading && hasMore && companies.length > 0 && (
            <div className="text-xs text-muted-foreground">Scroll for more</div>
          )}
          {!hasMore && companies.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more companies"}
            </div>
          )}
        </div>
      </div>

      {/* Add Company Modal */}
      {showAddModal &&
        createPortal(
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAddModal(false);
              }
            }}
          >
            <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-semibold">Add New Company</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={newCompany.name}
                      onChange={(e) =>
                        setNewCompany({ ...newCompany, name: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Website *
                    </label>
                    <input
                      type="text"
                      value={newCompany.website}
                      onChange={(e) =>
                        setNewCompany({
                          ...newCompany,
                          website: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      required
                      pattern="^[^\s]+" // Basic validation to ensure not just whitespace
                      disabled={isSubmitting}
                      placeholder="example.com or www.example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={newCompany.linkedin_url || ""}
                      onChange={(e) =>
                        setNewCompany({
                          ...newCompany,
                          linkedin_url: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      disabled={isSubmitting}
                      placeholder="https://www.linkedin.com/company/..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Other Domains (Optional)
                    </label>
                    <input
                      type="text"
                      value={newCompany.otherDomains}
                      onChange={(e) =>
                        setNewCompany({
                          ...newCompany,
                          otherDomains: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      disabled={isSubmitting}
                      placeholder="Comma separated list of domains"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Industry (Optional)
                    </label>
                    <Popover
                      open={industryPopoverAddOpen}
                      onOpenChange={(open: boolean) => {
                        setIndustryPopoverAddOpen(open);
                        if (open) {
                          setIndustrySearchAdd("");
                          setFilteredIndustriesAdd(industries);
                        }
                      }}
                    >
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          className={cn(
                            "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                            !selectedIndustryForAdd && "text-muted-foreground"
                          )}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {selectedIndustryForAdd
                              ? selectedIndustryForAdd.name
                              : "Select industry..."}
                          </div>
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-full p-0 z-[10000]"
                        align="start"
                      >
                        <Command className="w-full">
                          <CommandInput
                            placeholder="Search industries..."
                            className="h-9"
                            value={industrySearchAdd}
                            onValueChange={handleIndustrySearchAdd}
                          />
                          <CommandList>
                            <CommandEmpty>
                              <div className="py-2 px-4 text-sm text-muted-foreground">
                                <div>No matching industries found</div>
                                {industrySearchAdd.trim() && (
                                  <button
                                    type="button"
                                    onClick={handleCreateCustomIndustryAdd}
                                    className="mt-2 text-primary hover:underline text-xs"
                                  >
                                    Create "{industrySearchAdd.trim()}"
                                  </button>
                                )}
                              </div>
                            </CommandEmpty>
                            <CommandGroup>
                              <CommandItem
                                value="clear-industry"
                                onSelect={() => {
                                  setSelectedIndustryForAdd(null);
                                  setIndustrySearchAdd("");
                                  setIndustryPopoverAddOpen(false);
                                }}
                                className="cursor-pointer text-muted-foreground"
                              >
                                <X className="mr-2 h-4 w-4" />
                                Clear Industry
                              </CommandItem>
                              {filteredIndustriesAdd.map((industry) => (
                                <CommandItem
                                  key={industry.id}
                                  value={industry.name}
                                  onSelect={() =>
                                    handleSelectIndustryAdd(industry)
                                  }
                                  className="cursor-pointer"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedIndustryForAdd?.id === industry.id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {industry.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    Add Company
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Edit Modal */}
      {showEditModal &&
        selectedCompanyForAction &&
        createPortal(
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowEditModal(false);
                setSelectedCompanyForAction(null);
              }
            }}
          >
            <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-semibold">Edit Company</h3>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedCompanyForAction(null);
                  }}
                  className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                  {error}
                </div>
              )}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!selectedCompanyForAction) return;

                  setError(null);
                  setIsSubmitting(true);

                  try {
                    const response = await fetch(
                      `${API_BASE_URL}/${EditCompany}/${selectedCompanyForAction.id}?${getAppVersionParam()}`,
                      {
                        method: "PUT",
                        headers: {
                          authToken: localStorage.getItem("authToken") || "",
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                          Name: selectedCompanyForAction.name,
                          Website: selectedCompanyForAction.website,
                          linkedin_url:
                            (selectedCompanyForAction.linkedin || "").trim() ||
                            null,
                          OtherDomains: selectedCompanyForAction.otherDomains,
                          Industry:
                            selectedIndustryForEdit?.name ||
                            (selectedCompanyForAction as any).industry ||
                            selectedCompanyForAction.data?.company_overview
                              ?.industry_type ||
                            null,
                        }),
                      }
                    );

                    if (!response.ok) {
                      throw new Error("Failed to update company");
                    }

                    // Call LinkedIn domain API if linkedin_url is present
                    const linkedinUrlEdit = (selectedCompanyForAction.linkedin || "").trim();
                    if (linkedinUrlEdit) {
                      try {
                        const encodedLinkedinEdit = encodeURIComponent(linkedinUrlEdit);
                        const domainResponseEdit = await fetch(
                          `${GoLang_API_BASE_URL}/0F3A1C2D?x-client=saleslife&linkedin=${encodedLinkedinEdit}`,
                          {
                            method: "GET",
                            headers: {
                              accept: "application/json",
                              authToken: localStorage.getItem("authToken") || "",
                            },
                          }
                        );
                        if (domainResponseEdit.ok) {
                          const domainDataEdit = await domainResponseEdit.json();
                          console.log("[CompanyListSimple] LinkedIn domain API response (edit):", domainDataEdit);
                        } else {
                          console.warn("[CompanyListSimple] LinkedIn domain API failed (edit):", domainResponseEdit.status);
                        }
                      } catch (domainErrorEdit) {
                        console.error("[CompanyListSimple] Error calling LinkedIn domain API (edit):", domainErrorEdit);
                      }
                    }

                    // Track company update
                    await trackEvent({
                      page: "Company",
                      element: "CompanyUpdated",
                      pageAction: "Edited",
                      companyName: selectedCompanyForAction.name,
                      companyId: selectedCompanyForAction.id,
                    });

                    // Show success toast
                    toast({
                      title: "Success",
                      description: `Company "${selectedCompanyForAction.name}" updated successfully`,
                      variant: "default",
                    });

                    // Update company in cache
                    try {
                      const updatedCompany: Company = {
                        ...selectedCompanyForAction,
                        modifiedDate: new Date().toISOString(),
                      };
                      await updateCompanyInCache(updatedCompany);
                      console.log(
                        "[CompanyListSimple] Updated company in cache"
                      );
                    } catch (cacheError) {
                      console.error(
                        "[CompanyListSimple] Failed to update company in cache:",
                        cacheError
                      );
                    }

                    setShowEditModal(false);
                    setSelectedCompanyForAction(null);
                    if (refreshCompanies) await refreshCompanies(1, true);
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "An error occurred"
                    );
                    // Show error toast
                    toast({
                      title: "Error",
                      description:
                        "Failed to update company. Please try again.",
                      variant: "destructive",
                    });
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={selectedCompanyForAction.name}
                      onChange={(e) =>
                        setSelectedCompanyForAction({
                          ...selectedCompanyForAction,
                          name: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Website *
                    </label>
                    <input
                      type="text"
                      value={selectedCompanyForAction.website}
                      onChange={(e) =>
                        setSelectedCompanyForAction({
                          ...selectedCompanyForAction,
                          website: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      required
                      pattern="^[^\s]+" // Basic validation to ensure not just whitespace
                      disabled={isSubmitting}
                      placeholder="example.com or www.example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={selectedCompanyForAction.linkedin || ""}
                      onChange={(e) =>
                        setSelectedCompanyForAction({
                          ...selectedCompanyForAction,
                          linkedin: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      disabled={isSubmitting}
                      placeholder="https://www.linkedin.com/company/..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Other Domains (Optional)
                    </label>
                    <input
                      type="text"
                      value={selectedCompanyForAction.otherDomains}
                      onChange={(e) =>
                        setSelectedCompanyForAction({
                          ...selectedCompanyForAction,
                          otherDomains: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="domain1.com, domain2.com"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Industry (Optional)
                    </label>
                    <Popover
                      open={industryPopoverEditOpen}
                      onOpenChange={(open: boolean) => {
                        setIndustryPopoverEditOpen(open);
                        if (open) {
                          setIndustrySearchEdit("");
                          setFilteredIndustriesEdit(industries);
                        }
                      }}
                    >
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          className={cn(
                            "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                            !selectedIndustryForEdit &&
                              !(selectedCompanyForAction as any).industry &&
                              !selectedCompanyForAction.data?.company_overview?.industry_type &&
                              "text-muted-foreground"
                          )}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {selectedIndustryForEdit
                              ? selectedIndustryForEdit.name
                              : (selectedCompanyForAction as any).industry ||
                                selectedCompanyForAction.data?.company_overview?.industry_type ||
                                "Select industry..."}
                          </div>
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0 z-[10000]" align="start">
                        <Command className="w-full">
                          <CommandInput
                            placeholder="Search industries..."
                            className="h-9"
                            value={industrySearchEdit}
                            onValueChange={handleIndustrySearchEdit}
                          />
                          <CommandList>
                            <CommandEmpty>
                              <div className="py-2 px-4 text-sm text-muted-foreground">
                                <div>No matching industries found</div>
                                {industrySearchEdit.trim() && (
                                  <button
                                    type="button"
                                    onClick={handleCreateCustomIndustryEdit}
                                    className="mt-2 text-primary hover:underline text-xs"
                                  >
                                    Create "{industrySearchEdit.trim()}"
                                  </button>
                                )}
                              </div>
                            </CommandEmpty>
                            <CommandGroup>
                              <CommandItem
                                value="clear-industry"
                                onSelect={() => {
                                  setSelectedIndustryForEdit(null);
                                  setIndustrySearchEdit("");
                                  setIndustryPopoverEditOpen(false);
                                }}
                                className="cursor-pointer text-muted-foreground"
                              >
                                <X className="mr-2 h-4 w-4" />
                                Clear Industry
                              </CommandItem>
                              {filteredIndustriesEdit.map((industry) => (
                                <CommandItem
                                  key={industry.id}
                                  value={industry.name}
                                  onSelect={() => handleSelectIndustryEdit(industry)}
                                  className="cursor-pointer"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedIndustryForEdit?.id === industry.id ||
                                        selectedCompanyForAction.data?.company_overview?.industry_type === industry.name
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {industry.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedCompanyForAction(null);
                    }}
                    className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm &&
        selectedCompanyForAction &&
        createPortal(
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowDeleteConfirm(false);
                setSelectedCompanyForAction(null);
              }
            }}
          >
            <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-semibold">Delete Company</h3>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setSelectedCompanyForAction(null);
                  }}
                  className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                  {error}
                </div>
              )}
              <p className="text-xs mb-6">
                Are you sure you want to delete{" "}
                <strong>{selectedCompanyForAction.name}</strong>? This action
                cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setSelectedCompanyForAction(null);
                  }}
                  className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!selectedCompanyForAction) return;

                    setError(null);
                    setIsSubmitting(true);

                    try {
                      const response = await fetch(
                        `${API_BASE_URL}/${DeleteCompany}/${selectedCompanyForAction.id}?${getAppVersionParam()}`,
                        {
                          method: "DELETE",
                          headers: {
                            authToken: localStorage.getItem("authToken") || "",
                          },
                        }
                      );

                      if (!response.ok) {
                        throw new Error("Failed to delete company");
                      }

                      // Track company deletion
                      await trackEvent({
                        page: "Company",
                        element: "CompanyDeleted",
                        pageAction: "Deleted",
                        companyName: selectedCompanyForAction.name,
                        companyId: selectedCompanyForAction.id,
                      });

                      // Show success toast
                      toast({
                        title: "Success",
                        description: `Company "${selectedCompanyForAction.name}" deleted successfully`,
                        variant: "default",
                      });

                      // Remove company from cache
                      try {
                        await removeCompanyFromCache(
                          selectedCompanyForAction.id
                        );
                        console.log(
                          "[CompanyListSimple] Removed company from cache"
                        );
                      } catch (cacheError) {
                        console.error(
                          "[CompanyListSimple] Failed to remove company from cache:",
                          cacheError
                        );
                      }

                      // Notify parent component about the deletion
                      if (onCompanyDeleted) {
                        onCompanyDeleted(selectedCompanyForAction.id);
                      }

                      setShowDeleteConfirm(false);
                      setSelectedCompanyForAction(null);
                      if (refreshCompanies) await refreshCompanies(1, true);
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : "An error occurred"
                      );
                      // Show error toast
                      toast({
                        title: "Error",
                        description:
                          "Failed to delete company. Please try again.",
                        variant: "destructive",
                      });
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  className="px-4 py-2 rounded-md bg-red-500 text-white teams-transition flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Delete Company
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

