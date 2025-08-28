import React from 'react';
import { Incident } from '../types';

interface SimpleMapProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

const SimpleMap: React.FC<SimpleMapProps> = ({ incidents, loading }) => {
  if (loading) {
    return (
      <div className="loading-card">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-sm text-gray-400">Loading map...</p>
        </div>
      </div>
    );
  }

  // Simple coordinate transformation for basic USA outline
  const transformCoords = (lat: number, lon: number) => {
    // Very basic projection - just scale lat/lon to SVG coordinates
    const x = ((lon + 125) / 60) * 800; // Rough USA longitude range
    const y = ((50 - lat) / 25) * 400;  // Rough USA latitude range
    return { x, y };
  };

  return (
    <div className="w-full h-full relative bg-gray-900 rounded-lg overflow-hidden">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 800 400"
        className="w-full h-full"
      >
        {/* Simple USA outline */}
        <rect
          x="50"
          y="50"
          width="700"
          height="300"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="2"
          rx="20"
        />
        
        {/* Add some basic state dividers */}
        <g stroke="rgba(255,255,255,0.2)" strokeWidth="1">
          {/* Vertical lines for rough state divisions */}
          <line x1="200" y1="50" x2="200" y2="350" />
          <line x1="350" y1="50" x2="350" y2="350" />
          <line x1="500" y1="50" x2="500" y2="350" />
          <line x1="650" y1="50" x2="650" y2="350" />
          
          {/* Horizontal lines */}
          <line x1="50" y1="150" x2="750" y2="150" />
          <line x1="50" y1="250" x2="750" y2="250" />
        </g>

        {/* Plot incidents as circles */}
        {incidents.map((incident, index) => {
          const { x, y } = transformCoords(incident.lat, incident.lon);
          const size = Math.max(2, Math.min(10, 3 + (incident.killed + incident.injured) * 0.5));
          
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={size}
              fill="rgba(255,100,100,0.8)"
              stroke="rgba(255,200,200,0.9)"
              strokeWidth="1"
              style={{ cursor: 'pointer' }}
            />
          );
        })}

        {/* Labels */}
        <text
          x="400"
          y="30"
          textAnchor="middle"
          fill="rgba(255,255,255,0.7)"
          fontSize="16"
          fontWeight="bold"
        >
          School Shooting Incidents Across USA
        </text>
        
        <text
          x="400"
          y="380"
          textAnchor="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize="12"
        >
          {incidents.length} incidents plotted
        </text>
      </svg>
    </div>
  );
};

export default SimpleMap; 