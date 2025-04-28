// import { useState, useEffect, useRef, useCallback } from "react";
// import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
// import { format, parseISO, compareDesc } from "date-fns";
// import { API_BASE_URL, cn, CreateContact, EditContact, DeleteContact, GetContacts, SearchContacts } from "@/lib/utils";
// import { toast } from "@/components/ui/use-toast";
// import { Contact } from "@/types";

// // Helper function to generate UUID in browser
// function generateUUID() {
//   return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
//     const r = Math.random() * 16 | 0;
//     const v = c === 'x' ? r : (r & 0x3 | 0x8);
//     return v.toString(16);
//   });
// }

// type SecondaryItem = { id: string; name: string };
// type SecondaryGroup = { name: string; items: SecondaryItem[] };

// type SecondaryContentWithItems = {
//   title: string;
//   items: SecondaryItem[];
//   addButton?: string;
// };
// type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
// type SecondaryContentEmpty = { title: string; items: never[] };
// type SecondaryContent =
//   | SecondaryContentWithItems
//   | SecondaryContentWithGroups
//   | SecondaryContentEmpty;

// type SecondaryNavProps = {
//   handleGroupClick: (groupName: string) => void;
//   selectedContact: string;
//   contacts?: Contact[];
//   selectedSecondaryItem: string | null;
//   onAddContact?: (contact: Omit<Contact, 'id'>) => void;
//   refreshContacts?: (pageNum?: number, isInitialLoad?: boolean) => Promise<void>;
//   setSelectedSecondaryItem: (item: string | null) => void;
//   searchValue?: string;
//   onSearchChange?: (value: string) => void;
//   onClearSearch?: () => void;
//   isLoading?: boolean;
//   hasMore?: boolean;
//   onLoadMore?: () => void;
//   isSearching?: boolean;
// };

// export default function ContactList({
//   selectedSecondaryItem,
//   selectedContact,
//   handleGroupClick,
//   contacts: initialContacts,
//   onAddContact,
//   refreshContacts,
//   setSelectedSecondaryItem,
//   initialSearchValue = "",
//   searchValue: externalSearchValue,
//   onSearchChange,
//   onClearSearch,
//   isLoading: externalIsLoading,
//   hasMore: externalHasMore,
//   onLoadMore,
//   isSearching: externalIsSearching
// }: SecondaryNavProps & { initialSearchValue?: string }) {
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [selectedContactForAction, setSelectedContactForAction] = useState<Contact | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [showFilters, setShowFilters] = useState(false);
//   const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
//   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

//   // Use external state if provided, otherwise use local state
//   const searchValueToUse = externalSearchValue !== undefined ? externalSearchValue : initialSearchValue;
//   const isLoadingToUse = externalIsLoading !== undefined ? externalIsLoading : false;
//   const hasMoreToUse = externalHasMore !== undefined ? externalHasMore : true;
//   const isSearchingToUse = externalIsSearching !== undefined ? externalIsSearching : false;

//   // Local refs for infinite scrolling
//   const observerRef = useRef<IntersectionObserver | null>(null);
//   const loadingRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);

//   const [newContact, setNewContact] = useState<Contact>({
//     id: generateUUID(),
//     firstName: "",
//     lastName: "",
//     displayName: "",
//     email: "",
//     designation: "",
//     linkedin: "",
//     isActive: true,
//     userId: "", // This should be set by the parent component
//     createdDate: new Date().toISOString(),
//     modifiedDate: new Date().toISOString(),
//     orgId: "", // This should be set by the parent component
//   });

//   // Fetch contacts with pagination
//   const fetchContacts = useCallback(async (pageNum: number, filterType: 'alphabetical' | 'latest', isInitialLoad = false) => {
//     // Skip if already loading or if we're in search mode
//     if (isLoading || isFetchingRef.current || isSearching) return;

//     isFetchingRef.current = true;
//     setIsLoading(true);

