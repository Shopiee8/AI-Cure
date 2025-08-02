// Import Firebase and Firestore types
import { db } from '../firebase/config';
import { collection, query, where, getDocs, QueryDocumentSnapshot } from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';

// Define the search result type
export interface SearchResult {
  id: string;
  type: 'doctor' | 'patient' | 'appointment' | 'medication' | 'article' | 'department' | 'other';
  title: string;
  description?: string;
  url: string;
  metadata?: {
    avatar?: string;
    date?: any;
    status?: string;
    department?: string;
    [key: string]: any;
  };
  relevance?: number;
}

// Define search filters interface
export interface SearchFilters {
  type?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: string[];
  department?: string[];
}

// Helper function to calculate relevance score
const calculateRelevance = (item: any, searchTerm: string): number => {
  const searchLower = searchTerm.toLowerCase();
  const title = (item.name || item.title || '').toLowerCase();
  const description = (item.description || '').toLowerCase();
  const department = (item.department || '').toLowerCase();
  
  // Simple relevance scoring
  let score = 0;
  
  // Exact match in title
  if (title === searchLower) score += 10;
  
  // Starts with search term
  if (title.startsWith(searchLower)) score += 5;
  
  // Contains search term in title
  if (title.includes(searchLower)) score += 3;
  
  // Contains search term in description
  if (description.includes(searchLower)) score += 1;
  
  // Contains search term in department
  if (department.includes(searchLower)) score += 2;
  
  return score;
};

// Helper function to map Firestore data to search result
const mapToSearchResult = (
  doc: QueryDocumentSnapshot<DocumentData>,
  type: string,
  searchTerm: string
): SearchResult => {
  const data = doc.data();
  const commonFields = {
    id: doc.id,
    type: type as SearchResult['type'],
    title: data.name || data.title || 'Untitled',
    description: data.description || data.specialization || '',
    url: `/${type}s/${doc.id}`,
    metadata: {
      ...data,
      date: data.date || data.createdAt || null,
    },
    relevance: calculateRelevance(data, searchTerm),
  };

  // Type-specific mappings
  switch (type) {
    case 'doctor':
      return {
        ...commonFields,
        title: `Dr. ${data.firstName || ''} ${data.lastName || ''}`.trim(),
        description: data.specialization || 'Doctor',
        metadata: {
          ...commonFields.metadata,
          avatar: data.profileImage,
          department: data.department,
          status: data.status || 'active',
        },
      };
    case 'patient':
      return {
        ...commonFields,
        title: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        description: data.email || 'Patient',
        metadata: {
          ...commonFields.metadata,
          avatar: data.profileImage,
          status: data.status || 'active',
        },
      };
    case 'appointment':
      return {
        ...commonFields,
        title: `Appointment with ${data.patientName || 'Patient'}`,
        description: data.reason || 'No reason provided',
        url: `/appointments/${doc.id}`,
        metadata: {
          ...commonFields.metadata,
          status: data.status || 'scheduled',
          date: data.dateTime || null,
        },
      };
    default:
      return commonFields;
  }
};

// Main search service
export const searchService = {
  // Perform a global search across all collections
  async globalSearch(
    searchTerm: string,
    _userId: string, // Prefix with underscore to indicate it's intentionally unused
    filters?: SearchFilters,
    maxResults: number = 10
  ): Promise<SearchResult[]> {
    if (!searchTerm.trim()) return [];
    
    try {
      // Define the collections to search in
      const collections = [
        { name: 'doctors', type: 'doctor' },
        { name: 'patients', type: 'patient' },
        { name: 'appointments', type: 'appointment' },
        { name: 'medications', type: 'medication' },
        { name: 'articles', type: 'article' },
        { name: 'departments', type: 'department' },
      ];

      // Search in each collection in parallel
      const searchPromises = collections.map(async ({ name, type }) => {
        try {
          // Build the base query
          let q = query(collection(db, name));
          
          // Apply filters if provided
          if (filters) {
            // Filter by type if specified
            if (filters.type && filters.type.length > 0 && !filters.type.includes(type)) {
              return [];
            }
            
            // Add more filters as needed
            // Example: Filter by date range
            // if (filters.dateRange) {
            //   q = query(q, 
            //     where('date', '>=', filters.dateRange.start),
            //     where('date', '<=', filters.dateRange.end)
            //   );
            // }
            
            // Filter by status if specified
            if (filters.status && filters.status.length > 0) {
              q = query(q, where('status', 'in', filters.status));
            }
            
            // Filter by department if specified
            if (filters.department && filters.department.length > 0 && type === 'doctor') {
              q = query(q, where('department', 'in', filters.department));
            }
          }
          
          // Execute the query
          const querySnapshot = await getDocs(q);
          
          // Map results to search results
          return querySnapshot.docs
            .map(doc => mapToSearchResult(doc, type, searchTerm))
            .filter(result => result.relevance && result.relevance > 0)
            .sort((a, b) => (b.relevance || 0) - (a.relevance || 0))
            .slice(0, maxResults);
            
        } catch (error) {
          console.error(`Error searching in ${name}:`, error);
          return [];
        }
      });

      // Wait for all searches to complete
      const results = await Promise.all(searchPromises);
      
      // Flatten and sort all results by relevance
      return results
        .flat()
        .sort((a, b) => (b.relevance || 0) - (a.relevance || 0))
        .slice(0, maxResults);
        
    } catch (error) {
      console.error('Global search error:', error);
      throw error;
    }
  },
  
  // Get search suggestions (similar to global search but with more results)
  async getSuggestions(
    searchTerm: string,
    userId: string,
    maxResults: number = 5
  ): Promise<SearchResult[]> {
    return this.globalSearch(searchTerm, userId, undefined, maxResults);
  },
};
