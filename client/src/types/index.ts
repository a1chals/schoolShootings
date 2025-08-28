export interface Incident {
  id: string;
  date: string;
  state: string;
  city: string;
  county: string;
  lat: number;
  lon: number;
  killed: number;
  injured: number;
  source: string;
  notes: string;
  characteristics?: string;
  school_name?: string;
}

export interface IncidentSummary {
  total_incidents: number;
  total_killed: number;
  total_injured: number;
}

export interface IncidentsResponse {
  incidents: Incident[];
  summary: IncidentSummary;
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

export interface StateCount {
  state: string;
  count: number;
}

export interface FilterState {
  state: string;
  startDate: string;
  endDate: string;
  schoolOnly: boolean;
}

export interface ApiError {
  error: string;
  message?: string;
} 