//     try {
//       console.log(`Fetching contacts: page=${pageNum}, filter=${filterType}, current state page=${page}`);
//       const response = await fetch(`${API_BASE_URL}/${GetContacts}?page=${pageNum}&pageSize=${pageSize}&filter=${filterType}`, {
//         method: 'GET',
//         headers: {
//           'authToken': localStorage.getItem('authToken') || '',
//         }
//       });

//       if (!response.ok) {
//         throw new Error('Failed to fetch contacts');
//       }

//       const data = await response.json();
//       console.log(`Received ${data.contacts.length} contacts, hasMore: ${data.hasMore}`);

//       // Update contacts state
//       setContacts(prev => isInitialLoad || pageNum === 1 ? data.contacts : [...prev, ...data.contacts]);
//       setHasMore(data.hasMore);
//       setPage(pageNum);
//     } catch (err) {
//       console.error('Error fetching contacts:', err);
//       toast({
//         title: "Error",
//         description: err instanceof Error ? err.message : 'Failed to load contacts',
//         variant: "destructive",
//       });
//     } finally {
//       setIsLoading(false);
//       isFetchingRef.current = false;
//     }
//   }, [pageSize, isLoading, isSearching, page]);

//   // Search contacts API
//   const searchContacts = useCallback(async (query: string, pageNum: number, isNewSearch = false) => {
//     if (!query.trim() || (isLoading && !isNewSearch) || isFetchingRef.current) return;

//     isFetchingRef.current = true;
//     setIsLoading(true);
//     setIsSearching(true);

//     try {
//       console.log(`Searching contacts: query=${query}, page=${pageNum}`);
//       const response = await fetch(`${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(query)}&page=${pageNum}&pageSize=${pageSize}`, {
//         method: 'GET',
//         headers: {
//           'authToken': localStorage.getItem('authToken') || '',
//         }
//       });

//       if (!response.ok) {
//         throw new Error('Failed to search contacts');
//       }

//       const data = await response.json();
//       console.log('Search response:', data);

//       // Handle different response formats
//       // If data is an array, it's the contacts array directly
//       const contactsArray = Array.isArray(data) ? data : data.contacts || [];
//       const hasMoreResults = Array.isArray(data) ? contactsArray.length === pageSize : (data.hasMore || false);

//       console.log(`Search returned ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);

//       // Update contacts state
//       setContacts(prev => isNewSearch ? contactsArray : [...prev, ...contactsArray]);
//       setHasMore(hasMoreResults);
//       setPage(pageNum);
//     } catch (err) {
//       console.error('Error searching contacts:', err);
//       toast({
//         title: "Error",
//         description: err instanceof Error ? err.message : 'Failed to search contacts',
//         variant: "destructive",
//       });
//     } finally {
//       setIsLoading(false);
//       isFetchingRef.current = false;
//     }
//   }, [pageSize, isLoading]);

//   // Handle search input changes with debounce
//   const handleSearchChange = useCallback((value: string) => {
//     setSearchValue(value);

//     // Clear any existing timeout
//     if (searchTimeoutRef.current) {
//       window.clearTimeout(searchTimeoutRef.current);
//     }

//     // If search is cleared, reset to normal fetch mode
//     if (!value.trim()) {
//       console.log('Search cleared, resetting to full contact list with page 1');

//       // Reset all search-related state in one go
//       // This prevents multiple re-renders that could trigger unwanted API calls
//       setIsSearching(false);
//       setPage(1);
//       setHasMore(true);

//       // Use a flag to prevent other effects from triggering API calls
//       isFetchingRef.current = true;

//       // Delay the API call to ensure all state updates are processed
//       setTimeout(() => {
//         console.log('Executing delayed fetch after search clear with forced page 1');
//         // Force page 1 in the API call regardless of state
//         fetch(`${API_BASE_URL}/${GetContacts}?page=1&pageSize=${pageSize}&filter=${filter}`, {
//           method: 'GET',
//           headers: {
//             'authToken': localStorage.getItem('authToken') || '',
//           }
//         })
//         .then(response => {
//           if (!response.ok) {
//             throw new Error('Failed to fetch contacts');
//           }
//           return response.json();
//         })
//         .then(data => {
//           console.log(`Received ${data.contacts.length} contacts after search clear, hasMore: ${data.hasMore}`);
//           setContacts(data.contacts || []);
//           setHasMore(data.hasMore || false);
//           setPage(1); // Reinforce page 1
//         })
//         .catch(err => {
//           console.error('Error fetching contacts after search clear:', err);
//           toast({
//             title: "Error",
//             description: err instanceof Error ? err.message : 'Failed to load contacts',
//             variant: "destructive",
//           });
//         })
//         .finally(() => {
//           isFetchingRef.current = false;
//           setIsLoading(false);
//         });
//       }, 50);

