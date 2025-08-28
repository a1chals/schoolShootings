import { StateCount, IncidentsResponse, IncidentSummary, FilterState } from '../types';

const API_BASE = '/api';

async function fetchApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.message || error.error || 'API request failed');
  }
  
  return response.json();
}

export async function fetchStates(): Promise<StateCount[]> {
  return fetchApi<StateCount[]>('/states');
}

export async function fetchIncidents(
  filters: FilterState,
  limit = 100,
  offset = 0
): Promise<IncidentsResponse> {
  const params = new URLSearchParams();
  
  if (filters.state) params.set('state', filters.state);
  if (filters.startDate) params.set('start', filters.startDate);
  if (filters.endDate) params.set('end', filters.endDate);
  if (filters.schoolOnly) params.set('schoolOnly', 'true');
  params.set('limit', limit.toString());
  params.set('offset', offset.toString());
  
  return fetchApi<IncidentsResponse>(`/incidents?${params.toString()}`);
}

export async function fetchSummary(filters: FilterState): Promise<IncidentSummary> {
  const params = new URLSearchParams();
  
  if (filters.state) params.set('state', filters.state);
  if (filters.startDate) params.set('start', filters.startDate);
  if (filters.endDate) params.set('end', filters.endDate);
  
  return fetchApi<IncidentSummary>(`/summary?${params.toString()}`);
} 