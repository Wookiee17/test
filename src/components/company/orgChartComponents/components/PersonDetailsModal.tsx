'use client';

import React from 'react';
import { GraduationCap, Users2, Linkedin, Pencil, Trash2, Loader2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Person, BuyerRole, PersonaType, Place } from '../types';
import { ContactResponse } from '../OrgChart';

interface PersonDetailsModalProps {
  person: Person | null;
  isOpen: boolean;
  onClose: () => void;
  onAssignRole: () => void;
  onIdentifyPersona: () => void;
  onManageAlumni: () => void;
  onEdit?: () => void;
  onNavigateToContact?: (personId: string, personName: string, personLinkedinUrl?: string) => Promise<ContactResponse | null>;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  orgChartData?: {
    data: Person[];
  };
  onAddToMyOrgChart?: (person: Person) => void;
  onDeleteFromMyOrgChart?: (person: Person) => void;
  onAddToBuyingCommittee?: (person: Person) => void;
  onDeleteFromBuyingCommittee?: (person: Person) => void;
  onSyncToCrm?: (person: Person) => Promise<void>;
}

export function PersonDetailsModal({
  person,
  isOpen,
  onClose,
  onAssignRole,
  onIdentifyPersona,
  onManageAlumni,
  onEdit,
  onNavigateToContact,
  getPersonRole,
  getPersonPersona,
  orgChartData,
  onAddToMyOrgChart,
  onDeleteFromMyOrgChart,
  onAddToBuyingCommittee,
  onDeleteFromBuyingCommittee,
  onSyncToCrm,
}: PersonDetailsModalProps) {
  // Find direct reports for the current person
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [personToDelete, setPersonToDelete] = React.useState<Person | null>(null);
  const [deleteAction, setDeleteAction] = React.useState<() => void>(() => () => { });

  const [showAllReports, setShowAllReports] = React.useState(false);

  const directReports = React.useMemo(() => {
    if (!person?.id || !orgChartData?.data) return [];
    return orgChartData.data.filter((p) => p.managerId === person.id);
  }, [person?.id, orgChartData?.data]);

  // Reset expanded state when person changes
  React.useEffect(() => {
    setShowAllReports(false);
  }, [person?.id]);

  const role = person ? getPersonRole(person.id) : undefined;
  const persona = person ? getPersonPersona(person.id) : undefined;
  // Normalize values for display
  const roleValue = typeof role === 'string' ? role.trim() : role;
  const personaValue = typeof persona === 'string' ? persona.trim() : persona;
  const hasRole = !!roleValue && roleValue.toLowerCase() !== 'none';
  const hasPersona = !!personaValue && personaValue.toLowerCase() !== 'none';
  type WithPlaces = { placeList?: Place[] | null };
  const places: Place[] = ((person as WithPlaces | null)?.placeList ?? []) as Place[];

  // Local state to immediately reflect addition to org chart after API completes
  const [isInMyOrg, setIsInMyOrg] = React.useState<boolean>(!!person?.isInMyOrgChart);
  const [isAddingToOrg, setIsAddingToOrg] = React.useState<boolean>(false);
  const [isNavigatingToContact, setIsNavigatingToContact] = React.useState<boolean>(false);
  const [isSynced, setIsSynced] = React.useState<boolean>(false);
  const [isSyncing, setIsSyncing] = React.useState<boolean>(false);

  React.useEffect(() => {
    setIsInMyOrg(!!person?.isInMyOrgChart);
    setIsSynced(!!person?.crm_synced);
    setIsSyncing(false);
  }, [person?.id]);

  const handleSyncToCrm = async () => {
    if (isSyncing || isSynced || !onSyncToCrm || !person) return;
    try {
      setIsSyncing(true);
      await onSyncToCrm(person);
      setIsSynced(true);
    } catch (error) {
      console.error('Error syncing contact to CRM:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddToMyOrgChart = async () => {
    if (!onAddToMyOrgChart || !person) return;
    try {
      setIsAddingToOrg(true);
      const result = onAddToMyOrgChart(person);
      // Await whether sync or async callback without using 'any'
      await Promise.resolve(result as unknown);
      // Optimistically mark as added; prop sync will keep it consistent later
      setIsInMyOrg(true);
    } catch (e) {
      // Optionally handle error (toast/log). Keep current state on failure.
    } finally {
      setIsAddingToOrg(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl bg-card max-h-[90vh] overflow-y-auto">
        {/* Top-right action aligned with default Dialog close (X) which sits at top-4 right-4 */}
        {onNavigateToContact && person && (
          <div className="absolute top-4 right-10 z-50 sm:right-10 right-2">{/* Responsive positioning: right-2 on mobile, right-10 on sm+ */}
            <Button
              variant="outline"
              size="sm"
              onClick={async (e) => {
                e.stopPropagation();
                if (onNavigateToContact && !isNavigatingToContact) {
                  try {
                    setIsNavigatingToContact(true);
                    await onNavigateToContact(person.id, person.fullName, person.linkedInUrl);
                  } catch (error) {
                    console.error('Error navigating to contact:', error);
                  } finally {
                    setIsNavigatingToContact(false);
                  }
                }
              }}
              disabled={isNavigatingToContact}
              className="h-7 px-1 sm:px-2 py-0 bg-teams-icon-hover text-xs inline-flex items-center gap-1"
              title="Open in contact view"
              aria-label="Open in contact view"
            >
              {isNavigatingToContact && <Loader2 className="w-3 h-3 animate-spin" />}
              <span className="hidden sm:inline">{isNavigatingToContact ? 'Opening...' : 'Open in contact view'}</span>
              <span className="sm:hidden">{isNavigatingToContact ? '...' : 'Open'}</span>
            </Button>
          </div>
        )}
        <DialogHeader>
          <DialogTitle className="text-foreground font-semibold">Person Details</DialogTitle>
        </DialogHeader>

        {person && (
          <div className="space-y-6">
            <div className="flex items-start space-x-3 sm:space-x-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-teams-icon-hover rounded-full flex items-center justify-center text-foreground font-semibold text-sm sm:text-lg border border-border shadow-sm flex-shrink-0">
                {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold text-foreground flex items-center gap-1">
                      {person.fullName}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={onEdit}
                          className="ml-1 inline-flex items-center p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                          aria-label="Edit person"
                          title="Edit person"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      {(onDeleteFromMyOrgChart || onDeleteFromBuyingCommittee) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPersonToDelete(person);
                            setDeleteAction(() => () => {
                              if (onDeleteFromMyOrgChart) return onDeleteFromMyOrgChart(person);
                              if (onDeleteFromBuyingCommittee) return onDeleteFromBuyingCommittee(person);
                            });
                            setShowDeleteConfirm(true);
                          }}
                          className="ml-1 inline-flex items-center p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                          aria-label={onDeleteFromMyOrgChart ? 'Remove from My Org Chart' : 'Remove from Buying Committee'}
                          title={onDeleteFromMyOrgChart ? 'Remove from My Org Chart' : 'Remove from Buying Committee'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                    </h3>
                    {person.isAlumni && (
                      <Badge variant="secondary" className="bg-card text-foreground border-border">
                        Alumni
                      </Badge>
                    )}
                  </div>
                  {onAddToMyOrgChart && (
                    <div className="flex flex-col gap-2 items-start sm:items-end">
                      {isInMyOrg || !!person.isInMyOrgChart ? (
                        <Badge
                          variant="secondary"
                          className="h-7 px-2 py-0 text-[11px] font-medium"
                          style={{ backgroundColor: 'rgba(85, 88, 182, 0.15)', color: '#5558b6', border: '1px solid rgba(85, 88, 182, 0.3)' }}
                          title="Already in my org chart"
                        >
                          <span className="hidden sm:inline">Added to my org chart</span>
                          <span className="sm:hidden">Added to My Org Chart</span>
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleAddToMyOrgChart}
                          disabled={isAddingToOrg}
                          className="bg-teams-icon-hover h-7 px-2 py-0 text-xs"
                          title="Add to My Org Chart"
                        >
                          <span className="hidden sm:inline">{isAddingToOrg ? 'Adding...' : 'Add to My Org Chart'}</span>
                          <span className="sm:hidden">{isAddingToOrg ? 'Adding...' : 'Add to Org'}</span>
                        </Button>
                      )}
                      {/*
                    {onAddToBuyingCommittee && (
                      person.isInBuyingCommittee ? (
                        <Badge
                          variant="secondary"
                          className="bg-green-600/20 text-green-500 border-green-600/30 h-7 px-2 py-0 text-[11px] font-medium"
                          title="Already in Buying Committee"
                        >
                          In Buying Committee
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onAddToBuyingCommittee(person)}
                          className="bg-teams-icon-hover h-7 px-2 py-0 text-xs"
                          title="Add to Buying Committee"
                        >
                          Add to Buying Committee
                        </Button>
                      )
                    )}
                    */}
                    </div>
                  )}
                </div>
                <p className="text-muted-foreground">{person.title}</p>
                {places.length === 0 && person.linkedInUrl && (
                  <a
                    href={person.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View LinkedIn Profile"
                    title="View LinkedIn Profile"
                    className="inline-flex items-center text-muted-foreground hover:text-foreground mt-1"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {/* Place list with LinkedIn icon if available on person */}
                {places.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-muted-foreground">
                    <Linkedin className="w-4 h-4" />
                    {places.map((place: Place, idx: number) => (
                      <span
                        key={idx}
                        className="text-xs bg-muted text-foreground/80 px-2 py-0.5 rounded border border-border"
                      >
                        {[place.city, place.state, place.country]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    ))}
                  </div>
                )}
                {person.addedDate && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Added: {new Date(person.addedDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-medium text-foreground">Current Buyer Role</Label>
                <div className="mt-1">
                  {hasRole ? (
                    <Badge variant="secondary">{roleValue}</Badge>
                  ) : (
                    <span className="text-muted-foreground">Not assigned</span>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-foreground">Persona Type</Label>
                <div className="mt-1">
                  {hasPersona ? (
                    <Badge variant="outline">{personaValue}</Badge>
                  ) : (
                    <span className="text-muted-foreground">Not identified</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Button
                onClick={onAssignRole}
                className="flex-1 bg-teams-icon-hover"
              >
                Assign Buyer Role
              </Button>
              <Button
                variant="outline"
                onClick={onIdentifyPersona}
                className="flex-1 bg-teams-icon-hover"
              >
                Identify Persona
              </Button>
              <Button
                variant="outline"
                onClick={onManageAlumni}
                className="flex-1 items-center gap-2 bg-teams-icon-hover"
              >
                <GraduationCap className="w-4 h-4" />
                <span className="hidden sm:inline">{person.isAlumni ? 'Alumni Status' : 'Mark Alumni'}</span>
                <span className="sm:hidden">Alumni</span>
              </Button>
              {onSyncToCrm && (
                <Button
                  variant="outline"
                  onClick={handleSyncToCrm}
                  disabled={isSyncing || isSynced}
                  className="flex-1 items-center gap-2 bg-teams-icon-hover"
                  title={isSynced ? 'Synced to CRM' : 'Sync to CRM (HubSpot)'}
                >
                  {isSyncing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isSynced ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span className={isSynced ? 'text-green-500' : ''}>
                    {isSynced ? 'Synced' : 'Sync to CRM'}
                  </span>
                </Button>
              )}
            </div>

            {directReports.length > 0 && (
              <Card className="border-border mt-4">
                <CardHeader className="pb-2">
                  <div className="flex items-center space-x-2">
                    <Users2 className="w-5 h-5 text-muted-foreground" />
                    <CardTitle className="text-xs">Direct Reports</CardTitle>
                    <Badge variant="outline" className="ml-auto">
                      {directReports.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {(showAllReports ? directReports : directReports.slice(0, 5)).map((report) => (
                      <div key={report.id} className="flex items-center space-x-3 p-2 hover:bg-muted/50 rounded-lg transition-colors">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {report.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{report.fullName}</p>
                          <p className="text-xs text-muted-foreground truncate">{report.title}</p>
                        </div>
                      </div>
                    ))}
                    {directReports.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAllReports(!showAllReports)}
                        className="w-full text-center text-sm pt-1 cursor-pointer hover:underline"
                        style={{ color: '#5558b6' }}
                      >
                        {showAllReports ? 'Show less' : `+${directReports.length - 5} more reports`}
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Removal</DialogTitle>
          </DialogHeader>
          {deleteError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
              {deleteError}
            </div>
          )}
          <p className="text-xs mb-6">
            Are you sure you want to remove <strong>{personToDelete?.fullName}</strong> from
            {onDeleteFromMyOrgChart ? ' My Org Chart' : ' the Buying Committee'}? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setShowDeleteConfirm(false);
                setDeleteError(null);
              }}
              className="px-4 py-2 rounded-md bg-muted text-foreground hover:bg-muted/80 transition-colors"
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                if (!personToDelete) return;

                setDeleteError(null);
                setIsDeleting(true);

                try {
                  // Execute the delete action
                  if (deleteAction) {
                    await deleteAction();
                  }

                  setShowDeleteConfirm(false);
                  setPersonToDelete(null);
                } catch (err) {
                  setDeleteError(err instanceof Error ? err.message : 'An error occurred');
                } finally {
                  setIsDeleting(false);
                }
              }}
              className="px-4 py-2 rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors flex items-center gap-2"
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
              {onDeleteFromMyOrgChart ? 'Remove from My Org Chart' : 'Remove from Buying Committee'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