//       return;
//     }

//     // Set a new timeout for the search
//     searchTimeoutRef.current = window.setTimeout(() => {
//       console.log('Search timeout triggered, searching with page 1');
//       setPage(1);
//       searchContacts(value, 1, true);
//     }, 500); // 500ms debounce
//   }, [filter, pageSize, searchContacts]);

//   // Add a clear search button
//   const clearSearch = useCallback(() => {
//     console.log('Clear search button clicked, resetting to page 1');

//     // Reset search value first
//     setSearchValue('');

//     // Reset all search-related state in one go
//     setIsSearching(false);
//     setPage(1);
//     setHasMore(true);

//     // Use a flag to prevent other effects from triggering API calls
//     isFetchingRef.current = true;
//     setIsLoading(true);

//     // Make a direct API call with forced page 1
//     console.log('Making direct API call after clear button with forced page 1');
//     fetch(`${API_BASE_URL}/${GetContacts}?page=1&pageSize=${pageSize}&filter=${filter}`, {
//       method: 'GET',
//       headers: {
//         'authToken': localStorage.getItem('authToken') || '',
//       }
//     })
//     .then(response => {
//       if (!response.ok) {
//         throw new Error('Failed to fetch contacts');
//       }
//       return response.json();
//     })
//     .then(data => {
//       console.log(`Received ${data.contacts.length} contacts after clear button, hasMore: ${data.hasMore}`);
//       setContacts(data.contacts || []);
//       setHasMore(data.hasMore || false);
//       setPage(1); // Reinforce page 1
//     })
//     .catch(err => {
//       console.error('Error fetching contacts after clear button:', err);
//       toast({
//         title: "Error",
//         description: err instanceof Error ? err.message : 'Failed to load contacts',
//         variant: "destructive",
//       });
//     })
//     .finally(() => {
//       isFetchingRef.current = false;
//       setIsLoading(false);
//     });
//   }, [filter, pageSize]);

//   // Load more contacts when scrolled to bottom
//   const loadMoreContacts = useCallback(() => {
//     if (!hasMore || isLoading || isFetchingRef.current) return;

//     if (isSearching && searchValue.trim()) {
//       console.log('Loading more search results, page:', page + 1);
//       searchContacts(searchValue, page + 1);
//     } else {
//       console.log('Loading more contacts, page:', page + 1);
//       fetchContacts(page + 1, filter);
//     }
//   }, [fetchContacts, hasMore, isLoading, page, filter, isSearching, searchValue, searchContacts]);

//   // Initialize intersection observer for infinite scrolling
//   useEffect(() => {
//     // Disconnect previous observer if exists
//     if (observerRef.current) {
//       observerRef.current.disconnect();
//     }

//     // Create new observer
//     observerRef.current = new IntersectionObserver(
//       (entries) => {
//         const [entry] = entries;
//         if (entry.isIntersecting && hasMore && !isLoading && !isFetchingRef.current) {
//           loadMoreContacts();
//         }
//       },
//       {
//         threshold: 0.1,
//         rootMargin: "100px"
//       }
//     );

//     // Observe loading element if it exists
//     if (loadingRef.current) {
//       observerRef.current.observe(loadingRef.current);
//     }

//     return () => {
//       if (observerRef.current) {
//         observerRef.current.disconnect();
//       }
//     };
//   }, [loadMoreContacts, hasMore, isLoading]);

