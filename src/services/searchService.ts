import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  QueryConstraint 
} from 'firebase/firestore';
import { db } from '@/config/firebase';

// Types
export interface SearchResult {
  id: string;
  name: string;
  nameAr: string;
  displayName: string;
  specialization: string;
  governorate: string;
  governorateEn?: string;
  consultationPrice: number;
  rating: number;
  totalReviews: number;
  photoURL?: string;
  promotionBadge?: 'none' | 'blue' | 'gold';
  experience?: number;
  clinicName?: string;
  searchTokens?: string[];
}

export interface SearchOptions {
  searchTerm: string;
  language: 'ar' | 'en';
  maxResults?: number;
  filters?: {
    specialization?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    governorate?: string;
  };
}

/**
 * Generate search tokens for a text
 * Creates all possible substrings starting from beginning
 * Example: "أحمد" => ["أ", "أح", "أحم", "أحمد"]
 */
export const generateSearchTokens = (text: string): string[] => {
  if (!text) return [];
  
  const normalized = text.toLowerCase().trim();
  const tokens: string[] = [];
  
  // Generate progressive tokens (prefix matching)
  for (let i = 1; i <= normalized.length; i++) {
    tokens.push(normalized.substring(0, i));
  }
  
  // Also add full words
  const words = normalized.split(' ');
  words.forEach(word => {
    if (word.length > 0) {
      tokens.push(word);
      // Add progressive tokens for each word
      for (let i = 1; i <= word.length; i++) {
        tokens.push(word.substring(0, i));
      }
    }
  });
  
  return [...new Set(tokens)]; // Remove duplicates
};

/**
 * Rank search results based on multiple factors
 */
const rankResults = (results: SearchResult[], searchTerm: string): SearchResult[] => {
  const normalizedSearch = searchTerm.toLowerCase().trim();
  
  return results.sort((a, b) => {
    // 1. Promotion badge priority (Gold > Blue > None)
    const badgeScore = (badge?: string) => {
      if (badge === 'gold') return 3;
      if (badge === 'blue') return 2;
      return 1;
    };
    
    const badgeDiff = badgeScore(b.promotionBadge) - badgeScore(a.promotionBadge);
    if (badgeDiff !== 0) return badgeDiff;
    
    // 2. Exact match priority
    const aNameLower = (a.nameAr || a.displayName || '').toLowerCase();
    const bNameLower = (b.nameAr || b.displayName || '').toLowerCase();
    
    const aExactMatch = aNameLower === normalizedSearch;
    const bExactMatch = bNameLower === normalizedSearch;
    
    if (aExactMatch && !bExactMatch) return -1;
    if (!aExactMatch && bExactMatch) return 1;
    
    // 3. Starts with search term
    const aStartsWith = aNameLower.startsWith(normalizedSearch);
    const bStartsWith = bNameLower.startsWith(normalizedSearch);
    
    if (aStartsWith && !bStartsWith) return -1;
    if (!aStartsWith && bStartsWith) return 1;
    
    // 4. Rating
    const ratingDiff = (b.rating || 0) - (a.rating || 0);
    if (ratingDiff !== 0) return ratingDiff;
    
    // 5. Total reviews
    const reviewsDiff = (b.totalReviews || 0) - (a.totalReviews || 0);
    if (reviewsDiff !== 0) return reviewsDiff;
    
    // 6. Alphabetical
    return aNameLower.localeCompare(bNameLower);
  });
};

/**
 * Client-side filtering for partial matching
 * This is used after fetching from Firebase to support partial matching
 */
const clientSideFilter = (
  doctors: SearchResult[], 
  searchTerm: string, 
  language: 'ar' | 'en'
): SearchResult[] => {
  const normalizedSearch = searchTerm.toLowerCase().trim();
  
  if (!normalizedSearch) return doctors;
  
  return doctors.filter(doctor => {
    // Search in name
    const name = language === 'ar' 
      ? (doctor.nameAr || doctor.displayName || '')
      : (doctor.name || doctor.displayName || '');
    
    if (name.toLowerCase().includes(normalizedSearch)) return true;
    
    // Search in specialization
    if (doctor.specialization?.toLowerCase().includes(normalizedSearch)) return true;
    
    // Search in governorate
    const gov = language === 'ar' ? doctor.governorate : (doctor.governorateEn || doctor.governorate);
    if (gov?.toLowerCase().includes(normalizedSearch)) return true;
    
    // Search in clinic name
    if (doctor.clinicName?.toLowerCase().includes(normalizedSearch)) return true;
    
    return false;
  });
};

