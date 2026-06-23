"use client";

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import * as LucideIcons from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BuyerRole, PersonaType, OrgChartPosition } from "./types";
import { ContactResponse } from "./OrgChart";
import { ContactListPanel } from "./ContactListPanel";
import { DropConfirmCard } from "./DropConfirmCard";
import { NewPersonData } from "./types";
import { toast } from "@/hooks/use-toast";
import { API_BASE_URL, GoLang_Company_Url, getAppVersionParam } from "@/lib/utils";
import {
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  MinimizeIcon,
  MaximizeIcon,
} from "lucide-react";

interface VisualOrgChartProps {
  data: OrgChartPosition[];
  onPersonClick: (person: OrgChartPosition) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  isPersonMatching?: (person: OrgChartPosition) => boolean;
  handleCreateContact: (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ) => Promise<ContactResponse | null>;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  isFullScreen?: boolean;
  focusNodeId?: string | null;
  // Optional top ribbon props (board/investors connecting to CEO)
  topConnections?: OrgChartPosition[];
  topTargetId?: string | null;
  // Height adjustments for dynamic sizing
  filterRowHeight?: number;
  searchSummaryHeight?: number;
  // Contact list panel
  domain?: string;
  addPerson?: (personData: NewPersonData, domain: string) => Promise<OrgChartPosition>;
  showContactPanel?: boolean;
  onPersonAddedFromDrop?: () => void;
  orgView?: 'default' | 'my' | 'buying';
  onAIPillClick?: (person: OrgChartPosition) => void;
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface OrgNodeProps {
  node: OrgChartPosition;
  onPersonClick: (person: OrgChartPosition) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  level: number;
  expandedNodes: Set<string>;
  onToggleExpand: (nodeId: string) => void;
  onPositionUpdate: (id: string, position: NodePosition) => void;
  x: number;
  y: number;
  isPersonMatching?: (person: OrgChartPosition) => boolean;
  hasMatchingDescendants: boolean;
  isFiltered: boolean;
  handleCreateContact: (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ) => Promise<void>;
  onDragOverNode?: (nodeId: string) => void;
  onAIPillClick?: (person: OrgChartPosition) => void;
  orgView?: 'default' | 'my' | 'buying';
}

interface MiniMapProps {
  containerWidth: number;
  containerHeight: number;
  contentBounds: { minX: number; minY: number; maxX: number; maxY: number };
  viewportX: number;
  viewportY: number;
  viewportWidth: number;
  viewportHeight: number;
  zoom: number;
  onPanTo: (x: number, y: number) => void;
  nodePositions: Map<string, NodePosition>;
  connections: Array<{ from: NodePosition; to: NodePosition }>;
  isVisible: boolean;
  onToggleVisibility: () => void;
  matchingNodeIds?: Set<string>;
  isFiltered: boolean;
}

function MiniMap({
  containerWidth,
  containerHeight,
  contentBounds,
  viewportX,
  viewportY,
  viewportWidth,
  viewportHeight,
  zoom,
  onPanTo,
  nodePositions,
  connections,
  isVisible,
  onToggleVisibility,
  matchingNodeIds,
  isFiltered,
}: MiniMapProps) {
  const miniMapRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  // Mini map zoom state (independent from main chart zoom)
  const [miniZoom, setMiniZoom] = useState(1);
  const handleMiniZoomIn = useCallback(() => setMiniZoom((z) => Math.min(z * 1.2, 3)), []);
  const handleMiniZoomOut = useCallback(() => setMiniZoom((z) => Math.max(z / 1.2, 0.3)), []);
  const handleMiniWheel = useCallback((e: React.WheelEvent) => {
    // Prevent page scroll when zooming mini map
    e.preventDefault();
    if (e.deltaY < 0) {
      setMiniZoom((z) => Math.min(z * 1.1, 3));
    } else {
      setMiniZoom((z) => Math.max(z / 1.1, 0.3));
    }
  }, []);

  // Calculate mini-map dimensions and scale
  const miniMapWidth = 290;
  const miniMapHeight = 180;

  // Calculate actual content dimensions based on node positions
  const contentWidth = contentBounds.maxX - contentBounds.minX + 100; // Add padding
  const contentHeight = contentBounds.maxY - contentBounds.minY + 100; // Add padding

  // Scale to fit the entire content area in the mini map
  const scaleX = miniMapWidth / contentWidth;
  const scaleY = miniMapHeight / contentHeight;
  const baseScale = Math.min(scaleX, scaleY);
  const scale = baseScale * miniZoom;

  // Calculate viewport rectangle in mini-map coordinates
  const viewportRect = {
    x: (-viewportX / zoom - contentBounds.minX) * scale,
    y: (-viewportY / zoom - contentBounds.minY) * scale,
    width: (viewportWidth / zoom) * scale,
    height: (viewportHeight / zoom) * scale,
  };

  const handleMiniMapInteraction = useCallback(
    (e: React.MouseEvent) => {
      if (!miniMapRef.current) return;

      const rect = miniMapRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Convert mini-map coordinates to content coordinates
      const contentX = clickX / scale + contentBounds.minX;
      const contentY = clickY / scale + contentBounds.minY;

      // Center the viewport on the clicked position
      const newPanX = -(contentX - viewportWidth / (2 * zoom)) * zoom;
      const newPanY = -(contentY - viewportHeight / (2 * zoom)) * zoom;

      onPanTo(newPanX, newPanY);
    },
    [scale, zoom, viewportWidth, viewportHeight, onPanTo, contentBounds]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      handleMiniMapInteraction(e);
    },
    [handleMiniMapInteraction]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) {
        handleMiniMapInteraction(e);
      }
    },
    [isDragging, handleMiniMapInteraction]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  if (!isVisible) {
    return (
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleVisibility}
          className="w-10 h-10 p-0 bg-card shadow-lg"
          title="Show Mini Map"
        >
          <LucideIcons.Map className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg shadow-lg border p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-foreground">
          Navigation Map
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handleMiniZoomOut}
            className="w-7 h-7 p-0"
            title="Mini map zoom out"
          >
            <ZoomOut className="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleMiniZoomIn}
            className="w-7 h-7 p-0"
            title="Mini map zoom in"
          >
            <ZoomIn className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleVisibility}
            className="w-5 h-5 p-0"
            title="Hide Mini Map"
          >
            ×
          </Button>
        </div>
      </div>

      <div
        ref={miniMapRef}
        className="relative bg-muted/20 border rounded cursor-pointer select-none overflow-hidden"
        style={{
          width: miniMapWidth,
          height: miniMapHeight,
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleMiniWheel}
      >
        {/* Background grid */}
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%">
            <defs>
              <pattern
                id="minimap-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#minimap-grid)" />
          </svg>
        </div>

        {/* Render connection lines first (behind nodes) */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width="100%"
          height="100%"
          style={{ overflow: "visible" }}
        >
          {connections.map(({ from, to }, index) => {
            const fromX =
              (from.x + from.width / 2 - contentBounds.minX) * scale;
            const fromY = (from.y + from.height - contentBounds.minY) * scale;
            const toX = (to.x + to.width / 2 - contentBounds.minX) * scale;
            const toY = (to.y - contentBounds.minY) * scale;

            const midY = fromY + (toY - fromY) / 2;

            return (
              <g key={index}>
                <line
                  x1={fromX}
                  y1={fromY}
                  x2={fromX}
                  y2={midY}
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <line
                  x1={fromX}
                  y1={midY}
                  x2={toX}
                  y2={midY}
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <line
                  x1={toX}
                  y1={midY}
                  x2={toX}
                  y2={toY}
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                  opacity="0.4"
                />
              </g>
            );
          })}
        </svg>

        {/* Render nodes as small rectangles */}
        {Array.from(nodePositions.values()).map((node) => {
          const nodeX = (node.x - contentBounds.minX) * scale;
          const nodeY = (node.y - contentBounds.minY) * scale;
          const nodeWidth = Math.max(2, node.width * scale);
          const nodeHeight = Math.max(2, node.height * scale);
          const isMatch = matchingNodeIds?.has(node.id) ?? false;

          return (
            <div
              key={node.id}
              className={`absolute rounded-sm border ${
                !isFiltered
                  // Default (no search/filters): teams hover color
                  ? 'bg-teams-icon-hover border-teams-icon-hover'
                  : isMatch
                    // Theme-aware highlight when filtered: dark mode -> white, light mode -> dark
                    ? 'bg-neutral-900 border-neutral-900 dark:bg-white dark:border-white'
                    // Non-matching when filtered: light -> light gray, dark -> primary tone
                    : 'bg-neutral-300 border-neutral-300 dark:bg-primary/70 dark:border-primary/30'
              }`}
              style={{
                left: nodeX,
                top: nodeY,
                width: nodeWidth,
                height: nodeHeight,
              }}
            />
          );
        })}

        {/* Viewport indicator - draggable window */}
        <div
          className="absolute border-2 border-blue-500 bg-blue-500/20 pointer-events-none rounded-sm"
          style={{
            left: Math.max(
              0,
              Math.min(
                miniMapWidth - Math.max(10, viewportRect.width),
                viewportRect.x
              )
            ),
            top: Math.max(
              0,
              Math.min(
                miniMapHeight - Math.max(10, viewportRect.height),
                viewportRect.y
              )
            ),
            width: Math.min(miniMapWidth, Math.max(10, viewportRect.width)),
            height: Math.min(miniMapHeight, Math.max(10, viewportRect.height)),
          }}
        >
          {/* Viewport center indicator */}
          <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-blue-500 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="text-xs text-muted-foreground mt-2 text-center">
        Drag viewport to navigate • Chart {Math.round(zoom * 100)}% • Mini {Math.round(miniZoom * 100)}%
      </div>
    </div>
  );
}

