import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronLeft, ChevronRight, MoreHorizontal, Video, Users, LogOut, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTeamsTheme } from '@/hooks/useTeamsTheme';
import { clearAllUserData } from '@/utils/indexedDB';
import { trackEvent } from '@/utils/tracking';

const AppHeader = () => {
  const [searchValue, setSearchValue] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTeamsTheme();
  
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
            className="teams-avatar w-8 h-8 cursor-pointer"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <span>{localStorage.getItem('email')?.[0]?.toUpperCase() || 'U'}</span>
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
  );
};

export default AppHeader;
