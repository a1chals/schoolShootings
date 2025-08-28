import React, { useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from 'react-simple-maps';
import { Incident } from '../types';

const geoUrl = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-110m.json';

interface USAMapProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

const USAMap: React.FC<USAMapProps> = ({
  incidents,
  loading,
  onIncidentSelect,
  selectedState,
  onSelectState,
}) => {
  const [position, setPosition] = useState({ coordinates: [0, 0], zoom: 1 });

  const handleGeographyClick = (geo: any) => {
    const stateName = geo.properties.name;
    const stateAbbr = getStateAbbreviation(stateName);
    
    if (onSelectState && stateAbbr) {
      onSelectState(stateAbbr);
    }

    // Zoom to state
    const centroid = geo.properties.centroid || [0, 0];
    setPosition({
      coordinates: centroid,
      zoom: 4,
    });
  };

  const handleReset = () => {
    setPosition({ coordinates: [0, 0], zoom: 1 });
    if (onSelectState) {
      onSelectState('');
    }
  };

  // Convert incident markers to points
  const incidentMarkers = incidents.map((incident, index) => ({
    coordinates: [incident.lon, incident.lat],
    incident,
    key: index,
  }));

  console.log('USAMap render:', { loading, incidentsCount: incidents.length });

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

  return (
    <div className="w-full h-full relative">
      <ComposableMap
        projection="geoAlbersUsa"
        projectionConfig={{
          scale: 1000,
        }}
        width={800}
        height={500}
        style={{
          width: '100%',
          height: '100%',
        }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates as [number, number]}
          onMoveEnd={(position: any) => setPosition(position)}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }: any) =>
              geographies.map((geo: any) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onClick={() => handleGeographyClick(geo)}
                  style={{
                    default: {
                      fill: 'rgba(255,255,255,0.1)',
                      stroke: 'rgba(255,255,255,0.3)',
                      strokeWidth: 0.5,
                      outline: 'none',
                    },
                    hover: {
                      fill: 'rgba(255,255,255,0.2)',
                      stroke: 'rgba(255,255,255,0.5)',
                      strokeWidth: 1,
                      outline: 'none',
                    },
                    pressed: {
                      fill: 'rgba(255,255,255,0.3)',
                      stroke: 'rgba(255,255,255,0.7)',
                      strokeWidth: 1,
                      outline: 'none',
                    },
                  }}
                />
              ))
            }
          </Geographies>

          {/* Incident markers */}
          {incidentMarkers.map((marker) => (
            <Marker
              key={marker.key}
              coordinates={marker.coordinates as [number, number]}
              onClick={() => onIncidentSelect?.(marker.incident)}
            >
              <circle
                r={3 + (marker.incident.killed + marker.incident.injured) * 0.5}
                fill="rgba(255,100,100,0.8)"
                stroke="rgba(255,200,200,0.9)"
                strokeWidth={1}
                style={{ cursor: 'pointer' }}
              />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>

      {/* Reset zoom button */}
      {position.zoom > 1 && (
        <button
          onClick={handleReset}
          className="absolute top-4 right-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-1 text-sm text-white hover:bg-white/20 transition-colors"
        >
          Reset View
        </button>
      )}
    </div>
  );
};

// State name to abbreviation mapping
const getStateAbbreviation = (stateName: string): string => {
  const stateMap: { [key: string]: string } = {
    'Alabama': 'AL',
    'Alaska': 'AK',
    'Arizona': 'AZ',
    'Arkansas': 'AR',
    'California': 'CA',
    'Colorado': 'CO',
    'Connecticut': 'CT',
    'Delaware': 'DE',
    'Florida': 'FL',
    'Georgia': 'GA',
    'Hawaii': 'HI',
    'Idaho': 'ID',
    'Illinois': 'IL',
    'Indiana': 'IN',
    'Iowa': 'IA',
    'Kansas': 'KS',
    'Kentucky': 'KY',
    'Louisiana': 'LA',
    'Maine': 'ME',
    'Maryland': 'MD',
    'Massachusetts': 'MA',
    'Michigan': 'MI',
    'Minnesota': 'MN',
    'Mississippi': 'MS',
    'Missouri': 'MO',
    'Montana': 'MT',
    'Nebraska': 'NE',
    'Nevada': 'NV',
    'New Hampshire': 'NH',
    'New Jersey': 'NJ',
    'New Mexico': 'NM',
    'New York': 'NY',
    'North Carolina': 'NC',
    'North Dakota': 'ND',
    'Ohio': 'OH',
    'Oklahoma': 'OK',
    'Oregon': 'OR',
    'Pennsylvania': 'PA',
    'Rhode Island': 'RI',
    'South Carolina': 'SC',
    'South Dakota': 'SD',
    'Tennessee': 'TN',
    'Texas': 'TX',
    'Utah': 'UT',
    'Vermont': 'VT',
    'Virginia': 'VA',
    'Washington': 'WA',
    'West Virginia': 'WV',
    'Wisconsin': 'WI',
    'Wyoming': 'WY',
  };
  
  return stateMap[stateName] || '';
};

export default USAMap; 