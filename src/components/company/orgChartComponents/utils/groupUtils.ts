export interface GroupFilter {
    name: string;
    specificTitles: string[];
    genericKeywords: string[];
  }
  
  export const GROUP_FILTERS: GroupFilter[] = [
    {
      name: 'Engineering',
      specificTitles: [
        'Software Engineer', 'Civil Engineer', 'Mechanical Engineer', 'Electrical Engineer', 
        'DevOps Engineer', 'Quality Engineer', 'Design Engineer', 'Systems Engineer', 
        'Network Engineer', 'Test Engineer'
      ],
      genericKeywords: [
        'Engineer', 'Developer', 'Technician', 'Architect', 'Specialist', 
        'Engineer Lead', 'Technical Lead'
      ]
    },
    {
      name: 'Business Development',
      specificTitles: [
        'Business Development Manager', 'BD Executive', 'Partnership Manager', 
        'Sales Strategist', 'Account Growth Manager', 'Market Development Manager', 
        'Client Relationship Manager'
      ],
      genericKeywords: [
        'Business Development', 'BD', 'Partner', 'Relationship', 'Growth', 
        'Acquisition', 'Sales Strategy'
      ]
    },
    {
      name: 'Support',
      specificTitles: [
        'Customer Support Specialist', 'Technical Support Engineer', 'Help Desk Analyst', 
        'Service Desk Technician', 'Client Support Analyst', 'Support Coordinator', 'IT Support'
      ],
      genericKeywords: [
        'Support', 'Help Desk', 'Customer Service', 'Technical Support', 
        'Client Support', 'Service Desk'
      ]
    },
    {
      name: 'Information Technology',
      specificTitles: [
        'IT Manager', 'Systems Administrator', 'Network Administrator', 'IT Consultant', 
        'Cloud Engineer', 'Security Analyst', 'Database Administrator', 'CIO', 
        'IT Analyst', 'Infrastructure Engineer'
      ],
      genericKeywords: [
        'IT', 'Information Technology', 'Systems', 'Network', 'Security', 'Cloud', 'Database'
      ]
    },
    {
      name: 'Consulting',
      specificTitles: [
        'Management Consultant', 'Strategy Consultant', 'Business Consultant', 'IT Consultant', 
        'Financial Consultant', 'Technology Consultant', 'HR Consultant'
      ],
      genericKeywords: [
        'Consultant', 'Advisory', 'Strategy', 'Business Consultant', 'Analyst', 'Advisor'
      ]
    },
    {
      name: 'Operations',
      specificTitles: [
        'Operations Manager', 'Supply Chain Manager', 'Logistics Coordinator', 
        'Production Manager', 'Operations Analyst', 'Facility Manager', 'Plant Manager'
      ],
      genericKeywords: [
        'Operations', 'Supply Chain', 'Logistics', 'Production', 'Facility', 
        'Plant', 'Process', 'Coordination'
      ]
    },
    {
      name: 'Sales',
      specificTitles: [
        'Sales Executive', 'Account Manager', 'Regional Sales Manager', 'Territory Sales Manager', 
        'Inside Sales Rep', 'Sales Director', 'Sales Consultant'
      ],
      genericKeywords: [
        'Sales', 'Account', 'Territory', 'Business Development', 'Client', 
        'Revenue', 'Sales Manager'
      ]
    },
    {
      name: 'Finance',
      specificTitles: [
        'Financial Analyst', 'Accountant', 'Controller', 'CFO', 'Audit Manager', 
        'Investment Analyst', 'Finance Manager', 'Tax Specialist', 'Credit Analyst'
      ],
      genericKeywords: [
        'Finance', 'Accounting', 'Audit', 'Tax', 'CFO', 'Controller', 
        'Analyst', 'Investment', 'Credit'
      ]
    },
    {
      name: 'Human Resources',
      specificTitles: [
        'HR Manager', 'Recruiter', 'Talent Acquisition Specialist', 'HR Coordinator', 
        'Compensation Analyst', 'Training Manager', 'HR Business Partner'
      ],
      genericKeywords: [
        'Human Resources', 'HR', 'Recruitment', 'Talent', 'Compensation', 
        'Training', 'Employee Relations'
      ]
    },
    {
      name: 'Product Management',
      specificTitles: [
        'Product Manager', 'Product Owner', 'Technical Product Manager', 'Product Lead', 
        'Product Analyst', 'Chief Product Officer'
      ],
      genericKeywords: [
        'Product Manager', 'Product Owner', 'Product Lead', 'PM', 'Product Strategy', 'Roadmap'
      ]
    },
    {
      name: 'Education',
      specificTitles: [
        'Teacher', 'Professor', 'Lecturer', 'Trainer', 'Curriculum Developer', 
        'Educational Consultant', 'Academic Coordinator'
      ],
      genericKeywords: [
        'Education', 'Teacher', 'Professor', 'Lecturer', 'Trainer', 'Instructor', 'Academic'
      ]
    },
    {
      name: 'Data Science',
      specificTitles: [
        'Data Scientist', 'Data Analyst', 'Machine Learning Engineer', 'Statistician', 
        'Data Engineer', 'Business Intelligence Analyst'
      ],
      genericKeywords: [
        'Data Science', 'Data Analyst', 'Scientist', 'Machine Learning', 'AI', 'BI', 'Statistics'
      ]
    },
    {
      name: 'Accounting',
      specificTitles: [
        'Accountant', 'Auditor', 'Bookkeeper', 'Tax Accountant', 'Payroll Specialist', 
        'Financial Controller', 'Accounts Payable/Receivable'
      ],
      genericKeywords: [
        'Accounting', 'Auditor', 'Bookkeeper', 'Payroll', 'Tax', 'Controller', 'Accounts'
      ]
    },
    {
      name: 'Marketing',
      specificTitles: [
        'Marketing Manager', 'Digital Marketer', 'SEO Specialist', 'Content Strategist', 
        'Brand Manager', 'Social Media Manager', 'Marketing Analyst'
      ],
      genericKeywords: [
        'Marketing', 'SEO', 'Digital', 'Content', 'Brand', 'Campaign', 'Social Media'
      ]
    },
    {
      name: 'Legal',
      specificTitles: [
        'Lawyer', 'Legal Advisor', 'Corporate Counsel', 'Paralegal', 'Legal Consultant', 
        'Compliance Officer'
      ],
      genericKeywords: [
        'Legal', 'Lawyer', 'Counsel', 'Paralegal', 'Compliance', 'Attorney'
      ]
    },
    {
      name: 'Administrative',
      specificTitles: [
        'Administrative Assistant', 'Executive Assistant', 'Office Manager', 'Secretary', 
        'Receptionist', 'Administrative Coordinator'
      ],
      genericKeywords: [
        'Administrative', 'Assistant', 'Secretary', 'Office Manager', 'Coordinator', 'Executive'
      ]
    },
    {
      name: 'Arts and Design',
      specificTitles: [
        'Graphic Designer', 'Art Director', 'Illustrator', 'Animator', 'UX/UI Designer', 
        'Visual Designer', 'Creative Director'
      ],
      genericKeywords: [
        'Designer', 'Artist', 'Illustrator', 'Animator', 'UX', 'UI', 'Creative', 'Art Director'
      ]
    },
    {
      name: 'Media and Communication',
      specificTitles: [
        'Journalist', 'Content Writer', 'Editor', 'Public Relations Specialist', 
        'Broadcasting Producer', 'Communication Manager'
      ],
      genericKeywords: [
        'Media', 'Journalist', 'Editor', 'Writer', 'PR', 'Public Relations', 
        'Broadcasting', 'Communication'
      ]
    },
    {
      name: 'Entrepreneurship',
      specificTitles: [
        'Founder', 'Co-Founder', 'Startup Founder', 'Entrepreneur', 'Business Owner', 
        'CEO', 'Innovation Manager'
      ],
      genericKeywords: [
        'Founder', 'Entrepreneur', 'Owner', 'Startup', 'CEO', 'Innovator', 'Business Owner'
      ]
    }
  ];
  
  export function matchesGroupFilter(title: string, groups: GroupFilter[]): boolean {
    if (groups.length === 0) return true; // If no groups selected, show all
    
    const titleLower = title.toLowerCase();
    
    return groups.some(group => {
      // Check specific titles (exact matches, case-insensitive)
      const matchesSpecific = group.specificTitles.some(specificTitle => 
        titleLower.includes(specificTitle.toLowerCase())
      );
      
      // Check generic keywords (partial matches, case-insensitive)
      const matchesGeneric = group.genericKeywords.some(keyword => 
        titleLower.includes(keyword.toLowerCase())
      );
      
      return matchesSpecific || matchesGeneric;
    });
  }
  
  export function getSelectedGroupsFromStorage(): string[] {
    if (typeof window === 'undefined') return GROUP_FILTERS.map(g => g.name);
    
    try {
      const stored = localStorage.getItem('org-chart-selected-groups');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validate that stored groups still exist
        const validGroups = parsed.filter((groupName: string) => 
          GROUP_FILTERS.some(g => g.name === groupName)
        );
        return validGroups.length > 0 ? validGroups : GROUP_FILTERS.map(g => g.name);
      }
    } catch (error) {
      console.warn('Failed to load selected groups from localStorage:', error);
    }
    
    // Default: all groups selected
    return GROUP_FILTERS.map(g => g.name);
  }
  
  export function saveSelectedGroupsToStorage(selectedGroups: string[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('org-chart-selected-groups', JSON.stringify(selectedGroups));
    } catch (error) {
      console.warn('Failed to save selected groups to localStorage:', error);
    }
  }