function OrgNode({
  node,
  onPersonClick,
  getPersonRole,
  getPersonPersona,
  highlightRole,
  highlightPersona,
  level,
  expandedNodes,
  onToggleExpand,
  onPositionUpdate,
  x,
  y,
  isPersonMatching,
  hasMatchingDescendants,
  isFiltered,
  handleCreateContact,
  onDragOverNode,
  onAIPillClick,
  orgView,
}: OrgNodeProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  // Guard against duplicate navigations (state updates are async)
  const navigatingRef = useRef(false);
  const role = getPersonRole(node.id);
  const persona = getPersonPersona(node.id);
  const isExpanded = expandedNodes.has(node.id);
  const hasChildren = node.children && node.children.length > 0;

  const isHighlighted =
    (highlightRole && role === highlightRole) ||
    (highlightPersona && persona === highlightPersona);

  // Normalize role/persona values for display and conditional rendering
  const roleValue = typeof role === 'string' ? role.trim() : role;
  const personaValue = typeof persona === 'string' ? persona.trim() : persona;
  const shouldShowRole = !!roleValue && roleValue.toLowerCase() !== 'none';
  const shouldShowPersona = !!personaValue && personaValue.toLowerCase() !== 'none';

  const isMatching = isPersonMatching ? isPersonMatching(node) : true;
  const isAlumni = node.isAlumni;

  // Determine visual state based on filtering
  const shouldDim =
    isFiltered &&
    !isMatching &&
    !hasMatchingDescendants &&
    !node.isAlumniPending &&
    !node.isAlumni;
  const shouldHighlightPath =
    isFiltered && hasMatchingDescendants && !isMatching;

  // Update position when component mounts or moves
  useEffect(() => {
    onPositionUpdate(node.id, {
      id: node.id,
      x: x,
      y: y,
      width: 220, // Fixed width for consistency
      height: 180, // Fixed height for consistency
    });
  }, [node.id, x, y, onPositionUpdate]);

  const getRoleColor = (role?: BuyerRole) => {
    if (!role) return "";

    // Using empty strings to rely on the default Badge styling
    // which is already theme-aware
    const colors: Record<BuyerRole, string> = {
      "Decision Maker": "bg-red-100 text-red-800 border-red-200",
      "Economic Buyer": "bg-red-100 text-red-800 border-red-200",
      Influencer: "bg-blue-100 text-blue-800 border-blue-200",
      Champion: "bg-green-100 text-green-800 border-green-200",
      Coach: "bg-green-100 text-green-800 border-green-200",
      Sponsor: "bg-green-100 text-green-800 border-green-200",
      "Technical Buyer": "bg-purple-100 text-purple-800 border-purple-200",
      Evaluator: "bg-purple-100 text-purple-800 border-purple-200",
      Gatekeeper: "bg-yellow-100 text-yellow-800 border-yellow-200",
      Procurement: "bg-yellow-100 text-yellow-800 border-yellow-200",
      Detractor: "bg-orange-100 text-orange-800 border-orange-200",
      Blocker: "bg-orange-100 text-orange-800 border-orange-200",
      User: "bg-gray-100 text-gray-800 border-gray-200",
      "End User": "bg-gray-100 text-gray-800 border-gray-200",
      Initiator: "bg-indigo-100 text-indigo-800 border-indigo-200",
      Approver: "bg-indigo-100 text-indigo-800 border-indigo-200",
      Recommender: "bg-teal-100 text-teal-800 border-teal-200",
      None: "",
    };

    return colors[role] || "";
  };

  // Calculate visual styling based on filtering state
  const getNodeStyling = () => {
    // Alumni and pending alumni should always render in normal style
    if (node.isAlumni || node.isAlumniPending) {
      return "";
    }
    if (!isFiltered) {
      // No filters active, normal display
      return "";
    }

    if (isMatching) {
      // This node matches the filter - highlight it
      return "ring-2 ring-primary/50 shadow-lg";
    }

    if (shouldHighlightPath) {
      // This node is on the path to matching descendants
      return "border-primary/30 bg-primary/5";
    }

    if (shouldDim) {
      // This node and its descendants don't match - dim it
      return "opacity-20 grayscale";
    }

    return "";
  };

  // Do not reduce opacity for alumni; show normal style
  const nodeOpacity = "";
  const nodeFiltering = getNodeStyling();

  // Style for unapproved but inserted nodes (dotted border only; no fading)
  const isUnapprovedButInserted =
    node.isApproved === false && node.isInserted === true;
  // Previously we indicated pending approval with a dotted border.
  // Requirement change: do not use dotted borders for pending add approvals.
  // Keep the subtle "*" indicator in the name, but no border change.
  const unapprovedStyle = "";

  // Style for alumni nodes: dotted border as per requirement
  const alumniStyle = isAlumni ? "border-dashed" : "";

  // Render a single star when either pending alumni or unapproved-inserted
  const showStar = isUnapprovedButInserted || node.isAlumniPending === true;

  // Single place to trigger contact navigation safely
  const navigateToContact = useCallback(async () => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    try {
      setIsNavigating(true);
      await handleCreateContact(
        node.id,
        node.fullName,
        node.linkedInUrl
      );
    } catch (error) {
      console.error('Error navigating to contact:', error);
    } finally {
      setIsNavigating(false);
      navigatingRef.current = false;
    }
  }, [handleCreateContact, node.id, node.fullName, node.linkedInUrl]);

  return (
    <div
      ref={nodeRef}
      className="absolute"
      style={{ left: x, top: y }}
      id={`node-${node.id}`}
    >
      {/* Person Box */}
      <div
        data-node-id={node.id}
        className={`relative bg-card border-2 rounded-lg p-4 w-[220px] cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 z-10 border-border hover:border-primary/50 ${nodeOpacity} ${nodeFiltering} ${unapprovedStyle} ${alumniStyle} ${
          isHighlighted ? "border-primary shadow-lg ring-2 ring-primary/20" : ""
        }`}
        onClick={() => onPersonClick(node)}
        onDragOver={(e) => { e.preventDefault(); onDragOverNode?.(node.id); }}
      >
        {/* Expand/Collapse Button */}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
            className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-card border-2 border-border rounded-full flex items-center justify-center hover:border-primary hover:bg-primary/10 transition-colors z-20"
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? (
              <LucideIcons.Minus className="w-3 h-3 text-foreground" />
            ) : (
              <LucideIcons.Plus className="w-3 h-3 text-foreground" />
            )}
          </button>
        )}

        {/* Filter indicator for path nodes */}
        {shouldHighlightPath && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-card border border-border rounded-full flex items-center justify-center shadow-sm">
            <LucideIcons.Filter className="w-3 h-3 text-foreground" />
          </div>
        )}

        {/* Avatar */}
        <div className="flex justify-center mb-3">
          <div className="relative">
            <div className="w-12 h-12 bg-card rounded-full flex items-center justify-center bg-teams-icon-hover text-foreground font-semibold text-sm border border-border shadow-sm">
              {node.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            {node.crm_synced !== undefined && orgView !== 'default' && (
              <div
                className="absolute -top-1 -right-1"
                title={node.crm_synced ? 'Synced to CRM' : 'Not synced to CRM'}
              >
                {node.crm_synced ? (
                  <LucideIcons.CheckCircle2 className="w-4 h-4 text-green-500 bg-card rounded-full" />
                ) : (
                  <LucideIcons.CloudOff className="w-4 h-4 text-muted-foreground/60 bg-card rounded-full" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Name and Title */}
        <div className="text-center">
          <div className="flex flex-col items-center mb-1">
            <div className="flex items-center gap-1">
              <h3 className="font-semibold text-sm leading-tight text-foreground flex items-center gap-1">
                {node.fullName}
                {showStar && (
                  <span
                    className="ml-0.5 text-amber-600 opacity-70"
                    title="Pending approval"
                    aria-label="Pending approval"
                  >
                    *
                  </span>
                )}
                {node.linkedInUrl && (
                  <button
                    type="button"
                    aria-label="Open contact"
                    disabled={isNavigating}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isNavigating) navigateToContact();
                    }}
                    onKeyDown={(e) => {
                      // Prevent Enter/Space from causing a second activation
                      e.stopPropagation();
                      e.preventDefault();
                    }}
                    className={`p-0 m-0 bg-transparent border-0 inline-flex items-center transition-colors ${isNavigating ? 'text-muted-foreground cursor-wait pointer-events-none' : 'text-muted-foreground hover:text-primary'}`}
                  >
                    {isNavigating ? (
                      <LucideIcons.Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <LucideIcons.ExternalLink className="w-3 h-3" />
                    )}
                  </button>
                )}
              </h3>
              {isAlumni && (
                <Badge
                  variant="secondary"
                  className="bg-orange-100 text-orange-800 border-orange-200 text-xs ml-1 px-1 py-0"
                >
                  Alum
                </Badge>
              )}
              {/* Removed '#' indicator; using only '*' for any pending approval */}
              {/* Star already handled via showStar condition above to avoid duplicates */}
            </div>
          </div>
          <p className="text-xs mb-3 leading-tight text-body text-muted-foreground">
            {node.title}
          </p>
        </div>

        {/* Badges */}
        <div className="flex flex-col gap-1">
          {shouldShowRole && (
            <Badge
              className={`${getRoleColor(roleValue as BuyerRole)} text-xs justify-center`}
              variant="secondary"
            >
              {roleValue}
            </Badge>
          )}
          {shouldShowPersona && (
            <Badge variant="outline" className="text-xs justify-center">
              {personaValue}
            </Badge>
          )}
          {node.addedWithAI && node.needsConfirmation && (
            <Badge
              variant="secondary"
              className="bg-violet-100 text-violet-800 border-violet-200 text-xs justify-center cursor-pointer hover:bg-violet-200"
              onClick={(e) => { e.stopPropagation(); onAIPillClick?.(node); }}
              title="Added by AI — click to confirm or dismiss"
            >
              Added with AI
            </Badge>
          )}
        </div>

        {/* Children count indicator */}
        {hasChildren && (
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary bg-teams-icon-hover rounded-full flex items-center justify-center text-xs font-semibold">
            {node.children.length}
          </div>
        )}
      </div>
    </div>
  );
}

