import {
  MessageSquare,
  Users,
  Handshake,
  BookCheck,
  CalendarPlus2,
  Cable,
  Logs,
  Info,
  Receipt,
  FileUser,
  Building,
  MonitorPlay,
  Group,
  Swords,
  UserRoundCog,
  SlidersVertical,
  SquareTerminal,
  Play,
  Bot,
  CheckCircle2,
  AudioLines,
  LayoutDashboard,
  FileBox,
  FolderKanban,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MenuItem } from "@/types";
import viviLogo from "@/assets/vivi-logo.png";
import { useNavigate, useLocation } from "react-router-dom";
import { trackSidebarClick } from "@/utils/tracking";

const iconMap: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Dashboards: LayoutDashboard,
  Home: LayoutDashboard,
  Companies: Building,
  Contacts: Users,
  Deals: Handshake,
  Meetings: CalendarPlus2,
  Tasks: BookCheck,
  Users: Users,
  Integrations: Cable,
  "My integration": Cable,
  "My Integration": Cable,
  "My Integrations": Cable,
  "My integrations": Cable,
  MyIntegrations: Cable,
  Logs: Logs,
  Access: Info,
  Invoices: Receipt,
  Usage: FileUser,
  Billing: Receipt,
  "Knowledge base": FileUser,
  Playbooks: MonitorPlay,
  "Battle cards": Swords,
  "Battle card template": Swords,
  "Manage battle cards": Swords,
  Documents: FileUser,
  Customers: Users,
  "Knowledge base groups": Group,
  Questions: MessageSquare,
  "Vivi": Bot,
  Roles: UserRoundCog,
  Features: SlidersVertical,
  Prompts: SquareTerminal,
  Actions: Play,
  Success: CheckCircle2,
  SoundBites: AudioLines,
  DM: MessageSquare,
  Reports: LayoutDashboard,
  "My Files": FileBox,
  "Content Manager": FolderKanban,
};

// Robust icon resolver to handle casing/pluralization/whitespace
const getIconForLabel = (label: string | undefined | null): LucideIcon | undefined => {
  const name = (label ?? "").trim();
  const lower = name.toLowerCase();
  // Build a normalized map once per call (small map; acceptable). Could memoize if needed.
  const normalized: Record<string, LucideIcon> = Object.fromEntries(
    Object.entries(iconMap).map(([k, v]) => [k.toLowerCase(), v])
  );
  // 1) Exact match
  const direct = iconMap[name];
  if (direct) return direct;
  // 2) Lowercase key match (in case backend sends different casing)
  const lowerMatch = normalized[lower];
  if (lowerMatch) return lowerMatch;
  // 3) Heuristic matches
  if (lower.includes("integration")) return Cable;
  return undefined;
};

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  notifications?: number;
  onClick?: () => void;
}

