'use client';

import { useMemo, useCallback } from 'react';
import { OrgChartPosition, Person } from '../types';

export function useSearch() {
  // Smart search function with relevance scoring
  const calculateSearchRelevance = useCallback((person: Person, searchTerms: string[]): number => {
    if (searchTerms.length === 0) return 1; // No search terms, all equally relevant
    
    const fullName = person.fullName;
    const title = person.title;
    
    let score = 0;
    let matchedTerms = 0;
    
    searchTerms.forEach(term => {
      // Check exact matches (case-sensitive)
      const nameExactMatch = fullName.includes(term);
      const titleExactMatch = title.includes(term);
      
      // Check case-insensitive matches
      const nameInsensitiveMatch = fullName.toLowerCase().includes(term.toLowerCase());
      const titleInsensitiveMatch = title.toLowerCase().includes(term.toLowerCase());
      
      if (nameExactMatch || titleExactMatch) {
        score += 10; // High score for exact case match
        matchedTerms++;
      } else if (nameInsensitiveMatch || titleInsensitiveMatch) {
        score += 5; // Medium score for case-insensitive match
        matchedTerms++;
      }
      
      // Bonus points for matches in name vs title
      if (nameExactMatch || nameInsensitiveMatch) {
        score += 2; // Name matches are slightly more important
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

  const searchAndSortPeople = useCallback((
    people: OrgChartPosition[], 
    searchTerm: string
  ): OrgChartPosition[] => {
    const searchTerms = searchTerm.trim().split(/\s+/).filter(term => term.length > 0);
    
    // If no search terms, return alphabetically sorted by first name
    if (searchTerms.length === 0) {
      return [...people].sort((a, b) => {
        const firstNameA = a.fullName.split(' ')[0].toLowerCase();
        const firstNameB = b.fullName.split(' ')[0].toLowerCase();
        return firstNameA.localeCompare(firstNameB);
      });
    }
    
    // Filter people who have any search relevance
    const matchingPeople = people.filter(person => 
      calculateSearchRelevance(person, searchTerms) > 0
    );
    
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
  }, [calculateSearchRelevance]);

  const getSearchSummary = useCallback((searchTerm: string, resultCount: number) => {
    if (!searchTerm.trim()) return null;
    
    const searchTerms = searchTerm.trim().split(/\s+/).filter(term => term.length > 0);
    if (searchTerms.length === 0) return null;
    
    return {
      terms: searchTerms,
      resultCount,
      hasMultipleTerms: searchTerms.length > 1
    };
  }, []);

  return {
    calculateSearchRelevance,
    searchAndSortPeople,
    getSearchSummary
  };
}