//   // Alternative approach: manual scroll detection with debounce
//   const handleScroll = useCallback(() => {
//     if (!containerRef.current || isLoading || !hasMore || isFetchingRef.current) return;

//     const container = containerRef.current;
//     const { scrollTop, scrollHeight, clientHeight } = container;

//     // Check if scrolled to bottom (with a small threshold)
//     if (scrollHeight - scrollTop - clientHeight < 50) {
//       loadMoreContacts();
//     }
//   }, [loadMoreContacts, isLoading, hasMore]);

//   // Add scroll event listener with debounce
//   useEffect(() => {
//     const container = containerRef.current;
//     if (!container) return;

//     // Debounce scroll handler to prevent too many calls
//     let scrollTimeout: number | null = null;

//     const debouncedScrollHandler = () => {
//       if (scrollTimeout) {
//         window.clearTimeout(scrollTimeout);
//       }

//       scrollTimeout = window.setTimeout(() => {
//         handleScroll();
//       }, 200); // 200ms debounce
//     };

//     container.addEventListener('scroll', debouncedScrollHandler);

//     return () => {
//       if (scrollTimeout) {
//         window.clearTimeout(scrollTimeout);
//       }
//       container.removeEventListener('scroll', debouncedScrollHandler);
//     };
//   }, [handleScroll]);

//   // Initial fetch - only once on component mount
//   useEffect(() => {
//     // Only fetch if no initial contacts were provided
//     if (!initialContacts || initialContacts.length === 0) {
//       fetchContacts(1, filter, true);
//     } else {
//       setContacts(initialContacts);
//     }

//     // Cleanup search timeout on unmount
//     return () => {
//       if (searchTimeoutRef.current) {
//         window.clearTimeout(searchTimeoutRef.current);
//       }
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Refetch when filter changes (only if not in search mode)
//   useEffect(() => {
//     if (isSearching) return;

//     if (sortBy === 'name') {
//       setFilter('alphabetical');
//     } else {
//       setFilter('latest');
//     }

//     // Only reset and fetch if the filter has actually changed
//     if ((sortBy === 'name' && filter !== 'alphabetical') ||
//         (sortBy === 'date' && filter !== 'latest')) {
//       // Reset pagination and fetch with new filter
//       setPage(1);
//       fetchContacts(1, sortBy === 'name' ? 'alphabetical' : 'latest', true);
//     }
//   }, [sortBy, fetchContacts, filter, isSearching]);

//   const validateForm = () => {
//     if (!newContact.firstName && !newContact.lastName && !newContact.email && !newContact.linkedin) {
//       setError('At least one of First Name, Last Name, Email, or LinkedIn is required');
//       return false;
//     }
//     return true;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);

