// import { useState, useEffect } from "react";
// import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2 } from "lucide-react";
// import { format } from "date-fns";
// import { API_BASE_URL, cn, CreateContact, EditContact, DeleteContact } from "@/lib/utils";
// import { toast } from "@/components/ui/use-toast";
// import { Prompt } from "@/types";
// import { randomUUID } from "crypto";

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
//   prompts?: Prompt[];
//   selectedSecondaryItem: string | null;
//   onAddPrompt?: (prompt: Omit<Prompt, 'id'>) => void;
//   refreshPrompts?: () => Promise<void>;
//   setSelectedSecondaryItem: (item: string | null) => void;
// };

// export default function PromptList({
//   selectedSecondaryItem,
//   selectedContact,
//   handleGroupClick,
//   prompts,
//   onAddPrompt,
//   refreshPrompts,
//   setSelectedSecondaryItem
// }: SecondaryNavProps) {
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [selectedPromptForAction, setSelectedPromptForAction] = useState<Prompt | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [searchValue, setSearchValue] = useState("");
//   const [newPrompt, setNewPrompt] = useState<Prompt>({
//     id: crypto.randomUUID(),
//     name: "",
//     description: "",
//     prompt: "",
//     linkedin: "",
//     isActive: true,
//     userId: "", // This should be set by the parent component
//     createdDate: new Date().toISOString(),
//     modifiedDate: new Date().toISOString(),
//     orgId: "", // This should be set by the parent component
//   });

//   const validateForm = () => {
//     if (!newPrompt.name && !newPrompt.description && !newPrompt.prompt) {
//       setError('At least one of Name, Description, or Prompt is required');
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
//           id: newPrompt.id,
//           name: newPrompt.name,
//           description: newPrompt.description,
//           prompt: newPrompt.prompt,
//           linkedin: newPrompt.linkedin,
//         })
//       });

//       if (!response.ok) {
//         throw new Error('Failed to create prompt');
//       }

//       const data = await response.json();
      
//       if (onAddPrompt) {
//         onAddPrompt({
//           ...newPrompt,
//           createdDate: new Date().toISOString(),
//           modifiedDate: new Date().toISOString(),
//         });
//       }

//       // Show success toast
//       toast({
//         title: "Success",
//         description: "Prompt created successfully",
//       });

//       if (refreshPrompts) {
//         await refreshPrompts();
//       }

//       setShowAddModal(false);
//       setNewPrompt({
//         id: crypto.randomUUID(),
//         name: '',
//         description: '',
//         prompt: '',
//         linkedin: '',
//         isActive: true,
//         userId: '',
//         createdDate: new Date().toISOString(),
//         modifiedDate: new Date().toISOString(),
//         orgId: '',
//       });
//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : 'Failed to create prompt';
//       setError(errorMessage);
      
//       // Show error toast
//       toast({
//         title: "Error",
//         description: errorMessage,
//         variant: "destructive",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const filteredPrompts = prompts?.filter(prompt => {
//     if (!searchValue) return true;
//     const searchLower = searchValue.toLowerCase();
//     return (
//       prompt.name?.toLowerCase().includes(searchLower) ||
//       prompt.description?.toLowerCase().includes(searchLower) ||
//       prompt.prompt?.toLowerCase().includes(searchLower)
//     );
//   }) || [];

//   return (
//     <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
//       <div className="p-4 flex justify-between items-center">
//         <h2 className="text-xl font-semibold">Contacts</h2>
//         <div className="flex gap-2">
//           <button className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition">
//             <MoreHorizontal className="w-5 h-5 text-foreground" />
//           </button>
//           <button className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition">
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

//       {showAddModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//         <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-lg font-semibold">Add Contact</h3>
//             <button 
//               onClick={() => setShowAddModal(false)}
//               className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
//               disabled={isSubmitting}
//             >
//               <X className="w-5 h-5 text-foreground" />
//             </button>
//           </div>
//           {error && (
//             <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
//               {error}
//             </div>
//           )}
//           <form onSubmit={handleSubmit}>
//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium mb-1">
//                   Name
//                   <span className="text-xs text-gray-400 ml-1">(Fill at least one: Name, Description, or Prompt)</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={newPrompt.name}
//                   onChange={(e) => setNewPrompt({ ...newPrompt, name: e.target.value })}
//                   className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                   disabled={isSubmitting}
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-1">Description</label>
//                 <input
//                   type="text"
//                   value={newPrompt.description}
//                   onChange={(e) => setNewPrompt({ ...newPrompt, description: e.target.value })}
//                   className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                   disabled={isSubmitting}
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-1">Prompt</label>
//                 <input
//                   type="text"
//                   value={newPrompt.prompt}
//                   onChange={(e) => setNewPrompt({ ...newPrompt, prompt: e.target.value })}
//                   className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                   disabled={isSubmitting}
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-1">LinkedIn</label>
//                 <input
//                   type="url"
//                   value={newPrompt.linkedin}
//                   onChange={(e) => setNewPrompt({ ...newPrompt, linkedin: e.target.value })}
//                   className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                   placeholder="https://linkedin.com/in/username"
//                   disabled={isSubmitting}
//                 />
//               </div>
//               <div className="flex justify-end gap-3 mt-6">
//                 <button
//                   type="button"
//                   onClick={() => setShowAddModal(false)}
//                   className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition"
//                   disabled={isSubmitting}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium teams-transition flex items-center gap-2"
//                   disabled={isSubmitting}
//                 >
//                   {isSubmitting ? (
//                     <>
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                       Creating...
//                     </>
//                   ) : (
//                     'Create Prompt'
//                   )}
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>
//       </div>
//       )}

