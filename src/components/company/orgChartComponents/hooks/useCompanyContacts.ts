import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL, GoLang_Company_Url } from '@/lib/utils';
import { ContactResponse } from '../OrgChart';

function cleanDomain(domain: string): string {
  if (!domain) return '';
  let cleaned = domain.replace(/^https?:\/\//i, '');
  cleaned = cleaned.replace(/^www\./i, '');
  return cleaned.replace(/\/+$/, '');
}

function getClientEnv(): string {
  if (typeof window === 'undefined') return 'saleslife';
  const h = window.location.hostname;
  if (h.includes('localhost') || h.includes('develop.')) return 'saleslife-dev';
  if (h.includes('staging.')) return 'saleslife-staging';
  return 'saleslife';
}

export function useCompanyContacts(domain: string, crmOnly = false) {
  const [contacts, setContacts] = useState<ContactResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = useCallback(async () => {
    const cleanedDomain = cleanDomain(domain);
    if (!cleanedDomain) return;

    setIsLoading(true);
    setError(null);

    const authToken = localStorage.getItem('authToken') || '';
    const clientEnv = getClientEnv();

    try {
      // When crmOnly is true, only fetch B2E74F1A (CRM contacts) — skip 739D87F5 org chart positions
      const crmPromise = fetch(`${API_BASE_URL}/B2E74F1A?domain=${encodeURIComponent(cleanedDomain)}`, {
        headers: { authToken },
      });
      const orgPromise = crmOnly
        ? Promise.reject('skipped')
        : fetch(
            `${GoLang_Company_Url}/api/v1/739D87F5?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
            { headers: { authToken } }
          );

      const [crmRes, orgRes] = await Promise.allSettled([crmPromise, orgPromise]);

      const crmContacts: ContactResponse[] = [];
      const orgContacts: ContactResponse[] = [];

      // Parse CRM contacts (B2E74F1A)
      if (crmRes.status === 'fulfilled' && crmRes.value.ok) {
        const raw = await crmRes.value.json();
        const items: any[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.contacts)
          ? raw.contacts
          : Array.isArray(raw?.data)
          ? raw.data
          : [];
        items.forEach((c) => {
          crmContacts.push({
            contactId: c.id ?? c.contactId,
            name: c.displayName ?? c.name ?? `${c.firstName ?? ''} ${c.lastName ?? ''}`.trim(),
            email: c.email ?? '',
            linkedin: c.linkedin ?? '',
            designation: c.designation ?? c.title ?? '',
            companyId: c.companyId,
            source: 'crm',
          });
        });
      }

      // Parse org chart positions (739D87F5) — skipped when crmOnly
      if (!crmOnly && orgRes.status === 'fulfilled' && orgRes.value.ok) {
        const raw = await orgRes.value.json();
        const items: any[] = Array.isArray(raw?.data?.data)
          ? raw.data.data
          : Array.isArray(raw?.data)
          ? raw.data
          : [];
        items.forEach((p) => {
          orgContacts.push({
            contactId: p.externalId ?? p.id,
            name: p.fullName ?? '',
            email: p.email ?? '',
            linkedin: p.linkedInUrl ?? '',
            designation: p.title ?? '',
            source: 'orgchart',
          });
        });
      }

      // Merge: CRM first, then org chart positions not already present
      const seen = new Set<string>();
      const merged: ContactResponse[] = [];

      for (const c of [...crmContacts, ...orgContacts]) {
        const key = c.email?.toLowerCase() || c.contactId || '';
        if (!key || seen.has(key)) continue;
        seen.add(key);
        merged.push(c);
      }

      setContacts(merged);

      // Only set error if CRM request failed (when crmOnly) or both failed
      if (crmOnly && crmRes.status === 'rejected') {
        throw new Error('Failed to load contacts');
      }
      if (!crmOnly && crmRes.status === 'rejected' && orgRes.status === 'rejected') {
        throw new Error('Failed to load contacts');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contacts');
      setContacts([]);
    } finally {
      setIsLoading(false);
    }
  }, [domain, crmOnly]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  return { contacts, isLoading, error, refetch: fetchContacts };
}
