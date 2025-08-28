import React from 'react';
import { FilterState, StateCount } from '../types';

interface ControlsProps {
  filters: FilterState;
  states: StateCount[];
  onFiltersChange: (filters: FilterState) => void;
  loading: boolean;
  dateRange: {
    minDate: string;
    maxDate: string;
  };
}

const Controls: React.FC<ControlsProps> = ({
  filters,
  states,
  onFiltersChange,
  loading,
  dateRange
}) => {
  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({
      ...filters,
      state: e.target.value
    });
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      startDate: e.target.value
    });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      endDate: e.target.value
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({
      state: '',
      startDate: dateRange.minDate || '',
      endDate: dateRange.maxDate || '',
      schoolOnly: true // Always keep school filter active
    });
  };

  return (
    <div className="compact-controls">
      <div className="grid grid-cols-4 gap-4 items-end">
        {/* State Selection */}
        <div>
          <label htmlFor="state" className="block text-xs font-medium text-gray-300 mb-1">
            State
          </label>
          <select
            id="state"
            value={filters.state}
            onChange={handleStateChange}
            disabled={loading}
            className="form-control w-full text-sm"
          >
            <option value="">All States</option>
            {states.map((state) => (
              <option key={state.state} value={state.state}>
                {state.state} ({state.count})
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div>
          <label htmlFor="startDate" className="block text-xs font-medium text-gray-300 mb-1">
            From
          </label>
          <input
            type="date"
            id="startDate"
            value={filters.startDate}
            onChange={handleStartDateChange}
            disabled={loading}
            className="form-control w-full text-sm"
            placeholder="mm/dd/yyyy"
          />
        </div>

        <div>
          <label htmlFor="endDate" className="block text-xs font-medium text-gray-300 mb-1">
            To
          </label>
          <input
            type="date"
            id="endDate"
            value={filters.endDate}
            onChange={handleEndDateChange}
            disabled={loading}
            className="form-control w-full text-sm"
            placeholder="mm/dd/yyyy"
          />
        </div>

        {/* Clear Button */}
        <div>
          <button
            onClick={handleClearFilters}
            disabled={loading}
            className="btn-secondary text-sm px-4 py-2"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Active Filters Display */}
      {(filters.state || filters.startDate || filters.endDate) && (
        <div className="mt-3 pt-3 border-t border-gray-600">
          <div className="flex flex-wrap gap-2">
            {filters.state && (
              <span className="filter-tag text-xs">
                {filters.state}
              </span>
            )}
            {filters.startDate && (
              <span className="filter-tag text-xs">
                From {filters.startDate}
              </span>
            )}
            {filters.endDate && (
              <span className="filter-tag text-xs">
                To {filters.endDate}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Date Range Info */}
      {dateRange.minDate && dateRange.maxDate && (
        <div className="mt-2 text-xs text-gray-400 flex items-center gap-2">
          <span>📅</span>
          <span>Data available from <strong>{dateRange.minDate}</strong> to <strong>{dateRange.maxDate}</strong></span>
          <span className="text-xs text-gray-500">(Debug: min={dateRange.minDate}, max={dateRange.maxDate})</span>
        </div>
      )}
      {(!dateRange.minDate || !dateRange.maxDate) && (
        <div className="mt-2 text-xs text-gray-400">
          📅 Calculating date range... (min: {dateRange.minDate || 'none'}, max: {dateRange.maxDate || 'none'})
        </div>
      )}
    </div>
  );
};

export default Controls; 