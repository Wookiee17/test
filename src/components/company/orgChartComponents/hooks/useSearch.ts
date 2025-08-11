'use client';

import { useMemo, useCallback } from 'react';
import { OrgChartPosition } from '../types';

export function useSearch() {
  // Smart search function with relevance scoring
  const calculateSearchRelevance = useCallback((person: OrgChartPosition, searchTerms: string[]): number => {
    if (searchTerms.length === 0) return 1; // No search terms, all equally relevant
    
    const fullName = person.fullName || '';
    const title = person.title || '';
    // Concatenate place fields for scoring
    const places = Array.isArray(person.placeList) ? person.placeList : [];
    const placeText = places
      .map(p => [p.city, p.state, p.country].filter(Boolean).join(' '))
      .filter(Boolean)
      .join(' ');
    
    let score = 0;
    let matchedTerms = 0;
    
    searchTerms.forEach(term => {
      // Check exact matches (case-sensitive)
      const nameExactMatch = fullName.includes(term);
      const titleExactMatch = title.includes(term);
      const placeExactMatch = placeText.includes(term);
      
      // Check case-insensitive matches
      const nameInsensitiveMatch = fullName.toLowerCase().includes(term.toLowerCase());
      const titleInsensitiveMatch = title.toLowerCase().includes(term.toLowerCase());
      const placeInsensitiveMatch = placeText.toLowerCase().includes(term.toLowerCase());
      
      if (nameExactMatch || titleExactMatch || placeExactMatch) {
        score += 10; // High score for exact case match
        matchedTerms++;
      } else if (nameInsensitiveMatch || titleInsensitiveMatch || placeInsensitiveMatch) {
        score += 5; // Medium score for case-insensitive match
        matchedTerms++;
      }
      
      // Bonus points for matches in name vs title
      if (nameExactMatch || nameInsensitiveMatch) {
        score += 2; // Name matches are slightly more important
      }
      // Slight bonus for place matches to surface geographic queries
      if (placeExactMatch || placeInsensitiveMatch) {
        score += 1;
      }
    });
    
    // Perfect match bonus: if all search terms are found
    if (matchedTerms === searchTerms.length) {
      score += 20;
    }
    
    // Partial match penalty: reduce score based on how many terms didn't match
    const missedTerms = searchTerms.length - matchedTerms;
    score -= missedTerms * 3;
    
    return Math.max(0, score); // Don't allow negative scores
  }, []);

  // Parse search terms:
  // - If commas are present, split by commas and trim (multi-term search)
  // - If no commas, treat the entire input as a single phrase
  const parseSearchTerms = useCallback((input: string): string[] => {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
    }
    // No commas: treat as a single phrase term
    return [trimmed];
  }, []);

  const searchAndSortPeople = useCallback((
    people: OrgChartPosition[], 
    searchTerm: string
  ): OrgChartPosition[] => {
    const searchTerms = parseSearchTerms(searchTerm);
    const raw = searchTerm.trim();
    const isCommaMode = raw.includes(',');
    
    // Helper: check if a person matches ALL terms (case-insensitive) in either name or title
    const matchesAllTerms = (person: OrgChartPosition, terms: string[]): boolean => {
      const name = (person.fullName || '').toLowerCase();
      const title = (person.title || '').toLowerCase();
      const places = Array.isArray(person.placeList) ? person.placeList : [];
      const placeText = places
        .map(p => [p.city, p.state, p.country].filter(Boolean).join(' '))
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return terms.every((t) => {
        const term = t.toLowerCase();
        return name.includes(term) || title.includes(term) || placeText.includes(term);
      });
    };
    
    // If no search terms, return alphabetically sorted by first name
    if (searchTerms.length === 0) {
      return [...people].sort((a, b) => {
        const firstNameA = a.fullName.split(' ')[0].toLowerCase();
        const firstNameB = b.fullName.split(' ')[0].toLowerCase();
        return firstNameA.localeCompare(firstNameB);
      });
    }
    
    // Filter logic:
    // - Comma mode: require ALL terms to match (AND)
    // - Phrase mode: allow relevance-based matching
    const matchingPeople = isCommaMode
      ? people.filter((person) => matchesAllTerms(person, searchTerms))
      : people.filter((person) => calculateSearchRelevance(person, searchTerms) > 0);
    
    // Sort by search relevance (highest score first), then by name
    return matchingPeople.sort((a, b) => {
      const scoreA = calculateSearchRelevance(a, searchTerms);
      const scoreB = calculateSearchRelevance(b, searchTerms);
      
      if (scoreA !== scoreB) {
        return scoreB - scoreA; // Higher scores first
      }
      
      // If scores are equal, sort alphabetically by full name
      return a.fullName.localeCompare(b.fullName);
    });
  }, [calculateSearchRelevance, parseSearchTerms]);

  const getSearchSummary = useCallback((searchTerm: string, resultCount: number) => {
    if (!searchTerm.trim()) return null;
    
    const searchTerms = parseSearchTerms(searchTerm);
    if (searchTerms.length === 0) return null;
    
    return {
      terms: searchTerms,
      resultCount,
      hasMultipleTerms: searchTerms.length > 1
    };
  }, [parseSearchTerms]);

  return {
    calculateSearchRelevance,
    searchAndSortPeople,
    getSearchSummary
  };
}