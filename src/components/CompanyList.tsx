import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { Company } from "@/types";

type SecondaryItem = { id: string; name: string };
type SecondaryGroup = { name: string; items: SecondaryItem[] };

type SecondaryContentWithItems = {
  title: string;
  items: SecondaryItem[];
  addButton?: string;
};
type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
type SecondaryContentEmpty = { title: string; items: never[] };
type SecondaryContent =
  | SecondaryContentWithItems
  | SecondaryContentWithGroups
  | SecondaryContentEmpty;

type SecondaryNavProps = {
  selectedMenu: string;
  //secondaryContent: Record<string, SecondaryContent>;
  handleGroupClick: (groupName: string) => void;
  selectedCompany: string;
  // allIntegrations: Integration[];
  //setSelectedProviderType: (providerType: string | null) => void;
  //selectedProviderType: string | null;
  companies?: Company[]; // Optional companies prop
  //onAddClick?: () => void; // Callback for add button
  //onDeleteCompany?: (companyId: string) => void; // Callback for delete
  className?: string;
  selectedSecondaryItem: string | null; // Add prop to track selected item
};

export default function CompanyList({
  selectedSecondaryItem,
  // setSelectedSecondaryItem,
  selectedMenu,
  selectedCompany,
  //secondaryContent,
  handleGroupClick,
  // allIntegrations,
  // setSelectedProviderType,
  //selectedProviderType,
  // onAddClick,
  companies,
  // onDeleteCompany,
  className,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
 // const [selectedCompany, setSelectedCompany] = useState("");
//   const [companies, setCompanies] = useState<Company[]>([]);

//   useEffect(() => {
//     fetchCompanies();
//   }, []);

  

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold">Companies</h2>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {companies.map((company) => (
          <div
            key={company.id}
            onClick={() => handleGroupClick(company.website)}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedCompany === company.name
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              {/* <div className={cn(
                "teams-avatar w-10 h-10 text-sm flex-shrink-0", 
                company.avatar === 'GS' && "bg-purple-600",
                company.avatar === 'RM' && "bg-red-600",
                company.avatar === '1P' && "bg-green-600",
                company.avatar === 'UU' && "bg-gray-600",
                company.avatar === 'RS' && "bg-blue-600",
                company.avatar === 'M' && "bg-pink-600",
                company.avatar === 'EH' && "bg-indigo-600"
              )}>
                <span>{company.avatar}</span>
              </div> */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {company.name}
                  </h3>
                  {/* <span className="text-xs text-muted-foreground ml-2 whitespace-nowrap">
                    {company.timestamp.getFullYear() === new Date().getFullYear() 
                      ? format(chat.timestamp, 'MM/dd/yyyy')
                      : format(chat.timestamp, 'MM/dd/yyyy')
                    }
                  </span> */}
                </div>
                <p
                  className={cn("text-xs text-muted-foreground truncate mt-1")}
                >
                  {company.website}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