export function VisualOrgChart({
  data,
  onPersonClick,
  getPersonRole,
  getPersonPersona,
  highlightRole,
  highlightPersona,
  isPersonMatching,
  handleCreateContact: propHandleCreateContact,
  onContactClick,
  isFullScreen = false,
  focusNodeId = null,
  topConnections = [],
  topTargetId = null,
  filterRowHeight = 0,
  searchSummaryHeight = 0,
  domain = '',
  addPerson,
  showContactPanel = false,
  onPersonAddedFromDrop,
  orgView = 'default',
  onAIPillClick,
}: VisualOrgChartProps) {
  // State for tracking contact creation is now moved to parent component

  // ContactResponse is imported from OrgChart.tsx

  // Helper function to extract contact ID from the API response
  const getContactId = (contactData: ContactResponse): string | undefined => {
    // Try to get ID from the top level
    if (contactData.contactId) return contactData.contactId;
    return undefined;
  };

  // Wrapper that delegates to parent handler. Parent is responsible for opening tabs.
  const handleCreateContact = async (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ): Promise<void> => {
    try {
      await propHandleCreateContact(
        personId,
        personName,
        personLinkedinUrl
      );
    } catch (error) {
      console.error("Error creating contact:", error);
    }
  };
  // Debug: Log the incoming data
  useEffect(() => {
    console.log("VisualOrgChart data:", data);
    if (Array.isArray(data)) {
      console.log("Data length:", data.length);
      if (data.length > 0) {
        console.log("First item:", data[0]);
      }
    }
  }, [data]);
  // Debug: Log the incoming data
  useEffect(() => {
    console.log("VisualOrgChart data:", data);
    console.log("Data type:", Array.isArray(data) ? "array" : typeof data);
    if (Array.isArray(data)) {
      console.log("Data length:", data.length);
      if (data.length > 0) {
        console.log("First item:", data[0]);
      }
    }
  }, [data]);
  const [zoom, setZoom] = useState(0.7);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isCentered, setIsCentered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  // Initialize with empty set if startCollapsed is true, otherwise will be populated in useEffect
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [nodePositions, setNodePositions] = useState<Map<string, NodePosition>>(
    new Map()
  );
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [containerWidth, setContainerWidth] = useState<number>(1200);

  // Track which node card the user is currently dragging over (for DnD target detection)
  const draggedOverNodeIdRef = useRef<string | null>(null);
  const dragOverCardFlagRef = useRef(false);

  // Drop confirmation state
  const [dropConfirm, setDropConfirm] = useState<{
    isVisible: boolean;
    contact: ContactResponse | null;
    targetNode: OrgChartPosition | null;
    dropX: number;
    dropY: number;
  }>({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 });
  const [isAddingFromDrop, setIsAddingFromDrop] = useState(false);

  // Existing person sets for duplicate detection
  const existingPersonEmails = useMemo(
    () => new Set(data.map((p) => p.email?.toLowerCase()).filter((e): e is string => !!e)),
    [data]
  );
  const existingPersonExternalIds = useMemo(
    () => new Set(data.map((p) => p.externalId).filter((id): id is string => !!id)),
    [data]
  );
  // Use dedicated refs: outer for size measurements; inner for scroll/drag interactions
  const outerContainerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevDataCountRef = useRef<number>(0);
  const focusingRef = useRef<string | null>(null);
  const CONTENT_PADDING_LEFT = 24; // px, matches style padding-left: 1.5rem
  const CONTENT_PADDING_TOP = 16;  // px, matches style padding-top: 1rem
  
  // Helpers to determine global expand/collapse state
  const rootNodeIds = useMemo(() => data.map((n) => n.id), [data]);
  const allNodeIds = useMemo(() => {
    const ids: string[] = [];
    const walk = (nodes: OrgChartPosition[]) => {
      nodes.forEach((n) => {
        ids.push(n.id);
        if (n.children && n.children.length) walk(n.children);
      });
    };
    walk(data);
    return ids;
  }, [data]);
  // Signature of data identity to detect content change even when count is same
  const dataSignature = useMemo(() => allNodeIds.join(','), [allNodeIds]);
  const isAllExpanded = useMemo(() => allNodeIds.every((id) => expandedNodes.has(id)), [allNodeIds, expandedNodes]);
  // Note: collapsed state is implied when not all expanded

  // Check if there are any filters active - ensure this is always a boolean
  const isFiltered = !!(
    highlightRole ||
    highlightPersona ||
    (isPersonMatching && data.some((node) => !isPersonMatching(node)))
  );

  // Helper function to check if a node has matching descendants
  const hasMatchingDescendants = useCallback(
    (node: OrgChartPosition): boolean => {
      if (!isPersonMatching) return false;

      const checkDescendants = (n: OrgChartPosition): boolean => {
        if (isPersonMatching(n)) return true;
        return (
          n.children && n.children.some((child) => checkDescendants(child))
        );
      };

      return (
        node.children && node.children.some((child) => checkDescendants(child))
      );
    },
    [isPersonMatching]
  );

  // Auto-focus on CEO (root node) on initial load with proper positioning
  // This will be moved after layout calculation

  // When filters are cleared, reset view so chart is visible without user interaction
  useEffect(() => {
    if (!isFiltered) {
      // Reset zoom/pan and allow the initial centering effect to run again
      setZoom(0.7);
      setPan({ x: 0, y: 0 });
      setIsCentered(false);
    }
  }, [isFiltered]);

  // If data size changes (e.g., applying/clearing filters), re-center automatically
  useEffect(() => {
    const currentCount = Array.isArray(data) ? data.length : 0;
    const prevCount = prevDataCountRef.current;
    // Trigger recenter when data size changes in either direction
    if (currentCount > 0 && currentCount !== prevCount) {
      setZoom(0.7);
      setPan({ x: 0, y: 0 });
      setIsCentered(false);
    }
    prevDataCountRef.current = currentCount;
  }, [data]);

  // Also reset center when the composition of nodes changes (same count but different ids)
  useEffect(() => {
    if (data && data.length > 0) {
      setZoom(0.7);
      setPan({ x: 0, y: 0 });
      setIsCentered(false);
    }
  }, [data, dataSignature]);

  // Auto-expand/collapse logic based on filtering
  useEffect(() => {
    if (!isFiltered) {
      // No filters active, expand root nodes only
      const rootNodeIds = data.map((node) => node.id);
      setExpandedNodes(new Set(rootNodeIds));
      return;
    }

    // When filtering is active, auto-expand nodes that have matching descendants
    const shouldExpand = new Set<string>();

    const processNode = (node: OrgChartPosition) => {
      const nodeMatches = isPersonMatching ? isPersonMatching(node) : false;
      const hasMatchingChildren = hasMatchingDescendants(node);

      // Expand if this node matches or has matching descendants
      if (nodeMatches || hasMatchingChildren) {
        shouldExpand.add(node.id);
      }

      // Process children
      if (node.children) {
        node.children.forEach(processNode);
      }
    };

    data.forEach(processNode);
    setExpandedNodes(shouldExpand);
  }, [data, isFiltered, isPersonMatching, hasMatchingDescendants]);

  // Build parent map for quick ancestor expansion on focus
  const parentMap = useMemo(() => {
    const map = new Map<string, string | null>();
    const walk = (nodes: OrgChartPosition[], parentId: string | null) => {
      nodes.forEach((n) => {
        map.set(n.id, parentId);
        if (n.children && n.children.length) walk(n.children, n.id);
      });
    };
    walk(data, null);
    return map;
  }, [data]);

  // Focus/center on a particular node id when requested
  useEffect(() => {
    if (!focusNodeId) return;
    // Avoid repeated focusing on same id
    if (focusingRef.current === focusNodeId) return;
    focusingRef.current = focusNodeId;

    // 1) Expand all ancestors so the node is visible
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      let cur: string | null | undefined = focusNodeId;
      while (cur) {
        next.add(cur);
        cur = parentMap.get(cur) ?? null;
      }
      return next;
    });

    const centerOnNode = () => {
      if (!outerContainerRef.current) return;
      const container = outerContainerRef.current;
      const containerRect = container.getBoundingClientRect();
      const containerCenterX = containerRect.width / 2;
      const containerCenterY = containerRect.height / 2;

      const pos = nodePositions.get(focusNodeId);
      if (pos) {
        const nodeCenterX = pos.x + pos.width / 2 + CONTENT_PADDING_LEFT;
        const nodeCenterY = pos.y + pos.height / 2 + CONTENT_PADDING_TOP;
        const targetZoom = 0.7;
        const newPanX = containerCenterX - nodeCenterX * targetZoom;
        const newPanY = containerCenterY - nodeCenterY * targetZoom;
        setPan({ x: newPanX, y: newPanY });
        setZoom(targetZoom);
      } else {
        // Fallback to DOM lookup if position not yet recorded
        const el = document.getElementById(`node-${focusNodeId}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          const nodeCenterX = rect.left + rect.width / 2 - containerRect.left;
          const nodeCenterY = rect.top + rect.height / 2 - containerRect.top;
          const targetZoom = 0.7;
          const newPanX = containerCenterX - nodeCenterX * targetZoom;
          const newPanY = containerCenterY - nodeCenterY * targetZoom;
          setPan({ x: newPanX, y: newPanY });
          setZoom(targetZoom);
          setIsCentered(true);
        }
      }
    };

    // Defer centering until after layout and nodePositions settle
    requestAnimationFrame(() => setTimeout(centerOnNode, 50));

    // Clear focusing flag shortly after
    const t = setTimeout(() => {
      if (focusingRef.current === focusNodeId) {
        focusingRef.current = null;
      }
    }, 300);
    return () => clearTimeout(t);
  }, [focusNodeId, nodePositions, parentMap]);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev * 1.15, 3));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev / 1.15, 0.3));
  }, []);

  // handleReset will be moved after layout calculation

  const handlePanTo = useCallback((x: number, y: number) => {
    setPan({ x, y });
  }, []);

// ... (rest of the code remains the same)
  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      // Instead of clearing all node positions, we'll let the layout recalculation
      // handle the updates. This prevents the flicker and ensures connections are maintained.
      return newSet;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    const getAllNodeIds = (nodes: OrgChartPosition[]): string[] => {
      const ids: string[] = [];
      nodes.forEach((node) => {
        ids.push(node.id);
        if (node.children) {
          ids.push(...getAllNodeIds(node.children));
        }
      });
      return ids;
    };

    // Clear node positions to force recalculation
    // setNodePositions(new Map());
    setExpandedNodes(new Set(getAllNodeIds(data)));
  }, [data]);

  const handleCollapseAll = useCallback(() => {
    const rootNodeIds = data.map((node) => node.id);
    // Clear node positions to force recalculation
    // setNodePositions(new Map());
    setExpandedNodes(new Set(rootNodeIds));
  }, [data]);

  const handleSmartFilter = useCallback(() => {
    if (!isFiltered) return;

    // Smart expand: only expand nodes that lead to matches
    const shouldExpand = new Set<string>();

    const processNode = (node: OrgChartPosition) => {
      const nodeMatches = isPersonMatching ? isPersonMatching(node) : false;
      const hasMatchingChildren = hasMatchingDescendants(node);

      if (nodeMatches || hasMatchingChildren) {
        shouldExpand.add(node.id);
      }

      node.children.forEach(processNode);
    };

    data.forEach(processNode);
    setExpandedNodes(shouldExpand);
  }, [data, isFiltered, isPersonMatching, hasMatchingDescendants]);

  const handlePositionUpdate = useCallback(
    (id: string, position: NodePosition) => {
      setNodePositions((prev) => new Map(prev.set(id, position)));
    },
    []
  );

  // Calculate layout positions
  const calculateLayout = useCallback(
    (
      nodes: OrgChartPosition[],
      startX = 0,
      startY = 0,
      level = 0
    ): {
      nodes: Array<{ node: OrgChartPosition; x: number; y: number }>;
      width: number;
    } => {
      const nodeWidth = 220;
      const nodeHeight = 180;
      const horizontalGap = 100; // Significantly increased from 60 to 100
      const verticalGap = 120; // Increased from 100 to 120

      // Calculate subtree widths first
      const calculateSubtreeWidth = (node: OrgChartPosition): number => {
        if (!expandedNodes.has(node.id) || node.children.length === 0) {
          return nodeWidth;
        }

        // Calculate combined width of children
        const childrenWidths = node.children.map(calculateSubtreeWidth);
        const totalChildrenWidth =
          childrenWidths.reduce((sum, width) => sum + width, 0) +
          (node.children.length - 1) * horizontalGap;

        // Return max of node width or children width
        return Math.max(nodeWidth, totalChildrenWidth);
      };

      // Calculate node positions with proper spacing
      const positionNodes = (
        nodes: OrgChartPosition[],
        x: number,
        y: number
      ): {
        positions: Array<{ node: OrgChartPosition; x: number; y: number }>;
        width: number;
      } => {
        if (nodes.length === 0) {
          return { positions: [], width: 0 };
        }

        const positions: Array<{
          node: OrgChartPosition;
          x: number;
          y: number;
        }> = [];
        let currentX = x;
        let totalWidth = 0;

        for (const node of nodes) {
          // Get this node's subtree width
          const subtreeWidth = calculateSubtreeWidth(node);

          // Add this node at the current position
          const nodeX = currentX + (subtreeWidth - nodeWidth) / 2;
          const nodeY = y;
          positions.push({ node, x: nodeX, y: nodeY });

          // Process children if expanded
          if (expandedNodes.has(node.id) && node.children.length > 0) {
            // Calculate children positions
            const childY = y + nodeHeight + verticalGap;
            const childrenPositions = positionNodes(
              node.children,
              currentX,
              childY
            );

            // Add children positions
            positions.push(...childrenPositions.positions);
          }

          // Move to next position
          currentX += subtreeWidth + horizontalGap;
          totalWidth += subtreeWidth;

          // Add gap between nodes (but not after the last one)
          if (nodes.indexOf(node) < nodes.length - 1) {
            totalWidth += horizontalGap;
          }
        }

        return { positions, width: totalWidth };
      };

      const result = positionNodes(nodes, startX, startY);

      return {
        nodes: result.positions,
        width: result.width,
      };
    },
    [expandedNodes]
  );

  const layout = calculateLayout(data, 0, 50);

  // Auto-focus on CEO (root node) on initial load with proper positioning
  useEffect(() => {
    if (data && data.length > 0 && outerContainerRef.current && !isCentered && layout.nodes.length > 0) {
      const centerOnCEO = () => {
        const rootNodes = data.filter((node) => node.level === 0);
        if (rootNodes.length === 0 || !outerContainerRef.current) return;

        const container = outerContainerRef.current;
        const containerRect = container.getBoundingClientRect();
        const containerCenterX = containerRect.width / 2;
        const containerCenterY = containerRect.height / 2;

        // Set zoom to 70% first and use it in pan calculations
        const targetZoom = 0.7;
        setZoom(targetZoom);

        // Find the CEO node in the layout
        const ceoNode = rootNodes[0]; // Get the first root node (CEO)
        const ceoLayoutNode = layout.nodes.find(({ node }) => node.id === ceoNode.id);
        
        if (ceoLayoutNode) {
          // Use the calculated layout position
          const nodeCenterX = ceoLayoutNode.x + 110 + CONTENT_PADDING_LEFT;
          const nodeCenterY = ceoLayoutNode.y + 90 + CONTENT_PADDING_TOP;

          // Calculate the pan needed to center the CEO node
          const newPanX = containerCenterX - nodeCenterX * targetZoom;
          const newPanY = containerCenterY - nodeCenterY * targetZoom;

          // Apply the pan
          setPan({ x: newPanX, y: newPanY });
          setIsCentered(true);
        }
      };

      // Use multiple animation frames to ensure layout is complete
      const animationFrame = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(centerOnCEO, 100);
        });
      });

      return () => cancelAnimationFrame(animationFrame);
    }
  }, [data, isCentered, layout.nodes]);

  // Reset function to center on CEO with 70% zoom
  const handleReset = useCallback(() => {
    // Reset zoom to 70% and center on the CEO (root) person
    const targetZoom = 0.7;
    setZoom(targetZoom);
    
    const centerOnCEO = () => {
      if (!outerContainerRef.current || !data || data.length === 0) return;
      
      const rootNodes = data.filter((node) => node.level === 0);
      const ceoNode = rootNodes.length > 0 ? rootNodes[0] : data[0];
      const container = outerContainerRef.current;
      const containerRect = container.getBoundingClientRect();
      const containerCenterX = containerRect.width / 2;
      const containerCenterY = containerRect.height / 2;

      // Find the CEO node in the layout
      const ceoLayoutNode = layout.nodes.find(({ node }) => node.id === ceoNode.id);
      
      if (ceoLayoutNode) {
        // Use the calculated layout position
        const nodeCenterX = ceoLayoutNode.x + 110 + CONTENT_PADDING_LEFT;
        const nodeCenterY = ceoLayoutNode.y + 90 + CONTENT_PADDING_TOP;

        // Calculate the pan needed to center the CEO node
        const newPanX = containerCenterX - nodeCenterX * targetZoom;
        const newPanY = containerCenterY - nodeCenterY * targetZoom;

        setPan({ x: newPanX, y: newPanY });
      } else {
        // Fallback to using stored node positions
        const pos = nodePositions.get(ceoNode.id);
        if (pos) {
          const nodeCenterX = pos.x + pos.width / 2 + CONTENT_PADDING_LEFT;
          const nodeCenterY = pos.y + pos.height / 2 + CONTENT_PADDING_TOP;
          const newPanX = containerCenterX - nodeCenterX * targetZoom;
          const newPanY = containerCenterY - nodeCenterY * targetZoom;
          setPan({ x: newPanX, y: newPanY });
        }
      }
      setIsCentered(true);
    };
    
    // Use animation frames to ensure layout is ready
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setTimeout(centerOnCEO, 50));
    });
  }, [data, nodePositions, layout.nodes]);

  // Calculate content bounds based on actual node positions
  // Set of node ids shown as top ribbon to avoid duplicate rendering in main layout
  const topIds = useMemo(() => new Set((topConnections || []).map(n => n.id)), [topConnections]);

  // Compute positions for top ribbon nodes relative to CEO position
  const topRibbonPositions = useMemo(() => {
    if (!topTargetId || !topConnections || topConnections.length === 0) {
      return [] as Array<{ node: OrgChartPosition; x: number; y: number }>;
    }
    const ceoPos = nodePositions.get(topTargetId);
    if (!ceoPos) return [];
    const nodeWidth = 220;
    const nodeHeight = 180;
    const horizontalGap = 80;
    const verticalGap = 120;
    const count = topConnections.length;
    const totalWidth = count * nodeWidth + (count - 1) * horizontalGap;
    const startX = ceoPos.x + (ceoPos.width - totalWidth) / 2;
    const y = ceoPos.y - (nodeHeight + verticalGap);
    return topConnections.map((n, i) => ({ node: n, x: startX + i * (nodeWidth + horizontalGap), y }));
  }, [topConnections, topTargetId, nodePositions]);

  const contentBounds = useMemo(() => {
    if (layout.nodes.length === 0) {
      return { minX: 0, minY: 0, maxX: 1000, maxY: 1000 };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    // Include main layout nodes
    layout.nodes.forEach(({ x, y }) => {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + 220); // Add node width
      maxY = Math.max(maxY, y + 180); // Add node height
    });

    // Also include top ribbon nodes (board/investors above CEO) if present
    if (topRibbonPositions.length > 0) {
      topRibbonPositions.forEach(({ x, y }) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + 220);
        maxY = Math.max(maxY, y + 180);
      });
    }

    // Add some padding
    const padding = 50;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    };
  }, [layout.nodes, topRibbonPositions]);

  // Filter nodePositions to only include nodes currently visible in layout,
  // and also include top ribbon nodes so they show up in the MiniMap
  const miniMapNodePositions = useMemo(() => {
    const visibleIds = new Set(layout.nodes.map(({ node }) => node.id));
    const filtered = new Map<string, NodePosition>();
    for (const [id, pos] of nodePositions.entries()) {
      if (visibleIds.has(id)) {
        filtered.set(id, pos);
      }
    }
    // Include top ribbon nodes if their positions are known
    for (const { node } of topRibbonPositions) {
      const pos = nodePositions.get(node.id);
      if (pos) filtered.set(node.id, pos);
    }
    return filtered;
  }, [layout.nodes, nodePositions, topRibbonPositions]);

  // Build extra connections from top ribbon nodes to CEO
  const topRibbonConnections = useMemo(() => {
    if (!topTargetId || topRibbonPositions.length === 0) {
      return [] as Array<{ from: NodePosition; to: NodePosition }>;
    }
    const ceoPos = nodePositions.get(topTargetId);
    if (!ceoPos) return [];
    // Use nodePositions entries populated when top nodes render
    const conns: Array<{ from: NodePosition; to: NodePosition }> = [];
    for (const { node } of topRibbonPositions) {
      const fromPos = nodePositions.get(node.id);
      if (fromPos) conns.push({ from: fromPos, to: ceoPos });
    }
    return conns;
  }, [topTargetId, topRibbonPositions, nodePositions]);

  // Generate connection lines
  const generateConnections = useCallback(() => {
    const connections: Array<{ from: NodePosition; to: NodePosition }> = [];

    const processNode = (node: OrgChartPosition) => {
      const parentPos = nodePositions.get(node.id);

      // Only process children if the node is expanded and has children
      if (expandedNodes.has(node.id) && node.children.length > 0) {
        if (parentPos) {
          node.children.forEach((child) => {
            const childPos = nodePositions.get(child.id);
            if (parentPos && childPos) {
              connections.push({
                from: { ...parentPos },
                to: { ...childPos },
              });
            }
            // Recursively process child nodes
            processNode(child);
          });
        }
      }
    };

    // Start processing from root nodes
    data.forEach(processNode);
    return connections;
  }, [data, expandedNodes, nodePositions]);

  const connections = generateConnections();

  // Merge hierarchy connections with top ribbon connections for MiniMap
  const allConnections = useMemo(
    () => [...connections, ...topRibbonConnections],
    [connections, topRibbonConnections]
  );

  // Compute matching node ids for MiniMap highlighting (search/filter matches)
  const matchingNodeIds = useMemo(() => {
    if (!isPersonMatching) return new Set<string>();
    const set = new Set<string>();
    layout.nodes.forEach(({ node }) => {
      try {
        if (isPersonMatching(node)) set.add(node.id);
      } catch {
        // ignore errors in matching
      }
    });
    return set;
  }, [layout.nodes, isPersonMatching]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 0) {
        setIsDragging(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
    },
    [pan]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) {
        setPan({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.95 : 1.05;
    setZoom((prev) => Math.max(0.3, Math.min(3, prev * delta)));
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "=":
          case "+":
            e.preventDefault();
            handleZoomIn();
            break;
          case "-":
            e.preventDefault();
            handleZoomOut();
            break;
          case "0":
            e.preventDefault();
            handleReset();
            break;
          case "m":
          case "M":
            e.preventDefault();
            setShowMiniMap((prev) => !prev);
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleZoomIn, handleZoomOut, handleReset]);

  // Get container dimensions for mini-map
  const [containerDimensions, setContainerDimensions] = useState({
    width: 800,
    height: window.innerHeight * 0.7, // Default to 70% of viewport height
  });

  // Calculate dynamic height based on available space
  const calculateDynamicHeight = () => {
    if (isFullScreen) {
      // For fullscreen, account for header and filter elements
      return `calc(100vh - ${100 + filterRowHeight + searchSummaryHeight}px)`;
    } else {
      // For normal view, use available viewport minus standard offsets
      const baseOffset = 270; // Base offset for header, padding, etc.
      const dynamicOffset = filterRowHeight + searchSummaryHeight;
      return `calc(100vh - ${baseOffset + dynamicOffset}px)`;
    }
  };

  useEffect(() => {
    const updateDimensions = () => {
      if (outerContainerRef.current) {
        const rect = outerContainerRef.current.getBoundingClientRect();
        setContainerDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  return (
    <div
      ref={outerContainerRef}
      className="relative w-full bg-background border border-border rounded-lg min-h-[300px] max-h-[95vh]"
      style={{
        height: calculateDynamicHeight(),
      }}
    >
      {/* Legend: symbol info */}
      {/* <div className="absolute top-4 left-4 z-30 bg-card rounded-md border border-border px-2 py-1 text-xs text-muted-foreground shadow-sm">
        <span className="text-amber-600">*</span>
      </div> */}

      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-30 flex flex-col gap-2 bg-card rounded-lg shadow-sm border border-border p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomIn}
          className="w-10 h-10 p-0"
          title="Zoom In (Ctrl/Cmd + +)"
        >
          <LucideIcons.ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomOut}
          className="w-10 h-10 p-0"
          title="Zoom Out (Ctrl/Cmd + -)"
        >
          <LucideIcons.ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="w-10 h-10 p-0"
          title="Reset View (Ctrl/Cmd + 0)"
        >
          <LucideIcons.RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Expand/Collapse Toggle (single icon) */}
      <div className="absolute top-4 right-20 z-30 flex flex-col gap-2 bg-card rounded-lg shadow-sm border border-border p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={isAllExpanded ? handleCollapseAll : handleExpandAll}
          className="w-10 h-10 p-0"
          title={isAllExpanded ? "Collapse All" : "Expand All"}
        >
          {isAllExpanded ? (
            <LucideIcons.ChevronRight className="w-4 h-4" />
          ) : (
            <LucideIcons.ChevronDown className="w-4 h-4" />
          )}
        </Button>
        {isFiltered && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSmartFilter}
            className="w-10 h-10 p-0"
            title="Smart Filter View"
          >
            <LucideIcons.Filter className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Zoom Level Indicator */}
      <div className="absolute top-2 left-2 z-30 bg-card rounded-md shadow-sm border border-border px-2 py-1">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <LucideIcons.Move className="w-3 h-3" />
          <span>{Math.round(zoom * 100)}%</span>
          {isFiltered && (
            <Badge variant="secondary" className="ml-1 text-xxs">
              Filtered
            </Badge>
          )}
        </div>
      </div>

      {/* Instructions — bottom-left */}
      <div className="absolute bottom-4 left-4 z-30">
        <div className="bg-card rounded-lg shadow-sm border border-border px-3 py-2">
          <div className="text-xs text-muted-foreground">
            <div>• Drag to pan around</div>
            <div>• Scroll to zoom in/out</div>
            <div>• Click +/- to expand/collapse</div>
            <div>• Ctrl/Cmd + +/- to zoom</div>
            <div>• Ctrl/Cmd + M for mini-map</div>
            <div className="mt-1">• * next to name: pending approval</div>
            {isFiltered && (
              <div className="mt-1 pt-1 border-t border-border">
                <div>• Bright: matches filter</div>
                <div>• Dimmed: path to matches</div>
                <div>• Faded: no matches</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Drop Confirmation Card */}
      {dropConfirm.isVisible && dropConfirm.contact && (
        <DropConfirmCard
          contact={dropConfirm.contact}
          targetNode={dropConfirm.targetNode}
          position={{ x: dropConfirm.dropX, y: dropConfirm.dropY }}
          isAdding={isAddingFromDrop}
          onCancel={() => setDropConfirm({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 })}
          onConfirm={async () => {
            if (!dropConfirm.contact) return;
            setIsAddingFromDrop(true);
            try {
              const clientEnv = typeof window !== 'undefined'
                ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev'
                  : window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife')
                : 'saleslife';
              const body: Record<string, string> = {
                domain,
                fullName: dropConfirm.contact.name,
                linkedInUrl: dropConfirm.contact.linkedin,
                title: dropConfirm.contact.designation ?? '',
                companyId: dropConfirm.contact.companyId ?? '',
              };
              if (dropConfirm.targetNode) {
                body.managerId = dropConfirm.targetNode.id;
              }
              body.source = dropConfirm.contact.source === 'orgchart' ? 'Default Org Chart' : 'My Contact';
              const addApiCode = orgView === 'my' ? '3F53259B' : '87B71232';
              const response = await fetch(`${GoLang_Company_Url}/api/v1/${addApiCode}?domain=${encodeURIComponent(domain)}&x-client=${clientEnv}&${getAppVersionParam()}`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  authToken: localStorage.getItem('authToken') || '',
                },
                body: JSON.stringify(body),
              });
              if (response.status === 409) {
                toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
                setDropConfirm({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 });
                return;
              }
              if (!response.ok) {
                throw new Error(`Failed to add person: ${response.status}`);
              }
              setDropConfirm({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 });
              toast({ title: 'Added to org chart', description: `${dropConfirm.contact.name} has been added successfully.` });
              onPersonAddedFromDrop?.();
            } catch {
              toast({ title: 'Failed to add', description: 'Could not add this person to the org chart. Please try again.', variant: 'destructive' });
            } finally {
              setIsAddingFromDrop(false);
            }
          }}
        />
      )}

      {/* Right-side column: Mini Map */}
      <div className="absolute bottom-4 right-4 z-30 flex flex-col gap-2 items-end">
        <MiniMap
        containerWidth={containerDimensions.width}
        containerHeight={containerDimensions.height}
        contentBounds={contentBounds}
        viewportX={pan.x}
        viewportY={pan.y}
        viewportWidth={containerDimensions.width}
        viewportHeight={containerDimensions.height}
        zoom={zoom}
        onPanTo={handlePanTo}
        nodePositions={miniMapNodePositions}
        connections={allConnections}
        isVisible={showMiniMap}
        onToggleVisibility={() => setShowMiniMap(!showMiniMap)}
        matchingNodeIds={matchingNodeIds}
        isFiltered={isFiltered}
      />
      </div>{/* end right-side column */}

      {/* Chart Container */}
      <div
        ref={scrollContainerRef}
        className="w-full overflow-auto cursor-grab active:cursor-grabbing relative"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onDragOver={(e) => {
          e.preventDefault();
          // Card's onDragOver fires first (React bubbling: child → parent).
          // If a card set the flag, don't override. If no card set it, cursor is over empty space → clear.
          if (!dragOverCardFlagRef.current) {
            draggedOverNodeIdRef.current = null;
          }
          dragOverCardFlagRef.current = false;
        }}
        onDrop={(e) => {
          e.preventDefault();
          try {
            const raw = e.dataTransfer.getData('application/json');
            if (!raw) return;
            const contact: ContactResponse = JSON.parse(raw);
            // Duplicate check
            if (contact.email && existingPersonEmails.has(contact.email.toLowerCase())) {
              toast({ title: 'Already in org chart', description: `${contact.name} is already on the chart.`, variant: 'destructive' });
              return;
            }
            // Find node under cursor using elementsFromPoint (reliable across zoom/pan/CSS transforms)
            const elements = document.elementsFromPoint(e.clientX, e.clientY);
            const cardEl = elements.find(el => el.hasAttribute('data-node-id'));
            const nodeId = cardEl?.getAttribute('data-node-id') ?? null;
            draggedOverNodeIdRef.current = null;
            // Search flattened layout (includes all levels) + top ribbon nodes, not just root-level data[]
            const resolvedNode = nodeId
              ? (layout.nodes.find(({ node }) => node.id === nodeId)?.node
                ?? topRibbonPositions.find(({ node }) => node.id === nodeId)?.node
                ?? null)
              : null;
            // Exclude alumni nodes as drop targets — treat as empty space
            const targetNode = resolvedNode?.isAlumni ? null : resolvedNode;
            setDropConfirm({ isVisible: true, contact, targetNode, dropX: e.clientX, dropY: e.clientY });
          } catch {
            // ignore malformed drag data
          }
        }}
        style={{
          cursor: isDragging ? "grabbing" : "grab",
          height: "calc(100% - 2px)",
          minHeight: "calc(100% - 2px)",
          flex: "1 1 auto",
          display: "flex",
          flexDirection: "column",
          padding: "1rem",
        }}
      >
        <div
          key={dataSignature}
          className="relative min-w-max min-h-max mx-auto"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center",
            width: "fit-content",
            minWidth: "100%",
            padding: "1rem 1.5rem 1.5rem",
            transition: "transform 0.1s ease-out",
            margin: "0.5rem 0",
          }}
        >
          {/* SVG for connection lines */}
          <svg
            className="absolute inset-0 pointer-events-none z-0"
            width="100%"
            height="100%"
            style={{ overflow: "visible" }}
          >
            {connections.map(({ from, to }, index) => {
              // Calculate connection points
              const fromX = from.x + from.width / 2;
              const fromY = from.y + from.height;
              const toX = to.x + to.width / 2;
              const toY = to.y;

              // Create path for L-shaped connection
              const midY = fromY + (toY - fromY) / 2;

              return (
                <g key={index}>
                  {/* Vertical line from parent */}
                  <line
                    x1={fromX}
                    y1={fromY}
                    x2={fromX}
                    y2={midY}
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                  />
                  {/* Horizontal line */}
                  <line
                    x1={fromX}
                    y1={midY}
                    x2={toX}
                    y2={midY}
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                  />
                  {/* Vertical line to child */}
                  <line
                    x1={toX}
                    y1={midY}
                    x2={toX}
                    y2={toY}
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            {/* Top ribbon connection lines */}
            {topRibbonConnections.map(({ from, to }, index) => {
              const fromX = from.x + from.width / 2;
              const fromY = from.y + from.height;
              const toX = to.x + to.width / 2;
              const toY = to.y;
              const midY = fromY + (toY - fromY) / 2;
              return (
                <g key={`top-${index}`}>
                  <line x1={fromX} y1={fromY} x2={fromX} y2={midY} stroke="hsl(var(--border))" strokeWidth="2" />
                  <line x1={fromX} y1={midY} x2={toX} y2={midY} stroke="hsl(var(--border))" strokeWidth="2" />
                  <line x1={toX} y1={midY} x2={toX} y2={toY} stroke="hsl(var(--border))" strokeWidth="2" />
                </g>
              );
            })}
          </svg>

          {/* Render nodes */}
          {layout.nodes.filter(({ node }) => !topIds.has(node.id)).map(({ node, x, y }) => (
            <OrgNode
              key={node.id}
              node={node}
              onPersonClick={onPersonClick}
              getPersonRole={getPersonRole}
              getPersonPersona={getPersonPersona}
              highlightRole={highlightRole}
              highlightPersona={highlightPersona}
              level={node.level}
              expandedNodes={expandedNodes}
              onToggleExpand={handleToggleExpand}
              onPositionUpdate={handlePositionUpdate}
              x={x}
              y={y}
              isPersonMatching={isPersonMatching}
              hasMatchingDescendants={hasMatchingDescendants(node)}
              isFiltered={isFiltered}
              handleCreateContact={handleCreateContact}
              onDragOverNode={(nodeId) => { draggedOverNodeIdRef.current = nodeId; dragOverCardFlagRef.current = true; }}
              onAIPillClick={onAIPillClick}
              orgView={orgView}
            />
          ))}

          {/* Render top ribbon nodes above CEO */}
          {topRibbonPositions.map(({ node, x, y }) => (
            <OrgNode
              key={`top-${node.id}`}
              node={node}
              onPersonClick={onPersonClick}
              getPersonRole={getPersonRole}
              getPersonPersona={getPersonPersona}
              highlightRole={highlightRole}
              highlightPersona={highlightPersona}
              level={0}
              expandedNodes={expandedNodes}
              onToggleExpand={handleToggleExpand}
              onPositionUpdate={handlePositionUpdate}
              x={x}
              y={y}
              isPersonMatching={isPersonMatching}
              hasMatchingDescendants={false}
              isFiltered={isFiltered}
              handleCreateContact={handleCreateContact}
              onDragOverNode={(nodeId) => { draggedOverNodeIdRef.current = nodeId; dragOverCardFlagRef.current = true; }}
              onAIPillClick={onAIPillClick}
              orgView={orgView}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
