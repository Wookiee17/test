import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronLeft, ChevronRight, MoreHorizontal, Video, Users, LogOut, Sun, Moon, UserCircle, Linkedin, Edit2, Check, X, Loader2, HelpCircle, ClipboardList } from 'lucide-react';
import SyncLogNotificationIcon from '@/components/hubspot-sync-log/SyncLogNotificationIcon';
import SupportDialog from '@/components/support/SupportDialog';
import { AuditLogPanel } from '@/components/auditLog/AuditLogPanel';
import WhatsNewPanel from '@/components/releaseNotes/WhatsNewPanel';
import { useNavigate } from 'react-router-dom';
import { useTeamsTheme } from '@/hooks/useTeamsTheme';
import { clearAllUserData } from '@/utils/indexedDB';
import { clearAgendaMemoryCache } from '@/components/askVivi/home/useAgendaQuery';
import { trackEvent } from '@/utils/tracking';
import { API_BASE_URL, GoLang_Person_Url, Person_enrichment_GoLang_API_BASE_URL } from '@/lib/utils';
import { useCurrentUserRole } from '@/hooks/useCurrentUserRole';

// Profile data interface
interface ProfileData {
  displayName?: string;
  email?: string;
  linkedin?: string;
  industry?: string;
  profilePic?: string;
}

