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
      'engineering': ['engineer','chief technology officer', 'cto', 'evp of engineering', 'svp of engineering', 'vp of engineering', 'head of engineering', 'evp engineering', 'svp engineering', 'vp engineering', 'director of engineering', 'engineering director'],
      'business development': ['chief bussiness development officer', 'cbdo', 'evp of business development', 'svp of business development', 'vp of business development', 'head of business development', 'evp business development', 'svp business development', 'vp business development', 'director of business development', 'business development director'],
      'executive / corporate': ['chief executive officer', 'ceo','president','managing director','executive director'],
      'customer success / service': ['customer success','chief customer officer','cco','evp of customer success','svp of customer success','vp of customer success','head of customer success','evp customer success','svp customer success','vp customer success','director of customer success','customer success director'],
      'technology / it': ['it','information technology','technology','chief technology officer','cto','evp of it','svp of it','vp of it','head of it','evp it','svp it','vp it','director of it','it director'],
      'consulting': ['consultant','managing partner', 'senior partner', 'partner', 'principal consultant', 'vp of consulting services', 'director of advisory services', 'director of consulting services', 'vp of consulting', 'evp of consulting', 'svp of consulting', 'evp consulting', 'svp consulting', 'vp consulting', 'head of consulting', 'evp consulting', 'svp consulting', 'vp consulting', 'director of consulting', 'consulting director'],
      'operations': ['operations','chief operating officer', 'coo', 'evp of operations', 'svp of operations','svp operations','evp operations', 'vp of operations','vp operations', 'director of operations'],
      'sales': ['sales','chief revenue officer', 'cro', 'evp of sales', 'svp of sales', 'vp of sales', 'head of sales', 'evp sales', 'svp sales', 'vp sales', 'director of sales'],
      'finance': ['chief financial officer', 'cfo','executive vice president','evp','senior vice president','svp','vp of finace', 'vp finance', 'group finance director', 'finance director'],
      'human resources': ['hr','chief human resources officer','chro','evp of human resources','svp of human resources','vp of human resources','head of human resources','evp human resources','svp human resources','vp human resources','director of human resources','hr director'],
      'product': ['product','chief product officer', 'cpo', 'evp of product', 'svp of product', 'vp of product', 'head of product', 'evp product', 'svp product', 'vp product', 'director of product', 'vp of product management'],
      'education': ['education', 'chief academic officer', 'cao', 'dean', 'provost', 'vp of academic affairs', 'head of learning and development', 'head of education', 'vp of education', 'director of education', 'vp of education management', 'director of education programs'],
      'data science': ['data','analytics','analysis','machine learning','ml','ai','bi','business intelligence', 'chief data officer', 'cdo', 'evp of data science', 'svp of data science', 'vp of data science', 'head of data science', 'evp data science', 'svp data science', 'vp data science', 'director of data science', 'vp of data science management', 'director of data science programs'],
      'accounting': ['accounting','chief accounting officer','cao','evp of accounting','svp of accounting','vp of accounting','head of accounting','evp accounting','svp accounting','vp accounting','director of accounting','accounting director'],
      'marketing': ['marketing','chief marketing officer','cmo','evp of marketing','svp of marketing','vp of marketing','head of marketing','evp marketing','svp marketing','vp marketing','director of marketing', 'global marketing director'],
      'legal / compliance': ['legal','compliance','chief legal officer','cfo','evp of legal','svp of legal','vp of legal','head of legal','evp legal','svp legal','vp legal','director of legal','legal director'],
      'administrative': ['admin','administration','chief administrative officer','cao','evp of administrative services','svp of administrative services','vp of administrative services','head of administrative services','evp administrative services','svp administrative services','vp administrative services','director of administrative services','administrative director'],
      'arts and design': ['design','creative','ux','ui','visual','brand','chief creative officer','cco','evp of creative services','svp of creative services','vp of creative services','head of creative services','evp creative services','svp creative services','vp creative services','director of creative services','creative director'],
      'media and communication': ['communications','public relations','pr','media','content','corp comms','chief communications officer','cco','evp of communications','svp of communications','vp of communications','head of communications','evp communications','svp communications','vp communications','director of communications','communications director'],
      'entrepreneurship': ['founder','cofounder','partner','principal','entrepreneur','owner', 'managing director', 'md', 'mdo', 'general partner', 'ceo of subsidiary', 'ceo of venture', 'entrepreneur in residence', 'eir']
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
        'Chief Information Officer (CIO)', 'EVP / SVP of Technology', 'VP of Engineering / VP of IT', 'IT Director'
      ],
      genericKeywords: generateGenericKeywords('Technology / IT', [
        'Chief Information Officer (CIO)', 'EVP / SVP of Technology', 'VP of Engineering / VP of IT', 'IT Director'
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