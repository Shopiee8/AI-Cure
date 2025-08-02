import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import ImageWithBasePath from '../../imageWithBasePath';
import { searchService } from '../../../services/searchService';
import type { SearchResult } from '../../../services/searchService';
import { useAuth } from '../../../contexts/AuthContext';
import { debounce } from 'lodash';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  className = '',
  placeholder = 'Search patients, doctors, appointments...',
  autoFocus = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasSearched, setHasSearched] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Close results when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Focus the input when results are shown
  useEffect(() => {
    if (showResults && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showResults]);

  // Debounced search function
  const performSearch = useCallback(
    debounce(async (term: string) => {
      if (term.trim().length > 1 && currentUser?.uid) {
        try {
          setIsLoading(true);
          const searchResults = await searchService.globalSearch(
            term,
            currentUser.uid,
            undefined,
            5
          );
          setResults(searchResults);
          setHasSearched(true);
          setShowResults(true);
        } catch (error) {
          console.error('Search error:', error);
          setResults([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300),
    [currentUser?.uid]
  );

  // Handle search input changes
  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      performSearch(searchTerm);
    } else {
      setResults([]);
      setShowResults(false);
      setHasSearched(false);
    }

    return () => {
      performSearch.cancel();
    };
  }, [searchTerm, performSearch]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prevIndex) => 
        prevIndex < results.length - 1 ? prevIndex + 1 : prevIndex
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        navigate(results[activeIndex].url || '#');
        setShowResults(false);
      } else if (searchTerm.trim().length > 0) {
        // Navigate to search results page with the search term
        navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
        setShowResults(false);
      }
    } else if (e.key === 'Escape') {
      setShowResults(false);
    }
  };

  // Handle result click
  const handleResultClick = (url?: string) => {
    if (url) {
      navigate(url);
    }
    setShowResults(false);
    setSearchTerm('');
  };

  // Get icon and color based on result type
  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'doctor':
        return { icon: 'ti ti-stethoscope', color: 'primary' };
      case 'patient':
        return { icon: 'ti ti-user', color: 'success' };
      case 'appointment':
        return { icon: 'ti ti-calendar', color: 'info' };
      case 'medication':
        return { icon: 'ti ti-pill', color: 'warning' };
      case 'article':
        return { icon: 'ti ti-article', color: 'purple' };
      case 'department':
        return { icon: 'ti ti-building', color: 'danger' };
      default:
        return { icon: 'ti ti-search', color: 'secondary' };
    }
  };

  // Format date if available
  const formatDate = (date?: { toDate: () => Date }) => {
    if (!date) return '';
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(date.toDate());
    } catch (error) {
      return '';
    }
  };

  return (
    <div className={`header-search ${className}`} ref={searchRef}>
      <div className="input-icon-start position-relative">
        <span className="input-icon-addon">
          <i className="ti ti-search" />
        </span>
        <input
          ref={inputRef}
          type="text"
          className="form-control shadow-sm"
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => {
            if (searchTerm.length > 0) {
              setShowResults(true);
            }
          }}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          aria-label="Search"
          aria-expanded={showResults}
          aria-haspopup="listbox"
          aria-controls="search-results"
          role="combobox"
        />
        {isLoading ? (
          <span className="input-icon-addon loading">
            <div className="spinner-border spinner-border-sm text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </span>
        ) : searchTerm ? (
          <button 
            type="button" 
            className="input-icon-addon btn btn-link p-0"
            onClick={() => {
              setSearchTerm('');
              setResults([]);
              setShowResults(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            <i className="ti ti-x" />
          </button>
        ) : null}

        {/* Search Results Dropdown */}
        {showResults && (
          <div 
            className="search-results dropdown-menu show" 
            id="search-results"
            role="listbox"
            aria-label="Search results"
          >
            {results.length > 0 ? (
              <>
                <div className="p-2 border-bottom">
                  <h6 className="m-0 fs-14 fw-semibold">
                    {results.length} {results.length === 1 ? 'result' : 'results'} found
                  </h6>
                </div>
                
                <div className="search-results-list">
                  {results.map((result, index) => {
                    const typeInfo = getTypeInfo(result.type);
                    const resultDate = result.metadata?.date ? formatDate(result.metadata.date) : null;
                    
                    return (
                      <div
                        key={`${result.type}-${result.id}`}
                        className={`dropdown-item ${index === activeIndex ? 'active' : ''}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        onClick={() => handleResultClick(result.url)}
                        onMouseEnter={() => setActiveIndex(index)}
                      >
                        <div className="d-flex align-items-start">
                          <div className="avatar avatar-sm me-3 flex-shrink-0">
                            {result.metadata?.avatar ? (
                              <ImageWithBasePath
                                src={result.metadata.avatar}
                                className="rounded"
                                alt={result.title}
                                width={36}
                                height={36}
                              />
                            ) : (
                              <span className={`avatar-initial rounded-circle bg-${typeInfo.color}-light text-${typeInfo.color}`}>
                                <i className={typeInfo.icon}></i>
                              </span>
                            )}
                          </div>
                          <div className="search-result-content">
                            <div className="search-result-title">
                              <span className="text-truncate">{result.title}</span>
                              <span className="search-result-type ms-2">
                                {result.type}
                              </span>
                            </div>
                            {result.description && (
                              <div className="search-result-description">
                                {result.description}
                              </div>
                            )}
                            <div className="search-result-meta mt-1">
                              {result.metadata?.department && (
                                <span className="badge bg-light text-dark text-uppercase">
                                  {result.metadata.department}
                                </span>
                              )}
                              {result.metadata?.status && (
                                <span className={`badge bg-${result.metadata.status === 'completed' ? 'success' : 'warning'}-light`}>
                                  {result.metadata.status}
                                </span>
                              )}
                              {resultDate && (
                                <span className="text-muted ms-2">
                                  <i className="ti ti-calendar me-1"></i>
                                  {resultDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="search-footer">
                  <Link 
                    to={`/search?q=${encodeURIComponent(searchTerm)}`} 
                    onClick={() => setShowResults(false)}
                  >
                    View all results for "{searchTerm}"
                  </Link>
                </div>
              </>
            ) : hasSearched ? (
              <div className="text-center p-4">
                <i className="ti ti-search-off fs-24 text-muted mb-2 d-block"></i>
                <p className="text-muted mb-0">No results found for "{searchTerm}"</p>
                <small className="text-muted">Try different keywords</small>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
