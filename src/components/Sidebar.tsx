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
  AudioLines
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MenuItem } from "@/types";
import viviLogo from "@/assets/vivi-logo.png";
import { useNavigate, useLocation } from "react-router-dom";
import { trackSidebarClick } from "@/utils/tracking";

const iconMap = {
  Companies: Building,
  Contacts: Users,
  Deals: Handshake,
  Meetings: CalendarPlus2,
  Tasks: BookCheck,
  Users: Users,
  Integrations: Cable,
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
  SoundBites: AudioLines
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
    <div className="w-[80px] h-full bg-teams-sidebar border-r border-teams-divider flex flex-col items-center py-2 overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar w-full px-2">
        {menuGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="transform-3d w-full">
            <ul className="space-y-4">
              {group.items.map((item) => {
                const IconComponent =
                  iconMap[item.name as keyof typeof iconMap];
                const isSelected =
                  selectedMenu === item.name.toLowerCase().replace(/\s+/g, "-");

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
                        ) : (
                          IconComponent && (
                            <IconComponent
                              size={18}
                              className={cn(
                                "text-gray-500",
                                isSelected && "text-teams-primary"
                              )}
                            />
                          )
                        )
                      }
                      label={item.name}
                      active={isSelected}
                      onClick={() => {
                        const menuName = item.name.toLowerCase().replace(/\s+/g, "-");
                        setSelectedMenu(menuName);
                        console.log(menuName);
                        console.log(item.name);
                        
                        // Track the sidebar click
                        trackSidebarClick(item.name);

                        // Navigate to the new routes for specific menu items
                        if (menuName === "vivi") {
                          navigate("/vivi");
                        } else if (menuName === "contacts") {
                          navigate("/c");
                        } else if (menuName === "companies") {
                          navigate("/a");
                        } else if (menuName === "meetings") {
                          navigate("/m");
                        } else if (menuName === "success") {
                          navigate("/s");
                        } else if (menuName === "deals") {
                          navigate("/d");
                        } else if (menuName === "soundbites") {
                          navigate("/sb");
                        } else if (menuName === "integrations") {
                          navigate("/integrations");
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
      </div>
    </div>
  );
}
