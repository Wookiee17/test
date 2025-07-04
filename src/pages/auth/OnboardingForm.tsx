import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trackEvent, identifyUser, trackOnboardingPage } from "@/utils/analytics";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { Separator } from "@/components/ui/separator";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Define the interface for role data
interface Role {
  id: string;
  title: string;
  aka: string;
}

// Define the interface for department data
interface Department {
  id: string;
  name: string;
  isActive: boolean;
}

const onboardingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Please enter a valid email address").min(1, "Email is required"),
  linkedinProfile: z.string().min(1, "LinkedIn profile is required"),
  xProfile: z.string().optional(),
  industry: z.string().min(1, "Please select an industry"),
  departments: z.array(z.string()).min(1, "Please select at least one department"),
  keyAccounts: z.string()
    .min(1, "Key accounts are required")
    .refine(
      (value) => {
        const accounts = value.split(',').filter(account => account.trim() !== '');
        return accounts.length <= 20;
      },
      { message: "You can only add up to 20 key accounts" }
    ),
  targetRoles: z.array(z.string()).min(1, "Please select at least one role"),
});

type OnboardingFormData = z.infer<typeof onboardingSchema>;

export function OnboardingForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  
  // Use useMemo to prevent userData from changing on every render
  const userData = useMemo(() => location.state?.userData || {}, [location.state?.userData]);
  
  // Track onboarding page view
  useEffect(() => {
    trackOnboardingPage(Object.keys(userData).length > 0);
  }, [userData]);
  
  // Fetch available roles from API
  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoadingRoles(true);
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;
        
        const response = await fetch('https://saleslife-company-data-811039469089.europe-north1.run.app/api/v1/F31FA7D5?x-client=saleslife', {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'authToken': token
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch roles');
        }
        
        const data = await response.json();
        if (data.success && data.data?.roles) {
          setRoles(data.data.roles);
        }
      } catch (error) {
        console.error('Error fetching roles:', error);
        toast({
          variant: "destructive",
          title: "Failed to load roles",
          description: "Please refresh the page or try again later.",
        });
      } finally {
        setIsLoadingRoles(false);
      }
    };
    
    fetchRoles();
  }, []);

  // Fetch available departments from API
  useEffect(() => {
    const fetchDepartments = async () => {
      setIsLoadingDepartments(true);
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;
        
        const response = await fetch('https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/C6BBCE4B', {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'authToken': token
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch departments');
        }
        
        const data = await response.json();
        if (Array.isArray(data)) {
          setDepartments(data.filter(dept => dept.isActive));
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
        toast({
          variant: "destructive",
          title: "Failed to load departments",
          description: "Please refresh the page or try again later.",
        });
      } finally {
        setIsLoadingDepartments(false);
      }
    };
    
    fetchDepartments();
  }, []);

  const form = useForm<OnboardingFormData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: userData.firstName ? userData.firstName : "",
      email: userData.email || "",
      linkedinProfile: "",
      xProfile: "",
      industry: "",
      departments: [],
      keyAccounts: "",
      targetRoles: [],
    },
  });

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      navigate("/auth/login");
      return;
    }
    
    // Check if email is empty and navigate back to login if it is
    if (!userData.email) {
      localStorage.removeItem("authToken");
      trackEvent('navigation', {
        destination: 'login',
        source: 'onboarding',
        reason: 'missing_email',
        timestamp: new Date().toISOString()
      });
      navigate("/auth/login");
    }
  }, [navigate, userData]);

  const onSubmit = async (data: OnboardingFormData) => {
    setIsLoading(true);
    // Track onboarding form submission attempt
    trackEvent("onboarding_form_submit_attempt", {
      industry: data.industry,
      has_linkedin: !!data.linkedinProfile,
      has_x_profile: !!data.xProfile,
      num_key_accounts: data.keyAccounts.split(',').filter(account => account.trim() !== '').length,
      num_target_roles: data.targetRoles.length,
      num_departments: data.departments.length,
      timestamp: new Date().toISOString()
    });
    
    try {
      const token = localStorage.getItem("authToken");
      
      // Get role titles from selected IDs
      const selectedRoleTitles = data.targetRoles.map(roleId => {
        const role = roles.find(r => r.id === roleId);
        return role ? role.title : '';
      }).filter(Boolean).join(', ');
      
      // Get department names from selected IDs
      const selectedDepartmentNames = data.departments.map(departmentId => {
        const department = departments.find(d => d.id === departmentId);
        return department ? department.name : '';
      }).filter(Boolean).join(', ');
      
      // Submit onboarding data to API
      const response = await fetch(`${API_BASE_URL}/C4B4C94F`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authToken": token,
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          Name: data.name,
          WorkEmail: data.email,
          LinkedInProfile: data.linkedinProfile,
          XProfile: data.xProfile || "",
          Industry: data.industry,
          Departments: selectedDepartmentNames,
          KeyAccounts: data.keyAccounts,
          RolesToTalkTo: selectedRoleTitles
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to complete onboarding");
      } else
      {
        localStorage.setItem("onboardingCompleted", "true");        
        // Track successful onboarding completion
        trackEvent("onboarding_completed", {
          industry: data.industry,
          has_linkedin: !!data.linkedinProfile,
          has_x_profile: !!data.xProfile,
          num_key_accounts: data.keyAccounts.split(',').filter(account => account.trim() !== '').length,
          num_target_roles: data.targetRoles.length,
          num_departments: data.departments.length,
          timestamp: new Date().toISOString()
        });
      }

      // Extract domains from keyAccounts
      const domains = data.keyAccounts
        .split(',')
        .map(domain => domain.trim())
        .filter(domain => domain !== "");

      // Submit domains to the GoLang API (fire and forget)
      const userId = localStorage.getItem("userId") || "";
      fetch(`${GoLang_API_BASE_URL}/20340A70?user_id=${userId}&source=web`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authToken": token,
          "accept": "application/json"
        },
        body: JSON.stringify({
          domains: domains
        }),
      }).catch(error => {
        // Just log any errors, but don't wait or block the flow
        console.error("Error submitting domains:", error);
      });
      
      // Track domain enrichment request
      trackEvent("domain_enrichment_requested", {
        num_domains: domains.length,
        timestamp: new Date().toISOString()
      });

      toast({
        title: "Onboarding completed",
        description: "Your account has been set up successfully.",
      });
      
      // Identify user in PostHog
      identifyUser(userId, {
        name: data.name,
        email: data.email,
        industry: data.industry,
        departments: selectedDepartmentNames,
        linkedin_profile: data.linkedinProfile,
        x_profile: data.xProfile || undefined,
        key_accounts_count: domains.length,
        target_roles: selectedRoleTitles,
        target_roles_count: data.targetRoles.length,
        onboarded_at: new Date().toISOString()
      });

      // Navigate to dashboard after successful onboarding
      trackEvent('navigation', {
        destination: 'welcome',
        source: 'onboarding',
        timestamp: new Date().toISOString()
      });
      navigate("/auth/welcome");
      
    } catch (error) {
      console.error("Onboarding error:", error);
      
      // Track onboarding failure
      trackEvent("onboarding_failed", {
        error_message: error instanceof Error ? error.message : "Unknown error",
        industry: data.industry,
        num_target_roles: data.targetRoles.length,
        timestamp: new Date().toISOString()
      });
      
      toast({
        variant: "destructive",
        title: "Onboarding failed",
        description: error instanceof Error ? error.message : "Failed to complete onboarding",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl bg-card rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 sm:p-8 md:p-10">
            <div className="mb-8 text-center">
              <h1 className="text-2xl font-semibold tracking-tight mb-2">
                Complete Your Profile
              </h1>
              <p className="text-muted-foreground">
                We need a few more details to personalize your experience
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {/* Left Section */}
                  <div>
                    <div className="mb-6">
                      <h2 className="text-xl font-medium mb-2">
                        Welcome {userData.firstName || ""}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Please confirm your information and complete your profile setup.
                      </p>
                    </div>

                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Name *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                className="h-10 focus-visible:ring-primary/50"
                                placeholder="Enter your full name"
                                required
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Work Email *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                disabled 
                                className="h-10 bg-muted/50 cursor-not-allowed"
                                required
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="linkedinProfile"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">LinkedIn Profile *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="https://linkedin.com/in/yourprofile" 
                                className="h-10 focus-visible:ring-primary/50"
                                required
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="xProfile"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">X.com Profile</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="https://x.com/yourhandle" 
                                className="h-10 focus-visible:ring-primary/50"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Separator for mobile view */}
                  <div className="block md:hidden">
                    <Separator className="my-4" />
                  </div>

                  {/* Right Section */}
                  <div>
                    <div className="mb-6">
                      <h2 className="text-xl font-medium mb-2">Additional Information</h2>
                      <p className="text-sm text-muted-foreground">
                        Help us personalize your experience. This information helps us tailor saleslife to your specific needs.
                      </p>
                    </div>

                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="industry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">Industry *</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-10 focus-visible:ring-primary/50">
                                  <SelectValue placeholder="Select an industry" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="tech">Tech</SelectItem>
                                <SelectItem value="healthcare">Health Care</SelectItem>
                                <SelectItem value="education">Education</SelectItem>
                                <SelectItem value="finance">Finance</SelectItem>
                                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                                <SelectItem value="retail">Retail</SelectItem>
                                <SelectItem value="energy">Energy</SelectItem>
                                <SelectItem value="government">Government</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="departments"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-sm font-medium">
                              Departments *
                            </FormLabel>
                            <FormControl>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <div className="flex min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                                    <div className="flex flex-wrap gap-1 flex-1">
                                      {field.value.length > 0 ? (
                                        field.value.map((departmentId) => {
                                          const department = departments.find((d) => d.id === departmentId);
                                          return department ? (
                                            <Badge key={department.id} variant="secondary" className="flex items-center gap-1 px-2 py-0.5">
                                              {department.name}
                                              <button
                                                type="button"
                                                className="ml-1 rounded-full outline-none focus:ring-2 focus:ring-primary/50"
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  field.onChange(field.value.filter((id) => id !== department.id));
                                                }}
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </Badge>
                                          ) : null;
                                        })
                                      ) : (
                                        <span className="text-muted-foreground">Select departments...</span>
                                      )}
                                    </div>
                                    <div className="flex self-center">
                                      <ChevronsUpDown className="h-4 w-4 opacity-50" />
                                    </div>
                                  </div>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0" align="start">
                                  <Command className="w-full">
                                    <CommandInput placeholder="Search departments..." className="h-9" />
                                    <CommandList>
                                      <CommandEmpty>No departments found.</CommandEmpty>
                                      <CommandGroup>
                                        {isLoadingDepartments ? (
                                          <div className="flex items-center justify-center p-4">
                                            <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                          </div>
                                        ) : (
                                          departments.map((department) => (
                                            <CommandItem
                                              key={department.id}
                                              value={department.name}
                                              onSelect={() => {
                                                const isSelected = field.value.includes(department.id);
                                                const newValue = isSelected
                                                  ? field.value.filter((id) => id !== department.id)
                                                  : [...field.value, department.id];
                                                field.onChange(newValue);
                                              }}
                                            >
                                              <div className="flex items-center gap-2 w-full">
                                                <Check
                                                  className={cn(
                                                    "h-4 w-4",
                                                    field.value.includes(department.id) ? "opacity-100" : "opacity-0"
                                                  )}
                                                />
                                                <span>{department.name}</span>
                                              </div>
                                            </CommandItem>
                                          ))
                                        )}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </FormControl>
                            <FormDescription className="text-xs">
                              Select the departments you belong to or work with
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="keyAccounts"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              20 Key accounts you need research on *
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                className="min-h-[80px] resize-none focus-visible:ring-primary/50" 
                                placeholder="Add company domains you're interested in"
                                required
                              />
                            </FormControl>
                            <FormDescription className="text-xs">
                              Add comma separated domains e.g. google.com, microsoft.com
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="targetRoles"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-sm font-medium">
                              Roles you would like to talk to *
                            </FormLabel>
                            <FormControl>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <div className="flex min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                                    <div className="flex flex-wrap gap-1 flex-1">
                                      {field.value.length > 0 ? (
                                        field.value.map((roleId) => {
                                          const role = roles.find((r) => r.id === roleId);
                                          return role ? (
                                            <Badge key={role.id} variant="secondary" className="flex items-center gap-1 px-2 py-0.5">
                                              {role.title}
                                              <button
                                                type="button"
                                                className="ml-1 rounded-full outline-none focus:ring-2 focus:ring-primary/50"
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  field.onChange(field.value.filter((id) => id !== role.id));
                                                }}
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </Badge>
                                          ) : null;
                                        })
                                      ) : (
                                        <span className="text-muted-foreground">Select roles...</span>
                                      )}
                                    </div>
                                    <div className="flex self-center">
                                      <ChevronsUpDown className="h-4 w-4 opacity-50" />
                                    </div>
                                  </div>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0" align="start">
                                  <Command className="w-full">
                                    <CommandInput placeholder="Search roles..." className="h-9" />
                                    <CommandList>
                                      <CommandEmpty>No roles found.</CommandEmpty>
                                      <CommandGroup>
                                        {isLoadingRoles ? (
                                          <div className="flex items-center justify-center p-4">
                                            <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                          </div>
                                        ) : (
                                          roles.map((role) => (
                                            <CommandItem
                                              key={role.id}
                                              value={role.title}
                                              onSelect={() => {
                                                const isSelected = field.value.includes(role.id);
                                                const newValue = isSelected
                                                  ? field.value.filter((id) => id !== role.id)
                                                  : [...field.value, role.id];
                                                field.onChange(newValue);
                                              }}
                                            >
                                              <div className="flex items-center gap-2 w-full">
                                                <Check
                                                  className={cn(
                                                    "h-4 w-4",
                                                    field.value.includes(role.id) ? "opacity-100" : "opacity-0"
                                                  )}
                                                />
                                                <div className="flex flex-col">
                                                  <span>{role.title}</span>
                                                  {role.aka && role.aka !== role.title && (
                                                    <span className="text-xs text-muted-foreground">Also known as: {role.aka}</span>
                                                  )}
                                                </div>
                                              </div>
                                            </CommandItem>
                                          ))
                                        )}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </FormControl>
                            <FormDescription className="text-xs">
                              Select the roles you want to target in your sales outreach
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed h-10"
                    disabled={isLoading}
                  >
                    {isLoading && (
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    {isLoading ? "Processing..." : "Continue"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
