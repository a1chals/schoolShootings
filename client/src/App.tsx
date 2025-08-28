import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FilterState, IncidentsResponse, StateCount, IncidentSummary, Incident } from './types';
import { fetchStates, fetchIncidents } from './utils/api';
import { useQueryParams } from './hooks/useQueryParams';
import Controls from './components/Controls';
import UsaMapView from './components/UsaMapView';
import KpiCard from './components/KpiCard';
import DefinitionModal from './components/DefinitionModal';

function App() {
  const { getFilters, setFilters } = useQueryParams();
  const [filters, setFiltersState] = useState<FilterState>(getFilters());
  const [states, setStates] = useState<StateCount[]>([]);
  const [incidentsData, setIncidentsData] = useState<IncidentsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [showDefinitionModal, setShowDefinitionModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Calculate date range from incident data (for display only)
  const dateRange = useMemo(() => {
    if (!incidentsData?.incidents.length) return { minDate: '', maxDate: '' };
    
    console.log('🔍 Calculating date range from', incidentsData.incidents.length, 'incidents');
    
    const dates = incidentsData.incidents
      .map(incident => incident.date)
      .filter(date => date && date.trim() !== '');
    
    console.log('📅 Raw dates sample:', dates.slice(0, 10));
    console.log('📅 Total valid dates:', dates.length);
    
    if (dates.length === 0) return { minDate: '', maxDate: '' };
    
    const sortedDates = dates.sort();
    const result = {
      minDate: sortedDates[0],
      maxDate: sortedDates[sortedDates.length - 1]
    };
    
    console.log('📅 Calculated range:', result);
    return result;
  }, [incidentsData]);

  // Load states on mount
  useEffect(() => {
    const loadStates = async () => {
      try {
        const statesData = await fetchStates();
        setStates(statesData);
      } catch (err) {
        console.error('Failed to load states:', err);
        setError('Failed to load states');
      }
    };

    loadStates();
  }, []);

  // Load incidents when filters change
  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      console.log('🔍 Loading incidents with filters:', filters);
      const data = await fetchIncidents(filters);
      console.log('📊 Received incidents data:', data);
      setIncidentsData(data);
    } catch (err) {
      console.error('Failed to load incidents:', err);
      setError(err instanceof Error ? err.message : 'Failed to load incidents');
      setIncidentsData(null);
    } finally {
      setLoading(false);
    }
  }, [filters]); // Remove dateRange dependency to prevent infinite loops

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFiltersState(newFilters);
    setFilters(newFilters);
  }, [setFilters]);

  const handleExportCSV = useCallback(() => {
    if (!incidentsData?.incidents.length) return;

    const headers = [
      'Date', 'State', 'City', 'County', 'Latitude', 'Longitude', 
      'Killed', 'Injured', 'Source', 'Notes'
    ];

    const csvContent = [
      headers.join(','),
      ...incidentsData.incidents.map(incident => [
        incident.date,
        incident.state,
        `"${incident.city}"`,
        `"${incident.county}"`,
        incident.lat,
        incident.lon,
        incident.killed,
        incident.injured,
        `"${incident.source}"`,
        `"${incident.notes.replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `school_shootings_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [incidentsData]);

  return (
    <div className="neumorphic-app">
      {/* Main Content */}
      <div className="main-layout">
        {/* Header */}
        <div className="main-header">
          <h1 className="main-title">General statistics</h1>
          <p className="main-subtitle">School shooting incidents across the United States</p>
        </div>

        {/* Compact Filters */}
        <div className="compact-filters">
          <Controls
            filters={filters}
            states={states}
            onFiltersChange={handleFiltersChange}
            loading={loading}
            dateRange={dateRange}
          />
        </div>

        {/* Error State */}
          {error && (
          <div className="error-card">
            <div className="flex items-center space-x-3">
              <div className="error-icon">⚠️</div>
              <div>
                <h3 className="error-title">Error Loading Data</h3>
                <p className="error-message">{error}</p>
                </div>
              </div>
            </div>
          )}

        {/* Main Dashboard Layout */}
        <div className="dashboard-grid">
          {/* KPI Cards */}
          {incidentsData && (
            <div className="kpi-section">
              <KpiCard
                title="Total Incidents"
                value={incidentsData.summary.total_incidents}
                change={12}
                changeType="increase"
                color="#3b82f6"
              />
              <KpiCard
                title="Lives Lost"
                value={incidentsData.summary.total_killed}
                change={8}
                changeType="increase"
                color="#ef4444"
              />
              <KpiCard
                title="Injured"
                value={incidentsData.summary.total_injured}
                change={5}
                changeType="decrease"
                color="#f59e0b"
              />
            </div>
          )}

          {/* Globe Card */}
          <div className="globe-card">
            <div className="globe-header">
              <h2 className="globe-title">Geographic Distribution</h2>
              <div className="globe-badges">
                <div className="globe-badge">
                  {filters.state ? `${filters.state} Selected` : 'All States'}
                </div>
              </div>
                </div>
            <div className="globe-container">
              {incidentsData && (
                <UsaMapView
                  incidents={incidentsData.incidents}
                  loading={loading}
                  onIncidentSelect={setSelectedIncident}
                  selectedState={filters.state}
                  onSelectState={(state: string) => handleFiltersChange({ ...filters, state })}
                />
              )}
            </div>
            
            {/* Action Buttons - Bottom Right */}
            <div className="globe-actions">
              <button
                onClick={handleExportCSV}
                className="action-btn"
                disabled={loading || !incidentsData?.incidents.length}
                title="Export Data"
              >
                📊
              </button>
              <button
                onClick={() => setShowAboutModal(true)}
                className="action-btn"
                title="About Data"
              >
                ℹ️
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && !incidentsData && (
          <div className="loading-card">
            <div className="loading-content">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading incident data...</p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && incidentsData && incidentsData.incidents.length === 0 && (
          <div className="empty-card">
            <div className="empty-content">
              <div className="empty-icon">📊</div>
              <h3 className="empty-title">No incidents found</h3>
              <p className="empty-message">
                Try adjusting your filters to see more results.
              </p>
            </div>
            </div>
          )}
        </div>

      {/* Definition Modal */}
      <DefinitionModal 
        isOpen={showDefinitionModal}
        onClose={() => setShowDefinitionModal(false)}
      />

      {/* About Data Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">About This Data</h2>
              <button
                onClick={() => setShowAboutModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-gray-300 space-y-4">
              <p>
                This dashboard tracks school shooting incidents at K-12 schools and colleges across the United States. 
                The data includes incidents where firearms were discharged on school property during school hours or 
                school-sponsored events.
              </p>
              <h3 className="text-white font-semibold">Data Sources</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Gun Violence Archive</li>
                <li>K-12 School Shooting Database</li>
                <li>News reports and official sources</li>
              </ul>
              <h3 className="text-white font-semibold">Definitions</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Lives Lost:</strong> Number of people killed in school shooting incidents</li>
                <li><strong>Injured:</strong> Number of people wounded in school shooting incidents</li>
                <li><strong>Total Incidents:</strong> Number of separate school shooting events</li>
              </ul>
              <p className="text-sm text-gray-400">
                Data is updated regularly and includes incidents from recent years. This tracker aims to provide 
                accurate information to raise awareness about the severity of school gun violence.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App; 