const AppHeader = () => {
  const [isAuditLogOpen, setIsAuditLogOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoadingLinkedIn, setIsLoadingLinkedIn] = useState(false);
  const [isEditingLinkedIn, setIsEditingLinkedIn] = useState(false);
  const [tempLinkedInUrl, setTempLinkedInUrl] = useState('');
  const [headerProfilePic, setHeaderProfilePic] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(window.location.pathname === '/support');
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTeamsTheme();
  const { roleName } = useCurrentUserRole();
  const isAdmin = roleName.toLowerCase() === 'admin' || roleName.toLowerCase().startsWith('customer admin');

  // Ctrl+Shift+Y to open Audit Log panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        if (isAdmin) {
          setIsAuditLogOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin]);

  const fetchLinkedInUrlFromD7A434C8 = async (linkedinUrl: string): Promise<string | null> => {
    const authToken = localStorage.getItem('authToken');

    if (!linkedinUrl?.trim()) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/D7A434C8`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { authToken } : {}),
        },
        body: JSON.stringify({ linkedinUrl }),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        console.error('[Profile] D7A434C8 failed:', response.status, text);
        return null;
      }

      const data = await response.json().catch(() => null);

      const returnedName =
        (typeof data?.name === 'string' ? data.name : null) ||
        (typeof data?.data?.name === 'string' ? data.data.name : null) ||
        null;

      const returnedLinkedInUrl =
        (typeof data?.linkedinUrl === 'string' ? data.linkedinUrl : null) ||
        (typeof data?.data?.linkedinUrl === 'string' ? data.data.linkedinUrl : null) ||
        null;

      if (returnedName && returnedName.trim()) {
        localStorage.setItem('userName', returnedName.trim());
      }

      if (returnedLinkedInUrl && returnedLinkedInUrl.trim()) {
        localStorage.setItem('linkedInUrl', returnedLinkedInUrl.trim());
      }

      const resolvedUrl =
        (typeof data === 'string' ? data : null) ||
        data?.linkedinUrl ||
        data?.linkedin_url ||
        data?.LinkedinUrl ||
        data?.LinkedinURL ||
        data?.url ||
        data?.data?.linkedinUrl ||
        data?.data?.linkedin_url ||
        data?.data?.url ||
        null;

      return typeof resolvedUrl === 'string' ? resolvedUrl : null;
    } catch (error) {
      console.error('[Profile] Error calling D7A434C8:', error);
      return null;
    }
  };

  // Fetch profile picture for header avatar on mount
  useEffect(() => {
    const fetchProfilePicture = async () => {
      const authToken = localStorage.getItem('authToken');
      if (!authToken) return;

      try {
        const response = await fetch(
          `${Person_enrichment_GoLang_API_BASE_URL}/4113F7B2?x-client=saleslife`,
          {
            method: 'GET',
            headers: {
              'accept': 'application/json',
              'authtoken': authToken,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setHeaderProfilePic(data.data);
          }
        }
      } catch (error) {
        console.error('[AppHeader] Error fetching profile picture:', error);
      }
    };

    fetchProfilePicture();
  }, []);

  // Fetch user's profile from 74683A13 API when modal opens
  useEffect(() => {
    // Only fetch when modal opens
    if (!showProfileModal) return;

    const fetchUserProfile = async () => {
      const authToken = localStorage.getItem('authToken');
      const userEmail = localStorage.getItem('email');
      const storedLinkedIn = localStorage.getItem('linkedInUrl');

      if (authToken) {
        try {
          const profilePicResponse = await fetch(`${GoLang_Person_Url}/api/v2/4113F7B2?x-client=saleslife`, {
            method: 'GET',
            headers: {
              accept: 'application/json',
              authToken,
            },
          });

          if (profilePicResponse.ok) {
            const picData = await profilePicResponse.json().catch(() => null);
            const profilePicUrl = typeof picData?.data === 'string' ? picData.data.trim() : '';
            const message = typeof picData?.message === 'string' ? picData.message.toLowerCase() : '';

            if (profilePicUrl && !message.includes('invalid url')) {
              setProfileData((prev) => ({
                ...(prev || {}),
                profilePic: profilePicUrl,
              }));
            } else {
              // Ensure we fall back to the avatar when the API says the URL is invalid/missing
              setProfileData((prev) => ({
                ...(prev || {}),
                profilePic: '',
              }));
            }
          } else {
            const text = await profilePicResponse.text().catch(() => '');
            console.error('[Profile] Failed to fetch profile picture:', profilePicResponse.status, text);
          }
        } catch (error) {
          console.error('[Profile] Error fetching profile picture:', error);
        }
      }

      if (storedLinkedIn) {
        try {
          const enrichedUrl = await fetchLinkedInUrlFromD7A434C8(storedLinkedIn);
          if (enrichedUrl) {
            localStorage.setItem('linkedInUrl', enrichedUrl);
            setLinkedInUrl(enrichedUrl);
          }
        } catch {
          // ignore
        }
      }

      console.log('[Profile] Modal opened - fetching user profile');
      console.log('[Profile] Email:', userEmail, 'LinkedIn:', storedLinkedIn);

      if (!authToken) {
        console.log('[Profile] Missing authToken, skipping fetch');
        if (storedLinkedIn) {
          setLinkedInUrl(storedLinkedIn);
        }
        return;
      }

      // If we don't have email or LinkedIn, can't call the API
      if (!userEmail && !storedLinkedIn) {
        console.log('[Profile] Missing both email and LinkedIn, skipping fetch');
        return;
      }

      setIsLoadingLinkedIn(true);
      try {
        // Build URL for 74683A13 API with email and linkedin_url
        let apiUrl = `${Person_enrichment_GoLang_API_BASE_URL}/74683A13?`;
        if (userEmail) {
          apiUrl += `email=${encodeURIComponent(userEmail)}&`;
        }
        if (storedLinkedIn) {
          apiUrl += `linkedin_url=${encodeURIComponent(storedLinkedIn)}&`;
        }
        apiUrl += `x-client=saleslife&ln=en`;

        console.log('[Profile] Fetching from:', apiUrl);

        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'authToken': authToken,
            'Content-Type': 'application/json',
          },
        });

        console.log('[Profile] API response status:', response.status);

        if (response.ok) {
          const responseData = await response.json();
          console.log('[Profile] User profile data:', responseData);

          // 74683A13 returns data inside a 'data' wrapper
          const profileInfo = responseData.data || responseData;

          // IMPORTANT: We do NOT persist LinkedIn URL from 74683A13.
          // The only persisted source of truth is D7A434C8 (stored in localStorage.linkedInUrl).
          const persistedLinkedIn = localStorage.getItem('linkedInUrl') || '';

          // Store profile data from API response
          setProfileData((prev) => ({
            displayName: profileInfo.display_name || profileInfo.name || '',
            email: profileInfo.email || userEmail || '',
            linkedin: persistedLinkedIn || storedLinkedIn || '',
            industry: profileInfo.industry || '',
            profilePic: prev?.profilePic || '',
          }));

          // Keep displayed LinkedIn URL in sync with the persisted value (D7A434C8/localStorage)
          if (persistedLinkedIn) {
            setLinkedInUrl(persistedLinkedIn);
          } else if (storedLinkedIn) {
            setLinkedInUrl(storedLinkedIn);
          }
        } else {
          console.error('[Profile] API call failed:', response.status);
          // Fallback to localStorage
          if (storedLinkedIn) {
            setLinkedInUrl(storedLinkedIn);
          }
        }
      } catch (error) {
        console.error('[Profile] Error fetching user profile:', error);
        // Fallback to localStorage on error
        const storedLinkedIn = localStorage.getItem('linkedInUrl');
        if (storedLinkedIn) {
          setLinkedInUrl(storedLinkedIn);
        }
      } finally {
        setIsLoadingLinkedIn(false);
      }
    };

    fetchUserProfile();
  }, [showProfileModal]);

  const handleGoBack = () => {
    navigate(-1); // Navigate back in history
  };

  const handleGoForward = () => {
    navigate(1); // Navigate forward in history
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    try {
      // Track the event
      trackEvent({
        page: 'Dashboard',
        element: 'Logout',
        pageAction: 'Logout'
      });

      // Clear all user data (IndexedDB, localStorage, sessionStorage)
      clearAgendaMemoryCache();
      await clearAllUserData();
      window.location.href = '/auth/login';
    } catch (error) {
      console.error('Error clearing user data on logout:', error);
      // Fallback: clear localStorage and sessionStorage manually if clearAllUserData fails
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (storageError) {
        console.error('Error clearing storage manually:', storageError);
      }
      window.location.href = '/auth/login';
    }
  };

  const handleOpenProfile = () => {
    setShowProfileMenu(false);
    setShowProfileModal(true);
    setTempLinkedInUrl(linkedInUrl);
  };

  const [isSavingLinkedIn, setIsSavingLinkedIn] = useState(false);

  const handleSaveLinkedIn = async () => {
    const authToken = localStorage.getItem('authToken');

    let savedSuccessfully = false;

    if (!authToken) {
      // Just save locally if no auth token
      setLinkedInUrl(tempLinkedInUrl);
      localStorage.setItem('linkedInUrl', tempLinkedInUrl);
      setIsEditingLinkedIn(false);
      return;
    }

    setIsSavingLinkedIn(true);
    try {
      // Call the 4B6C4F3A API to update LinkedIn URL
      const response = await fetch(`${API_BASE_URL}/4B6C4F3A`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken
        },
        body: JSON.stringify({
          Linkedin: tempLinkedInUrl,
        }),
      });

      if (response.ok) {
        console.log('[Profile] LinkedIn URL saved to server');
        setLinkedInUrl(tempLinkedInUrl);
        localStorage.setItem('linkedInUrl', tempLinkedInUrl);

        const enrichedUrl = await fetchLinkedInUrlFromD7A434C8(tempLinkedInUrl);
        if (enrichedUrl) {
          localStorage.setItem('linkedInUrl', enrichedUrl);
          setLinkedInUrl(enrichedUrl);
        }

        // Update profile data as well
        if (profileData) {
          setProfileData({ ...profileData, linkedin: enrichedUrl || tempLinkedInUrl });
        }

        savedSuccessfully = true;
      } else {
        const text = await response.text().catch(() => '');
        console.error('[Profile] Failed to save LinkedIn URL:', response.status, text);
        // Do not update local state when server rejects the update
        return;
      }
    } catch (error) {
      console.error('[Profile] Error saving LinkedIn URL:', error);
      // Do not update local state when server update fails
      return;
    } finally {
      setIsSavingLinkedIn(false);
      // Close edit mode only when save succeeded (linkedInUrl matches temp)
      if (savedSuccessfully) {
        setIsEditingLinkedIn(false);
      }
    }
  };

  const handleCancelEditLinkedIn = () => {
    setTempLinkedInUrl(linkedInUrl);
    setIsEditingLinkedIn(false);
  };

  // Handle click outside to close the profile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node) &&
        profileButtonRef.current &&
        !profileButtonRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };

    // Add event listener when the menu is shown
    if (showProfileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Clean up the event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileMenu]);

  return (
    <>
      <header className="h-12 bg-teams-header border-b border-teams-divider flex items-center px-4 z-50">
        <div className="flex items-center gap-2">
          <ChevronLeft
            onClick={handleGoBack}
            className="w-5 h-5 text-muted-foreground cursor-pointer hover:text-foreground teams-transition"
          />
          <ChevronRight
            onClick={handleGoForward}
            className="w-5 h-5 text-muted-foreground cursor-pointer hover:text-foreground teams-transition"
          />
        </div>

        <div className="flex-1 mx-4 relative">
          <div className="max-w-xl relative">
            {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search (⌘+E)"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full h-8 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            /> */}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
            onClick={toggleTheme}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Moon className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
          <WhatsNewPanel />
          {isAdmin && (
            <button
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
              onClick={() => setIsAuditLogOpen(true)}
              title="Audit Log"
            >
              <ClipboardList className="w-5 h-5 text-muted-foreground" />
            </button>
          )}
          <button
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
            onClick={() => setShowSupport(true)}
            title="Help & Support"
          >
            <HelpCircle className="w-5 h-5 text-muted-foreground" />
          </button>
          {/* SAL-320: HubSpot sync notification icon */}
          <SyncLogNotificationIcon />
          {/* <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Video className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Users className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button> */}
          <div className="relative">
            <div
              ref={profileButtonRef}
              className="teams-avatar w-8 h-8 cursor-pointer overflow-hidden"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              {headerProfilePic ? (
                <img
                  src={headerProfilePic}
                  alt="Profile"
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span>{localStorage.getItem('email')?.[0]?.toUpperCase() || 'U'}</span>
              )}
            </div>
            {showProfileMenu && createPortal(
              <div
                ref={profileMenuRef}
                className="fixed right-4 top-12 w-64 bg-teams-header rounded-md shadow-lg py-1 border border-teams-divider z-[9999] overflow-visible"
              >
                <div className="px-4 py-2 border-b border-teams-divider">
                  <div className="text-sm font-medium">Account:</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {localStorage.getItem('email') || 'No email found'}
                  </div>
                </div>
                <button
                  onClick={handleOpenProfile}
                  className="flex items-center w-full px-4 py-2 text-sm text-foreground hover:bg-teams-hover teams-transition"
                >
                  <UserCircle className="w-4 h-4 mr-2" />
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2 text-sm text-foreground hover:bg-teams-hover teams-transition"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </div>,
              document.body
            )}
          </div>
        </div>
      </header>

      {/* Audit Log Panel */}
      <AuditLogPanel open={isAuditLogOpen} onClose={() => setIsAuditLogOpen(false)} />

      {/* Support Dialog */}
      <SupportDialog
        open={showSupport}
        onOpenChange={setShowSupport}
        displayName={profileData?.displayName}
        userEmail={localStorage.getItem('email')}
      />

      {/* Profile Modal */}
      {showProfileModal && createPortal(
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-[10000]"
          onClick={() => {
            setShowProfileModal(false);
            setIsEditingLinkedIn(false);
          }}
        >
          <div
            className="bg-teams-header rounded-lg shadow-xl w-full max-w-md border border-teams-divider"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-teams-divider">
              <h2 className="text-lg font-semibold">Profile</h2>
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setIsEditingLinkedIn(false);
                }}
                className="p-1 rounded-full hover:bg-teams-hover teams-transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Profile Picture */}
              {isLoadingLinkedIn ? (
                <div className="flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-teams-input flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                </div>
              ) : profileData?.profilePic ? (
                <div className="flex justify-center">
                  <img
                    src={profileData.profilePic}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-2 border-teams-divider"
                  />
                </div>
              ) : (
                <div className="flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-teams-input flex items-center justify-center">
                    <UserCircle className="w-12 h-12 text-muted-foreground" />
                  </div>
                </div>
              )}

              {/* Industry */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Industry</label>
                <div className="text-sm text-foreground bg-teams-input px-3 py-2 rounded-md">
                  {profileData?.industry || 'Not available'}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Name</label>
                <div className="text-sm text-foreground bg-teams-input px-3 py-2 rounded-md">
                  {profileData?.displayName || 'Not available'}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
                <div className="text-sm text-foreground bg-teams-input px-3 py-2 rounded-md">
                  {profileData?.email || localStorage.getItem('email') || 'Not available'}
                </div>
              </div>

              {/* LinkedIn URL - Editable */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  <div className="flex items-center">
                    <Linkedin className="w-4 h-4 mr-1 text-blue-500" />
                    LinkedIn URL
                  </div>
                </label>
                {isLoadingLinkedIn ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-teams-input px-3 py-2 rounded-md">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </div>
                ) : isEditingLinkedIn ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={tempLinkedInUrl}
                      onChange={(e) => setTempLinkedInUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                      className="flex-1 text-sm bg-teams-input px-3 py-2 rounded-md border border-teams-divider focus:outline-none focus:ring-1 focus:ring-primary"
                      disabled={isSavingLinkedIn}
                    />
                    <button
                      onClick={handleSaveLinkedIn}
                      className="p-2 rounded-md bg-green-600 text-white hover:bg-green-700 teams-transition disabled:opacity-50"
                      title="Save"
                      disabled={isSavingLinkedIn}
                    >
                      {isSavingLinkedIn ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={handleCancelEditLinkedIn}
                      className="p-2 rounded-md bg-teams-hover hover:bg-teams-divider teams-transition"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 text-sm text-foreground bg-teams-input px-3 py-2 rounded-md truncate">
                      {linkedInUrl ? (
                        <a
                          href={linkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          {linkedInUrl}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">Not set</span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setTempLinkedInUrl(linkedInUrl);
                        setIsEditingLinkedIn(true);
                      }}
                      className="p-2 rounded-md bg-teams-hover hover:bg-teams-divider teams-transition"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-teams-divider flex justify-end">
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setIsEditingLinkedIn(false);
                }}
                className="px-4 py-2 rounded-md border border-teams-divider hover:bg-teams-hover teams-transition text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default AppHeader;

