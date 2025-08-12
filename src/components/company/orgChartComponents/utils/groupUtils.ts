export interface GroupFilter {
    name: string;
    specificTitles: string[];
    genericKeywords: string[];
  }
  
  // Generates generic keywords for a group based on its name and specific titles
  function generateGenericKeywords(groupName: string, specificTitles: string[], extra: string[] = []): string[] {
    const stopWords = new Set([
      'chief','officer','executive','vice','president','senior','junior','head','director',
      'of','and','the','global','group','corporate','services','service','leader','managing',
      'evp','svp','vp','co','cto','cio','cmo','cfo','cco','cdo','cao','clo','chro','cro','md','ed'
    ]);

    const SYNONYMS: Record<string, string[]> = {
      'engineering': ['engineer','software','development','dev','platform','infrastructure','qa','quality','sre'],
      'business development': ['partnerships','alliances','channel','partner','growth','bd'],
      'executive / corporate': ['executive','leadership','corporate','strategy','board'],
      'customer success / service': ['customer success','support','client services','account management','cs','support'],
      'technology / it': ['it','information technology','systems','infrastructure','security','network','ops','it operations'],
      'consulting': ['consultant','advisory','strategy','business consultant','analyst','advisor'],
      'operations': ['operations','ops','process','supply chain','delivery'],
      'sales': ['sales','account executive','ae','account manager','business development','revenue'],
      'finance': ['finance','accounting','audit','tax','controller','analyst','treasury','fp&a','financial planning'],
      'human resources': ['hr','people','talent','recruiting','people ops','people operations'],
      'product': ['product','product management','pm','product manager','roadmap'],
      'education': ['academic','learning','training','l&d','learning and development','education'],
      'data science': ['data','analytics','analysis','machine learning','ml','ai','bi','business intelligence'],
      'accounting': ['accounting','accounts payable','ap','accounts receivable','ar','controller','bookkeeping'],
      'marketing': ['marketing','growth','brand','demand generation','demand gen','performance','seo','content','communications'],
      'legal / compliance': ['legal','compliance','counsel','attorney','privacy','risk','governance'],
      'administrative': ['admin','administration','office management','facilities','executive assistant','ea'],
      'arts and design': ['design','creative','ux','ui','visual','brand'],
      'media and communication': ['communications','public relations','pr','media','content','corp comms'],
      'entrepreneurship': ['founder','cofounder','partner','principal','entrepreneur','owner']
    };

    const baseName = groupName.toLowerCase();
    const wordsFromName = baseName
      .replace(/[^a-zA-Z\s/]/g, ' ')
      .split(/[\s/]+/)
      .map(w => w.trim())
      .filter(w => w.length > 1 && !stopWords.has(w));

    const acronyms: string[] = [];
    const wordsFromTitles: string[] = [];

    specificTitles.forEach(t => {
      const ac = [...t.matchAll(/\(([A-Z]{2,})\)/g)].map(m => m[1].toLowerCase());
      acronyms.push(...ac);

      const norm = t.toLowerCase().replace(/[^a-z\s&/]/g, ' ');
      const parts = norm.split(/[\s/]+/).filter(Boolean);
      parts.forEach(p => {
        if (p.length > 1 && !stopWords.has(p)) {
          wordsFromTitles.push(p);
        }
      });
    });

    const set = new Set<string>();
    const addAll = (arr?: string[]) => arr?.forEach(k => set.add(k.toLowerCase().trim()));
    addAll(wordsFromName);
    addAll(wordsFromTitles);
    addAll(acronyms);
    addAll(extra);
    addAll(SYNONYMS[baseName] || []);

    ['manager','management','leader','lead','head','director'].forEach(g => set.delete(g));

    return Array.from(set).filter(Boolean);
  }
  
  export const GROUP_FILTERS: GroupFilter[] = [
    {
      name: 'Engineering',
      specificTitles: [
        'Chief Technology Officer (CTO)', 'EVP / SVP of Engineering', 'VP of Engineering', 'Head of Engineering', 'Director of Engineering'
      ],
      genericKeywords: generateGenericKeywords('Engineering', [
        'Chief Technology Officer (CTO)', 'EVP / SVP of Engineering', 'VP of Engineering', 'Head of Engineering', 'Director of Engineering'
      ])
    },
    {
      name: 'Business Development',
      specificTitles: [
        'Chief Business Development Officer (CBDO)','EVP / SVP of Business Development','VP of Business Development','Head of Strategic Partnerships','Director of Business Development'
      ],
      genericKeywords: generateGenericKeywords('Business Development', [
        'Chief Business Development Officer (CBDO)','EVP / SVP of Business Development','VP of Business Development','Head of Strategic Partnerships','Director of Business Development'
      ])
    },
    {
      name: 'Executive / Corporate',
      specificTitles: [
        'Chief Executive Officer (CEO)', 'President', 'Managing Director (MD)', 'Executive Director (ED)'
      ],
      genericKeywords: generateGenericKeywords('Executive / Corporate', [
        'Chief Executive Officer (CEO)', 'President', 'Managing Director (MD)', 'Executive Director (ED)'
      ])
    },
    {
      name: 'Customer Success / Service',
      specificTitles: [
        'Chief Customer Officer (CCO)', 'EVP / SVP of Customer Success', 'VP of Customer Success', 'Director of Client Services'
      ],
      genericKeywords: generateGenericKeywords('Customer Success / Service', [
        'Chief Customer Officer (CCO)', 'EVP / SVP of Customer Success', 'VP of Customer Success', 'Director of Client Services'
      ])
    },
    {
      name: 'Technology / IT',
      specificTitles: [
        'Chief Information Officer (CIO)','Chief Information Officer (CIO)', 'EVP / SVP of Technology', 'VP of Engineering / VP of IT', 'IT Director'
      ],
      genericKeywords: generateGenericKeywords('Technology / IT', [
        'Chief Information Officer (CIO)','Chief Information Officer (CIO)', 'EVP / SVP of Technology', 'VP of Engineering / VP of IT', 'IT Director'
      ])
    },
    {
      name: 'Consulting',
      specificTitles: [
        'Managing Partner', 'Senior Partner', 'Partner / Principal Consultant', 'VP of Consulting Services', 'Director of Advisory Services'
      ],
      genericKeywords: generateGenericKeywords('Consulting', [
        'Managing Partner', 'Senior Partner', 'Partner / Principal Consultant', 'VP of Consulting Services', 'Director of Advisory Services'
      ], ['Consultant', 'Advisory', 'Strategy', 'Business Consultant', 'Analyst', 'Advisor'])
    },
    {
      name: 'Operations',
      specificTitles: [
        'Chief Operating Officer (COO)', 'EVP / SVP of Operations', 'VP of Operations', 'Director of Operations'
      ],
      genericKeywords: generateGenericKeywords('Operations', [
        'Chief Operating Officer (COO)', 'EVP / SVP of Operations', 'VP of Operations', 'Director of Operations'
      ])
    },
    {
      name: 'Sales',
      specificTitles: [
        'Chief Revenue Officer (CRO)', 'EVP / SVP of Sales', 'VP of Sales', 'Head of Sales'
      ],
      genericKeywords: generateGenericKeywords('Sales', [
        'Chief Revenue Officer (CRO)', 'EVP / SVP of Sales', 'VP of Sales', 'Head of Sales'
      ])
    },
    {
      name: 'Finance',
      specificTitles: [
        'Chief Financial Officer (CFO)', 'Executive Vice President (EVP) Finance', 'Senior Vice President (SVP) Finance', 'VP of Finance', 'Group Finance Director'
      ],
      genericKeywords: generateGenericKeywords('Finance', [
        'Chief Financial Officer (CFO)', 'Executive Vice President (EVP) Finance', 'Senior Vice President (SVP) Finance', 'VP of Finance', 'Group Finance Director'
      ], ['Finance', 'Accounting', 'Audit', 'Tax', 'CFO', 'Controller', 'Analyst', 'Investment', 'Credit'])
    },
    {
      name: 'Human Resources',
      specificTitles: [
        'Chief Human Resources Officer (CHRO)', 'EVP / SVP of Human Resources', 'VP of Talent / VP of People', 'Director of Human Resources'
      ],
      genericKeywords: generateGenericKeywords('Human Resources', [
        'Chief Human Resources Officer (CHRO)', 'EVP / SVP of Human Resources', 'VP of Talent / VP of People', 'Director of Human Resources'
      ])
    },
    {
      name: 'Product',
      specificTitles: [
        'Chief Product Officer (CPO)', 'EVP / SVP of Product', 'VP of Product Management', 'Director of Product'
      ],
      genericKeywords: generateGenericKeywords('Product', [
        'Chief Product Officer (CPO)', 'EVP / SVP of Product', 'VP of Product Management', 'Director of Product'
      ])
    },
    {
      name: 'Education',
      specificTitles: [
        'Chief Academic Officer (CAO)', 'Dean / Provost', 'VP of Academic Affairs', 'Head of Learning & Development', 'Director of Education Programs'
      ],
      genericKeywords: generateGenericKeywords('Education', [
        'Chief Academic Officer (CAO)', 'Dean / Provost', 'VP of Academic Affairs', 'Head of Learning & Development', 'Director of Education Programs'
      ])
    },
    {
      name: 'Data Science',
      specificTitles: [
        'Chief Data Officer (CDO)', 'EVP / SVP of Data Science', 'VP of Data Science & Analytics','Head of AI / Machine Learning', 'Director of Data Strategy'
      ],
      genericKeywords: generateGenericKeywords('Data Science', [
        'Chief Data Officer (CDO)', 'EVP / SVP of Data Science', 'VP of Data Science & Analytics','Head of AI / Machine Learning', 'Director of Data Strategy'
      ])
    },
    {
      name: 'Accounting',
      specificTitles: [
        'Chief Accounting Officer (CAO)', 'EVP / SVP of Accounting', 'VP of Finance & Accounting', 'Director of Accounting', 'Corporate Controller'
      ],
      genericKeywords: generateGenericKeywords('Accounting', [
        'Chief Accounting Officer (CAO)', 'EVP / SVP of Accounting', 'VP of Finance & Accounting', 'Director of Accounting', 'Corporate Controller'
      ])
    },
    {
      name: 'Marketing',
      specificTitles: [
        'Chief Marketing Officer (CMO)', 'EVP / SVP of Marketing', 'VP of Marketing', 'Global Marketing Director'
      ],
      genericKeywords: generateGenericKeywords('Marketing', [
        'Chief Marketing Officer (CMO)', 'EVP / SVP of Marketing', 'VP of Marketing', 'Global Marketing Director'
      ])
    },
    {
      name: 'Legal / Compliance',
      specificTitles: [
        'Chief Legal Officer (CLO) / General Counsel', 'EVP / SVP of Legal', 'VP of Compliance', 'Head of Legal'
      ],
      genericKeywords: generateGenericKeywords('Legal / Compliance', [
        'Chief Legal Officer (CLO) / General Counsel', 'EVP / SVP of Legal', 'VP of Compliance', 'Head of Legal'
      ])
    },
    {
      name: 'Administrative',
      specificTitles: [
        'Chief Administrative Officer (CAO)', 'EVP / SVP of Administration', 'VP of Administration', 'Director of Administrative Services', 'Head of Office Management'
      ],
      genericKeywords: generateGenericKeywords('Administrative', [
        'Chief Administrative Officer (CAO)', 'EVP / SVP of Administration', 'VP of Administration', 'Director of Administrative Services', 'Head of Office Management'
      ])
    },
    {
      name: 'Arts and Design',
      specificTitles: [
        'Chief Creative Officer (CCO)', 'EVP / SVP of Creative Services', 'VP of Design & Innovation', 'Head of Visual Design / Head of UX/UI', 'Creative Director'
      ],
      genericKeywords: generateGenericKeywords('Arts and Design', [
        'Chief Creative Officer (CCO)', 'EVP / SVP of Creative Services', 'VP of Design & Innovation', 'Head of Visual Design / Head of UX/UI', 'Creative Director'
      ])
    },
    {
      name: 'Media and Communication',
      specificTitles: [
        'Chief Communications Officer (CCO)', 'EVP / SVP of Communications & Media', 'VP of Public Relations / VP of Corporate Communications', 'Head of Content Strategy', 'Director of Media Relations'
      ],
      genericKeywords: generateGenericKeywords('Media and Communication', [
        'Chief Communications Officer (CCO)', 'EVP / SVP of Communications & Media', 'VP of Public Relations / VP of Corporate Communications', 'Head of Content Strategy', 'Director of Media Relations'
      ])
    },
    {
      name: 'Entrepreneurship',
      specificTitles: [
        'Founder / Co-Founder', 'Managing Director (MD)', 'Partner / General Partner', 'CEO of Subsidiary / Venture', 'Entrepreneur-in-Residence (EIR)'
      ],
      genericKeywords: generateGenericKeywords('Entrepreneurship', [
        'Founder / Co-Founder', 'Managing Director (MD)', 'Partner / General Partner', 'CEO of Subsidiary / Venture', 'Entrepreneur-in-Residence (EIR)'
      ])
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