/**
 * Main search function
 * Uses a hybrid approach: Firebase query + client-side filtering
 */
export const searchDoctors = async (options: SearchOptions): Promise<SearchResult[]> => {
  const { searchTerm, language, maxResults = 20, filters } = options;
  
  try {
    // If search term is empty, return featured/top doctors
    if (!searchTerm || searchTerm.trim().length === 0) {
      return await getTopDoctors(maxResults, filters);
    }
    
    const normalizedSearch = searchTerm.toLowerCase().trim();
    
    // Build query constraints
    const constraints: QueryConstraint[] = [];
    
    // Add filters if provided
    if (filters?.specialization) {
      constraints.push(where('specialization', '==', filters.specialization));
    }
    
    if (filters?.governorate) {
      constraints.push(where('governorate', '==', filters.governorate));
    }
    
    if (filters?.minRating) {
      constraints.push(where('rating', '>=', filters.minRating));
    }
    
    // Fetch doctors (we'll filter client-side for better partial matching)
    // Limit to a reasonable number to reduce reads
    constraints.push(limit(100));
    
    const q = query(collection(db, 'users'), ...constraints);
    const snapshot = await getDocs(q);
    
    const doctors: SearchResult[] = snapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      } as SearchResult))
      .filter(doc => doc.name || doc.nameAr || doc.displayName); // Only doctors with names
    
    // Client-side filtering for partial matching
    let filtered = clientSideFilter(doctors, normalizedSearch, language);
    
    // Apply price filters client-side
    if (filters?.minPrice) {
      filtered = filtered.filter(d => (d.consultationPrice || 0) >= filters.minPrice!);
    }
    
    if (filters?.maxPrice) {
      filtered = filtered.filter(d => (d.consultationPrice || 0) <= filters.maxPrice!);
    }
    
    // Rank results
    const ranked = rankResults(filtered, normalizedSearch);
    
    // Return limited results
    return ranked.slice(0, maxResults);
    
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
};

/**
 * Get top doctors (for empty search or homepage)
 */
const getTopDoctors = async (
  maxResults: number = 20,
  filters?: SearchOptions['filters']
): Promise<SearchResult[]> => {
  try {
    const constraints: QueryConstraint[] = [];
    
    // Add filters
    if (filters?.specialization) {
      constraints.push(where('specialization', '==', filters.specialization));
    }
    
    if (filters?.governorate) {
      constraints.push(where('governorate', '==', filters.governorate));
    }
    
    // Order by rating
    constraints.push(orderBy('rating', 'desc'));
    constraints.push(limit(maxResults));
    
    const q = query(collection(db, 'users'), ...constraints);
    const snapshot = await getDocs(q);
    
    const doctors: SearchResult[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as SearchResult));
    
    // Rank by promotion badge
    return rankResults(doctors, '');
    
  } catch (error) {
    console.error('Error fetching top doctors:', error);
    return [];
  }
};

/**
 * Highlight matching text in search results
 */
export const highlightMatch = (text: string, searchTerm: string): string => {
  if (!searchTerm || !text) return text;
  
  const normalizedSearch = searchTerm.toLowerCase();
  const normalizedText = text.toLowerCase();
  const index = normalizedText.indexOf(normalizedSearch);
  
  if (index === -1) return text;
  
  const before = text.substring(0, index);
  const match = text.substring(index, index + searchTerm.length);
  const after = text.substring(index + searchTerm.length);
  
  return `${before}<mark class="bg-yellow-200 text-yellow-900 font-bold">${match}</mark>${after}`;
};

/**
 * Debounce function for search input
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