export default function Sidebar({
  menuGroups,
  setSelectedMenu,
  selectedMenu,
  fetchIntegrations,
  fetchCompanies,
}: {
  menuGroups: { moduleId: string; items: MenuItem[] }[];
  setSelectedMenu: (menu: string) => void;
  selectedMenu: string | null;
  fetchIntegrations?: () => void;
  fetchCompanies?: () => void;
}) {
  const navigate = useNavigate();

  // Check if My files and Content manager exist in menuGroups
  const hasMyFiles = menuGroups.some((group) =>
    group.items.some((item) => item.name.toLowerCase() === "my files")
  );
  const hasContentManager = menuGroups.some((group) =>
    group.items.some((item) => item.name.toLowerCase() === "content manager")
  );
  const shouldShowFilesSection = hasMyFiles || hasContentManager;

  const routeForMenu = (menu: string) => {
    switch (menu) {
      case "dashboard":
        return "/dashboard";
      case "vivi":
        return "/vivi";
      case "contacts":
        return "/c";
      case "companies":
        return "/a";
      case "deals":
        return "/d";
      case "meetings":
        return "/m";
      case "success":
        return "/s";
      case "soundbites":
        return "/sb";
      case "integrations":
        return "/integrations";
      case "my-integrations":
      case "my-integration":
        return "/myintegrations";
      case "dms":
        return "/dms";
      case "email-templates":
        return "/email-templates";
      case "playbooks":
        return "/playbooks";
      case "reports":
        return "/reports";
      case "roles":
        return "/roles";
      case "users":
        return "/users";
      case "customers":
        return "/customers";
      case "knowledge-base":
        return "/knowledgebase";
      case "knowledge-base-groups":
        return "/groups";
      case "battle-cards":
        return "/battlecards";
      case "manage-battle-cards":
        return "/managebattlecards";
      case "battle-card-template":
        return "/battlecardtemplates";
      case "my-files":
        return "/my-files";
      case "content-manager":
        return "/content-manager";
      default:
        return null;
    }
  };

  const SidebarItem = ({
    icon,
    label,
    active,
    notifications,
    onClick,
  }: SidebarItemProps) => {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center p-0 mb-0 rounded-md cursor-pointer teams-transition w-full min-h-[64px]",
          active ? "bg-teams-selected" : "hover:bg-teams-hover"
        )}
        onClick={onClick}
      >
        <div className="relative">
          <div className="w-7 h-7 flex items-center justify-center">{icon}</div>
          {notifications && (
            <div className="absolute top-0 right-0 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-medium">
                {notifications}
              </span>
            </div>
          )}
        </div>
        <span className="text-[10px] text-center mt-0 w-full px-0 leading-tight">
          {label}
        </span>
      </div>
    );
  };

  return (
    <div className="w-[80px] min-w-[80px] flex-shrink-0 h-full bg-teams-sidebar border-r border-teams-divider flex flex-col items-center py-2 overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar w-full px-2">
        {menuGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="transform-3d w-full">
            <ul className="space-y-4">
              {group.items.map((item) => {
                // Skip these items in the main loop as they are rendered in the separate Files section
                if (item.name.toLowerCase() === "my files" || item.name.toLowerCase() === "content manager") {
                  return null;
                }

                const IconComponent = getIconForLabel(item.name);
                const menuKey = item.name.trim().toLowerCase().replace(/\s+/g, "-");
                let normalizedKey = (menuKey === "dm" || menuKey === "dm-templates") ? "dms" : menuKey;
                if (normalizedKey === "dashboards" || normalizedKey === "home") normalizedKey = "dashboard";
                // Normalize playbook -> playbooks to match route
                if (normalizedKey === "playbook") normalizedKey = "playbooks";

                const isSelected = selectedMenu === normalizedKey;

                return (
                  <li key={item.id}>
                    <SidebarItem
                      icon={
                        item.name === "Vivi" ? (
                          <img
                            src={viviLogo}
                            alt="Vivi"
                            className="w-5 h-5 object-contain"
                          />
                        ) : IconComponent ? (
                          <IconComponent
                            size={18}
                            className={cn(
                              "text-gray-500",
                              isSelected && "text-teams-primary"
                            )}
                          />
                        ) : (
                          <Cable
                            size={18}
                            className={cn(
                              "text-gray-500",
                              isSelected && "text-teams-primary"
                            )}
                          />
                        )
                      }
                      label={item.name}
                      active={isSelected}
                      onClick={() => {
                        const menuName = item.name.trim().toLowerCase().replace(/\s+/g, "-");
                        let normalized = (menuName === "dm" || menuName === "dm-templates" || menuName === "dms") ? "dms" : menuName;
                        if (normalized === "dashboards" || normalized === "home") normalized = "dashboard";
                        // Normalize playbook -> playbooks
                        if (normalized === "playbook") normalized = "playbooks";

                        setSelectedMenu(normalized);

                        // Track the sidebar click
                        trackSidebarClick(item.name);

                        // Navigate to the new routes for specific menu items
                        if (normalized === "dashboard") {
                          navigate("/dashboard");
                        } else
                          if (normalized === "vivi") {
                            navigate("/vivi");
                          } else if (normalized === "contacts") {
                            navigate("/c");
                          } else if (normalized === "companies") {
                            navigate("/a");
                          } else if (normalized === "meetings") {
                            navigate("/m");
                          } else if (normalized === "success") {
                            navigate("/s");
                          } else if (normalized === "deals") {
                            navigate("/d");
                          } else if (normalized === "soundbites") {
                            navigate("/sb");
                          } else if (normalized === "integrations") {
                            navigate("/integrations");
                          } else if (normalized === "my-integrations" || normalized === "my-integration") {
                            navigate("/myintegrations");
                          } else if (normalized === "dms") {
                            navigate("/dms");
                          } else if (normalized === "playbooks") {
                            navigate("/playbooks");
                          } else if (normalized === "reports") {
                            navigate("/reports");
                          } else if (normalized === "users") {
                            navigate("/users");
                          } else if (normalized === "roles") {
                            navigate("/roles");
                          } else if (normalized === "customers") {
                            navigate("/customers");
                          } else if (normalized === "email-templates") {
                            navigate("/email-templates");
                          } else if (normalized === "prompts") {
                            navigate("/prompts");
                          } else if (normalized === "battle-cards") {
                            navigate("/battlecards");
                          } else if (normalized === "manage-battle-cards") {
                            navigate("/managebattlecards");
                          }
                      }}
                    />
                  </li>
                );
              })}
            </ul>
            {groupIndex < menuGroups.length - 1 && (
              <hr className="my-3 border-rechasin" />
            )}
          </div>
        ))}

        {/* Files Section - Only show if My files or Content manager exist in API response */}
        {shouldShowFilesSection && (
          <>
            <hr className="my-3 border-border" />
            <div className="transform-3d w-full">
              <ul className="space-y-4">
                {hasMyFiles && (
                  <li>
                    <SidebarItem
                      icon={
                        <FileBox
                          size={18}
                          className={cn(
                            "text-gray-500",
                            selectedMenu === "my-files" && "text-teams-primary"
                          )}
                        />
                      }
                      label="My Files"
                      active={selectedMenu === "my-files"}
                      onClick={() => {
                        setSelectedMenu("my-files");
                        trackSidebarClick("My Files");
                        navigate("/my-files");
                      }}
                    />
                  </li>
                )}
                {hasContentManager && (
                  <li>
                    <SidebarItem
                      icon={
                        <FolderKanban
                          size={18}
                          className={cn(
                            "text-gray-500",
                            selectedMenu === "content-manager" && "text-teams-primary"
                          )}
                        />
                      }
                      label="Content Manager"
                      active={selectedMenu === "content-manager"}
                      onClick={() => {
                        setSelectedMenu("content-manager");
                        trackSidebarClick("Content Manager");
                        navigate("/content-manager");
                      }}
                    />
                  </li>
                )}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