//     if (!validateForm()) {
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const response = await fetch(`${API_BASE_URL}/${CreateContact}`, {
//         method: 'POST',
//         headers: {
//           'authToken': localStorage.getItem('authToken') || '',
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           id: newContact.id,
//           firstName: newContact.firstName,
//           lastName: newContact.lastName,
//           email: newContact.email,
//           designation: newContact.designation,
//           linkedin: newContact.linkedin,
//         })
//       });

//       if (!response.ok) {
//         throw new Error('Failed to create contact');
//       }

//       const data = await response.json();

//       if (onAddContact) {
//         onAddContact({
//           ...newContact,
//           createdDate: new Date().toISOString(),
//           modifiedDate: new Date().toISOString(),
//         });
//       }

//       // Show success toast
//       toast({
//         title: "Success",
//         description: "Contact created successfully",
//       });

//       if (refreshContacts) {
//         await handleRefreshContacts();
//       }

//       // Reset form
//       setNewContact({
//         id: generateUUID(),
//         firstName: "",
//         lastName: "",
//         displayName: "",
//         email: "",
//         designation: "",
//         linkedin: "",
//         isActive: true,
//         userId: "",
//         createdDate: new Date().toISOString(),
//         modifiedDate: new Date().toISOString(),
//         orgId: "",
//       });

//       // Close modal
//       setShowAddModal(false);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : 'An error occurred');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Filter and sort contacts
//   const sortedContacts = [...contacts]
//     .filter((contact) => {
//       if (!searchValue) return true;
//       const searchLower = searchValue.toLowerCase();
//       return (
//         (contact.firstName && contact.firstName.toLowerCase().includes(searchLower)) ||
//         (contact.lastName && contact.lastName.toLowerCase().includes(searchLower)) ||
//         (contact.email && contact.email.toLowerCase().includes(searchLower)) ||
//         (contact.designation && contact.designation.toLowerCase().includes(searchLower))
//       );
//     })
//     .sort((a, b) => {
//       if (sortBy === 'name') {
//         const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
//         const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
//         return sortOrder === 'asc'
//           ? nameA.localeCompare(nameB)
//           : nameB.localeCompare(nameA);
//       } else {
//         return sortOrder === 'asc'
//           ? new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
//           : new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
//       }
//     });

//   const toggleSortOrder = () => {
//     setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
//   };

//   const handleSortByChange = (newSortBy: 'name' | 'date') => {
//     if (sortBy === newSortBy) {
//       toggleSortOrder();
//     } else {
//       setSortBy(newSortBy);
//       setSortOrder('asc');
//     }
//   };

//   const handleRefreshContacts = useCallback(async () => {
//     await fetchContacts(1, filter);
//     if (refreshContacts) {
//       await refreshContacts();
//     }
//   }, [fetchContacts, filter, refreshContacts]);

//   return (
//     <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
//       <div className="p-4 flex justify-between items-center">
//         <h2 className="text-xl font-semibold">Contacts</h2>
//         <div className="flex gap-2">
//           <button
//             onClick={() => setShowFilters(!showFilters)}
//             className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//           >
//             <Filter className="w-5 h-5 text-foreground" />
//           </button>
//           <button
//             onClick={() => setShowAddModal(true)}
//             className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//           >
//             <Plus className="w-5 h-5 text-foreground" />
//           </button>
//         </div>
//       </div>

//       {showFilters && (
//         <div className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
//           <div className="flex justify-between items-center mb-2">
//             <div className="text-sm font-medium">Sort by:</div>
//             <button
//               onClick={() => setShowFilters(false)}
//               className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
//             >
//               <X className="w-4 h-4 text-foreground" />
//             </button>
//           </div>
//           <div className="flex flex-col gap-2">
//             <button
//               onClick={() => handleSortByChange('name')}
//               className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'name' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
//             >
//               <span>Name</span>
//               {sortBy === 'name' && (
//                 sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
//               )}
//             </button>
//             <button
//               onClick={() => handleSortByChange('date')}
//               className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'date' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
//             >
//               <span>Last Modified</span>
//               {sortBy === 'date' && (
//                 sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
//               )}
//             </button>
//           </div>
//         </div>
//       )}

//       {showAddModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Add Contact</h3>
//               <button
//                 onClick={() => setShowAddModal(false)}
//                 className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//                 disabled={isSubmitting}
//               >
//                 <X className="w-5 h-5 text-foreground" />
//               </button>
//             </div>
//             {error && (
//               <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
//                 {error}
//               </div>
//             )}
//             <form onSubmit={handleSubmit}>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     First Name
//                     <span className="text-xs text-gray-400 ml-1">(Fill at least one: First Name, Last Name, Email, or LinkedIn)</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={newContact.firstName}
//                     onChange={(e) => setNewContact({ ...newContact, firstName: e.target.value })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Last Name</label>
//                   <input
//                     type="text"
//                     value={newContact.lastName}
//                     onChange={(e) => setNewContact({ ...newContact, lastName: e.target.value })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Email</label>
//                   <input
//                     type="email"
//                     value={newContact.email}
//                     onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">LinkedIn</label>
//                   <input
//                     type="url"
//                     value={newContact.linkedin}
//                     onChange={(e) => setNewContact({ ...newContact, linkedin: e.target.value })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     placeholder="https://linkedin.com/in/username"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Designation</label>
//                   <input
//                     type="text"
//                     value={newContact.designation}
//                     onChange={(e) => setNewContact({ ...newContact, designation: e.target.value })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div className="flex justify-end gap-3 mt-6">
//                   <button
//                     type="button"
//                     onClick={() => setShowAddModal(false)}
//                     className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition"
//                     disabled={isSubmitting}
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium teams-transition flex items-center gap-2"
//                     disabled={isSubmitting}
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                         Creating...
//                       </>
//                     ) : (
//                       'Create Contact'
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Edit Modal */}
//       {showEditModal && selectedContactForAction && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Edit Contact</h3>
//               <button
//                 onClick={() => {
//                   setShowEditModal(false);
//                   setSelectedContactForAction(null);
//                 }}
//                 className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//                 disabled={isSubmitting}
//               >
//                 <X className="w-5 h-5 text-foreground" />
//               </button>
//             </div>
//             {error && (
//               <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
//                 {error}
//               </div>
//             )}
//             <form onSubmit={async (e) => {
//               e.preventDefault();
//               if (!selectedContactForAction) return;

//               setError(null);
//               setIsSubmitting(true);

//               try {
//                 const response = await fetch(`${API_BASE_URL}/${EditContact}/${selectedContactForAction.id}`, {
//                   method: 'PUT',
//                   headers: {
//                     'authToken': localStorage.getItem('authToken') || '',
//                     'Content-Type': 'application/json',
//                   },
//                   body: JSON.stringify({
//                     firstName: selectedContactForAction.firstName,
//                     lastName: selectedContactForAction.lastName,
//                     email: selectedContactForAction.email,
//                     designation: selectedContactForAction.designation,
//                     linkedin: selectedContactForAction.linkedin,
//                   })
//                 });

//                 if (!response.ok) {
//                   throw new Error('Failed to update contact');
//                 }

//                 setShowEditModal(false);
//                 setSelectedContactForAction(null);
//                 if (refreshContacts) await refreshContacts();
//               } catch (err) {
//                 setError(err instanceof Error ? err.message : 'An error occurred');
//               } finally {
//                 setIsSubmitting(false);
//               }
//             }}>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">First Name</label>
//                   <input
//                     type="text"
//                     value={selectedContactForAction.firstName}
//                     onChange={(e) => setSelectedContactForAction({
//                       ...selectedContactForAction,
//                       firstName: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Last Name</label>
//                   <input
//                     type="text"
//                     value={selectedContactForAction.lastName}
//                     onChange={(e) => setSelectedContactForAction({
//                       ...selectedContactForAction,
//                       lastName: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Email</label>
//                   <input
//                     type="email"
//                     value={selectedContactForAction.email}
//                     onChange={(e) => setSelectedContactForAction({
//                       ...selectedContactForAction,
//                       email: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Designation</label>
//                   <input
//                     type="text"
//                     value={selectedContactForAction.designation}
//                     onChange={(e) => setSelectedContactForAction({
//                       ...selectedContactForAction,
//                       designation: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">LinkedIn</label>
//                   <input
//                     type="url"
//                     value={selectedContactForAction.linkedin}
//                     onChange={(e) => setSelectedContactForAction({
//                       ...selectedContactForAction,
//                       linkedin: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//               </div>
//               <div className="flex justify-end gap-3 mt-6">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setShowEditModal(false);
//                     setSelectedContactForAction(null);
//                   }}
//                   className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
//                   disabled={isSubmitting}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
//                   disabled={isSubmitting}
//                 >
//                   {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
//                   Save Changes
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Delete Confirmation Modal */}
//       {showDeleteConfirm && selectedContactForAction && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Delete Contact</h3>
//               <button
//                 onClick={() => {
//                   setShowDeleteConfirm(false);
//                   setSelectedContactForAction(null);
//                 }}
//                 className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//                 disabled={isSubmitting}
//               >
//                 <X className="w-5 h-5 text-foreground" />
//               </button>
//             </div>
//             {error && (
//               <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
//                 {error}
//               </div>
//             )}
//             <p className="text-sm mb-6">
//               Are you sure you want to delete <strong>{selectedContactForAction.firstName} {selectedContactForAction.lastName}</strong>? This action cannot be undone.
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => {
//                   setShowDeleteConfirm(false);
//                   setSelectedContactForAction(null);
//                 }}
//                 className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={async () => {
//                   if (!selectedContactForAction) return;

//                   setError(null);
//                   setIsSubmitting(true);

//                   try {
//                     const response = await fetch(`${API_BASE_URL}/${DeleteContact}/${selectedContactForAction.id}`, {
//                       method: 'DELETE',
//                       headers: {
//                         'authToken': localStorage.getItem('authToken') || '',
//                       }
//                     });

//                     if (!response.ok) {
//                       throw new Error('Failed to delete contact');
//                     }

//                     setShowDeleteConfirm(false);
//                     setSelectedContactForAction(null);
//                     handleGroupClick(''); // Clear selected contact
//                     setSelectedSecondaryItem(null); // Clear selected secondary item
//                     if (refreshContacts) await refreshContacts();
//                   } catch (err) {
//                     setError(err instanceof Error ? err.message : 'An error occurred');
//                   } finally {
//                     setIsSubmitting(false);
//                   }
//                 }}
//                 className="px-4 py-2 rounded-md bg-red-500 text-white teams-transition flex items-center gap-2"
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
//                 Delete Contact
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//       <div className="px-4 mb-3">
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//           <input
//             type="text"
//             placeholder="Search contacts..."
//             value={searchValue}
//             onChange={(e) => handleSearchChange(e.target.value)}
//             className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//           />
//           {searchValue && (
//             <button
//               onClick={clearSearch}
//               className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
//             >
//               <X className="w-3 h-3 text-foreground" />
//             </button>
//           )}
//         </div>
//       </div>

//       <div
//         ref={containerRef}
//         className="flex-1 overflow-y-auto"
//       >
//         {sortedContacts.map((contact) => (
//           <div
//             key={contact.id}
//             onClick={() => handleGroupClick(contact.id)}
//             className={cn(
//               "group px-4 py-3 cursor-pointer teams-transition",
//               selectedSecondaryItem === contact.id
//                 ? "bg-teams-hover"
//                 : "hover:bg-teams-hover"
//             )}
//           >
//             <div className="flex items-start gap-3">
//               <div className="flex-1 min-w-0">
//                 <div className="flex justify-between items-center">
//                   <h3 className={cn("text-sm font-medium truncate")}>
//                     {contact.firstName} {contact.lastName}
//                   </h3>
//                   <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setSelectedContactForAction(contact);
//                         setShowEditModal(true);
//                       }}
//                       className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
//                     >
//                       <Pencil className="w-4 h-4 text-foreground" />
//                     </button>
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setSelectedContactForAction(contact);
//                         setShowDeleteConfirm(true);
//                       }}
//                       className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
//                     >
//                       <Trash2 className="w-4 h-4 text-foreground" />
//                     </button>
//                   </div>
//                 </div>
//                 <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
//                   {contact.designation || contact.email}
//                 </p>
//               </div>
//             </div>
//           </div>
//         ))}
//         {contacts.length === 0 && !isLoading && (
//           <div className="px-4 py-3 text-sm text-muted-foreground">
//             {searchValue ? "No contacts found matching your search" : "No contacts found"}
//           </div>
//         )}

//         {/* Loading indicator for infinite scroll */}
//         <div
//           ref={loadingRef}
//           className="py-4 flex justify-center"
//           style={{ minHeight: '40px' }}
//         >
//           {isLoading && (
//             <div className="flex items-center gap-2 text-sm text-muted-foreground">
//               <Loader2 className="w-4 h-4 animate-spin" />
//               <span>Loading {isSearching ? "search results" : "more contacts"}...</span>
//             </div>
//           )}
//           {!isLoading && hasMore && contacts.length > 0 && (
//             <div className="text-xs text-muted-foreground">
//               Scroll for more
//             </div>
//           )}
//           {!hasMore && contacts.length > 0 && (
//             <div className="text-xs text-muted-foreground">
//               {isSearching ? "No more search results" : "No more contacts"}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