//       <div className="px-4 mb-3">
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//           <input
//             type="text"
//             placeholder="Search contacts..."
//             value={searchValue}
//             onChange={(e) => setSearchValue(e.target.value)}
//             className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//           />
//         </div>
//       </div>

//       <div className="flex-1 overflow-y-auto">
//         {filteredPrompts.map((prompt) => (
//           <div
//             key={prompt.id}
//             onClick={() => handleGroupClick(prompt.id)}
//             className={cn(
//               "group px-4 py-3 cursor-pointer teams-transition",
//               selectedSecondaryItem === prompt.id
//                 ? "bg-teams-hover"
//                 : "hover:bg-teams-hover"
//             )}
//           >
//             <div className="flex items-start gap-3">
//               <div className="flex-1 min-w-0">
//                 <div className="flex justify-between items-center">
//                   <h3 className={cn("text-sm font-medium truncate")}>
//                     {prompt.name}
//                   </h3>
//                   <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setSelectedPromptForAction(prompt);
//                         setShowEditModal(true);
//                       }}
//                       className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
//                     >
//                       <Pencil className="w-4 h-4 text-foreground" />
//                     </button>
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setSelectedPromptForAction(prompt);
//                         setShowDeleteConfirm(true);
//                       }}
//                       className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
//                     >
//                       <Trash2 className="w-4 h-4 text-foreground" />
//                     </button>
//                   </div>
//                 </div>
//                 <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
//                   {prompt.description || prompt.prompt}
//                 </p>
//               </div>
//             </div>
//           </div>
//         ))}
//         {filteredPrompts.length === 0 && (
//           <div className="px-4 py-3 text-sm text-muted-foreground">
//             No prompts found
//           </div>
//         )}
//       </div>

//       {/* Edit Modal */}
//       {showEditModal && selectedPromptForAction && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Edit Prompt</h3>
//               <button 
//                 onClick={() => {
//                   setShowEditModal(false);
//                   setSelectedPromptForAction(null);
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
//               if (!selectedPromptForAction) return;
              
//               setError(null);
//               setIsSubmitting(true);
              
//               try {
//                 const response = await fetch(`${API_BASE_URL}/${EditPrompt}/${selectedPromptForAction.id}`, {
//                   method: 'PUT',
//                   headers: {
//                     'authToken': localStorage.getItem('authToken') || '',
//                     'Content-Type': 'application/json',
//                   },
//                   body: JSON.stringify({
//                     name: selectedPromptForAction.name,
//                     description: selectedPromptForAction.description,
//                     prompt: selectedPromptForAction.prompt,
//                     linkedin: selectedPromptForAction.linkedin,
//                   })
//                 });

//                 if (!response.ok) {
//                   throw new Error('Failed to update prompt');
//                 }
                
//                 setShowEditModal(false);
//                 setSelectedPromptForAction(null);
//                 if (refreshPrompts) await refreshPrompts();
//               } catch (err) {
//                 setError(err instanceof Error ? err.message : 'An error occurred');
//               } finally {
//                 setIsSubmitting(false);
//               }
//             }}>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Name</label>
//                   <input
//                     type="text"
//                     value={selectedPromptForAction.name}
//                     onChange={(e) => setSelectedPromptForAction({
//                       ...selectedPromptForAction,
//                       name: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Description</label>
//                   <input
//                     type="text"
//                     value={selectedPromptForAction.description}
//                     onChange={(e) => setSelectedPromptForAction({
//                       ...selectedPromptForAction,
//                       description: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Prompt</label>
//                   <input
//                     type="text"
//                     value={selectedPromptForAction.prompt}
//                     onChange={(e) => setSelectedPromptForAction({
//                       ...selectedPromptForAction,
//                       prompt: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">LinkedIn</label>
//                   <input
//                     type="url"
//                     value={selectedPromptForAction.linkedin}
//                     onChange={(e) => setSelectedPromptForAction({
//                       ...selectedPromptForAction,
//                       linkedin: e.target.value
//                     })}
//                     className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
//                     disabled={isSubmitting}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">LinkedIn</label>
//                   <input
//                     type="url"
//                     value={selectedPromptForAction.linkedin}
//                     onChange={(e) => setSelectedPromptForAction({
//                       ...selectedPromptForAction,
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
//                     setSelectedPromptForAction(null);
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
//       {showDeleteConfirm && selectedPromptForAction && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Delete Prompt</h3>
//               <button 
//                 onClick={() => {
//                   setShowDeleteConfirm(false);
//                   setSelectedPromptForAction(null);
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
//               Are you sure you want to delete <strong>{selectedPromptForAction.name}</strong>? This action cannot be undone.
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => {
//                   setShowDeleteConfirm(false);
//                   setSelectedPromptForAction(null);
//                 }}
//                 className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={async () => {
//                   if (!selectedPromptForAction) return;
                  
//                   setError(null);
//                   setIsSubmitting(true);
                  
//                   try {
//                     const response = await fetch(`${API_BASE_URL}/${DeletePrompt}/${selectedPromptForAction.id}`, {
//                       method: 'DELETE',
//                       headers: {
//                         'authToken': localStorage.getItem('authToken') || '',
//                       }
//                     });

//                     if (!response.ok) {
//                       throw new Error('Failed to delete prompt');
//                     }

//                     setShowDeleteConfirm(false);
//                     setSelectedPromptForAction(null);
//                     handleGroupClick(''); // Clear selected contact
//                     setSelectedSecondaryItem(null); // Clear selected secondary item
//                     if (refreshPrompts) await refreshPrompts();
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
//     </div>
//   );
// }
