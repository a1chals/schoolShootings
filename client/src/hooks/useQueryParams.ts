import { useCallback, useMemo } from 'react';
import { FilterState } from '../types';

export function useQueryParams() {
  const searchParams = useMemo(() => new URLSearchParams(window.location.search), []);

  const getFilters = useCallback((): FilterState => {
    return {
      state: searchParams.get('state') || '',
      startDate: searchParams.get('start') || '',
      endDate: searchParams.get('end') || '',
      schoolOnly: true, // Always filter for school shootings only
    };
  }, [searchParams]);

  const setFilters = useCallback((filters: FilterState) => {
    const newParams = new URLSearchParams();
    
    if (filters.state) newParams.set('state', filters.state);
    if (filters.startDate) newParams.set('start', filters.startDate);
    if (filters.endDate) newParams.set('end', filters.endDate);
    // Always include schoolOnly=true, no need to set in URL since it's always true
    
    const newUrl = `${window.location.pathname}${newParams.toString() ? '?' + newParams.toString() : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, []);

  return { getFilters, setFilters };
} 