import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { geoCentroid } from 'd3-geo';
import { Incident } from '../types';

// Fallback to the working states URL and add enhanced data
const STATES_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json';
const COUNTIES_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json';
const PLACES_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/places-10m.json';

// State centers for programmatic zoom
const STATE_CENTER: Record<string, [number, number]> = {
  AL: [-86.7911, 32.8067], AK: [-152.4044, 61.3707], AZ: [-111.4312, 33.7298], AR: [-92.3731, 34.9697],
  CA: [-119.6816, 36.1162], CO: [-105.3111, 39.0598], CT: [-72.677, 41.767], DE: [-75.5268, 39.1619],
  FL: [-81.5158, 27.6648], GA: [-83.6431, 32.1656], HI: [-155.6659, 19.8987], ID: [-114.742, 44.0682],
  IL: [-89.3985, 40.6331], IN: [-86.126, 40.2672], IA: [-93.0977, 41.878], KS: [-98.4842, 39.0119],
  KY: [-84.2700, 37.8393], LA: [-91.9623, 30.9843], ME: [-69.4455, 45.2538], MD: [-76.6413, 39.0458],
  MA: [-71.3824, 42.4072], MI: [-84.5361, 44.3148], MN: [-94.6859, 46.7296], MS: [-89.3985, 32.3547],
  MO: [-91.8318, 37.9643], MT: [-110.3626, 46.8797], NE: [-99.9018, 41.4925], NV: [-116.4194, 38.8026],
  NH: [-71.5724, 43.1939], NJ: [-74.4057, 40.0583], NM: [-105.8701, 34.5199], NY: [-75.4999, 43.0004],
  NC: [-79.0193, 35.7596], ND: [-101.0020, 47.5515], OH: [-82.9071, 40.4173], OK: [-97.5164, 35.4676],
  OR: [-120.5542, 43.8041], PA: [-77.1945, 41.2033], RI: [-71.4774, 41.5801], SC: [-81.1637, 33.8361],
  SD: [-99.9018, 43.9695], TN: [-86.5804, 35.5175], TX: [-99.9018, 31.9686], UT: [-111.0937, 39.32098],
  VT: [-72.5778, 44.5588], VA: [-78.6569, 37.4316], WA: [-120.7401, 47.7511], WV: [-80.4549, 38.5976],
  WI: [-89.6165, 43.7844], WY: [-107.2903, 43.0759], DC: [-77.0369, 38.9072]
};

const FIPS_TO_ABBR: Record<string, string> = {
  '01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL',
  '13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME',
  '24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH',
  '34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI',
  '45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'
};

type Props = {
  incidents: Incident[];
  loading: boolean;
  selectedState?: string;
  onSelectState?: (abbr: string) => void;
  onIncidentSelect?: (i: Incident) => void;
};

interface TopoData {
  states: any;
  counties: any;
  places: any;
}

const UsaMapView: React.FC<Props> = ({ incidents, loading, selectedState, onSelectState, onIncidentSelect }) => {
  const [center, setCenter] = useState<[number, number]>([-96, 38]);
  const [zoom, setZoom] = useState(1);
  const [topoData, setTopoData] = useState<TopoData | null>(null);
  const [hoveredIncident, setHoveredIncident] = useState<Incident | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  
  const mapRef = useRef<HTMLDivElement>(null);

  // Load TopoJSON data with fallback
  useEffect(() => {
    const loadTopoData = async () => {
      setDataLoading(true);
      try {
        // Start with states (guaranteed to work)
        const states = await fetch(STATES_URL).then(r => r.json());
        
        // Try to load additional data, but don't fail if they don't load
        let counties = null;
        let places = null;
        
        try {
          counties = await fetch(COUNTIES_URL).then(r => r.json());
        } catch (e) {
          console.warn('Counties data failed to load, continuing without it');
        }
        
        try {
          places = await fetch(PLACES_URL).then(r => r.json());
        } catch (e) {
          console.warn('Places data failed to load, continuing without it');
        }
        
        setTopoData({ states, counties, places });
      } catch (error) {
        console.error('Failed to load TopoJSON data:', error);
        // Fallback to just states if everything fails
        try {
          const states = await fetch(STATES_URL).then(r => r.json());
          setTopoData({ states, counties: null, places: null });
        } catch (fallbackError) {
          console.error('Even fallback failed:', fallbackError);
        }
      } finally {
        setDataLoading(false);
      }
    };
    loadTopoData();
  }, []);

  // Zoom when filter changes
  useEffect(() => {
    if (selectedState && STATE_CENTER[selectedState]) {
      setCenter(STATE_CENTER[selectedState]);
      setZoom(4);
    } else {
      setCenter([-96, 38]);
      setZoom(1);
    }
  }, [selectedState]);

  // Handle incident hover for tooltip
  const handleIncidentHover = useCallback((incident: Incident, event: React.MouseEvent) => {
    setHoveredIncident(incident);
    if (mapRef.current) {
      const rect = mapRef.current.getBoundingClientRect();
      setTooltipPosition({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top - 10
      });
    }
  }, []);

  const handleIncidentLeave = useCallback(() => {
    setHoveredIncident(null);
    setTooltipPosition(null);
  }, []);

  // Reset to national view
  const handleResetView = useCallback(() => {
    setCenter([-96, 38]);
    setZoom(1);
    if (onSelectState) onSelectState('');
  }, [onSelectState]);

  const markers = useMemo(() => incidents.map(i => ({
    key: i.id,
    coords: [i.lon, i.lat] as [number, number],
    size: Math.max(2, Math.min(10, (i.killed + i.injured) * 0.8 + 3)),
    incident: i
  })), [incidents]);

  if (loading || dataLoading || !topoData?.states) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-gray-500">Loading map data...</div>
      </div>
    );
  }

  const showCounties = zoom >= 2.2 && topoData.counties;
  const showCityDots = zoom >= 2.0 && topoData.places;
  const showCityLabels = zoom >= 3.0 && topoData.places;

  return (
    <div className="w-full h-full relative" ref={mapRef}>
      {/* All States Button */}
      <button
        onClick={handleResetView}
        className="absolute top-4 right-4 z-10 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
      >
        All States
      </button>

      <ComposableMap 
        projection="geoAlbersUsa" 
        width={980} 
        height={480} 
        style={{ width: '100%', height: '100%' }}
      >
        <ZoomableGroup center={center} zoom={zoom} minZoom={1} maxZoom={8}>
          {/* States Layer (Base) */}
          <Geographies geography={topoData.states}>
            {({ geographies }) => (
              <>
                {geographies.map(geo => {
                  const abbr = FIPS_TO_ABBR[String(geo.id)];
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        const [lng, lat] = geoCentroid(geo);
                        setCenter([lng, lat]);
                        setZoom(4);
                        if (abbr && onSelectState) onSelectState(abbr);
                      }}
                      style={{
                        default: { 
                          fill: 'rgba(0,0,0,0.04)', 
                          stroke: 'rgba(17,24,39,0.35)', 
                          strokeWidth: 0.75, 
                          outline: 'none' 
                        },
                        hover: { 
                          fill: 'rgba(0,0,0,0.08)', 
                          stroke: 'rgba(17,24,39,0.55)', 
                          strokeWidth: 1, 
                          outline: 'none' 
                        },
                        pressed: { 
                          fill: 'rgba(0,0,0,0.12)', 
                          stroke: 'rgba(17,24,39,0.7)', 
                          strokeWidth: 1, 
                          outline: 'none' 
                        }
                      }}
                    />
                  );
                })}
              </>
            )}
          </Geographies>

          {/* Counties Layer (Zoomed in) */}
          {showCounties && (
            <Geographies geography={topoData.counties}>
              {({ geographies }) => (
                <>
                  {geographies.map(geo => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      style={{
                        default: { 
                          fill: 'none', 
                          stroke: '#D6DADF', 
                          strokeWidth: Math.max(0.5, 1 / Math.sqrt(zoom)), 
                          outline: 'none',
                          opacity: 0.6
                        },
                        hover: { 
                          fill: 'none', 
                          stroke: '#D6DADF', 
                          strokeWidth: Math.max(0.5, 1 / Math.sqrt(zoom)), 
                          outline: 'none',
                          opacity: 0.8
                        }
                      }}
                    />
                  ))}
                </>
              )}
            </Geographies>
          )}

          {/* City Dots Layer */}
          {showCityDots && (
            <g>
              {topoData.places.features.slice(0, 200).map((place: any, index: number) => (
                <circle
                  key={`city-${index}`}
                  cx={place.geometry.coordinates[0]}
                  cy={place.geometry.coordinates[1]}
                  r={Math.max(2, Math.min(5, 2 * Math.sqrt(zoom)))}
                  fill="#7f8a9a"
                  opacity={0.7}
                />
              ))}
            </g>
          )}

          {/* City Labels Layer */}
          {showCityLabels && (
            <g>
              {topoData.places.features
                .slice(0, 40)
                .sort((a: any, b: any) => (b.properties?.population || 0) - (a.properties?.population || 0))
                .map((place: any, index: number) => (
                  <text
                    key={`label-${index}`}
                    x={place.geometry.coordinates[0]}
                    y={place.geometry.coordinates[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{
                      fontSize: Math.max(11, Math.min(13, 11 * zoom / 3)),
                      fontWeight: 500,
                      fill: '#657085',
                      paintOrder: 'stroke',
                      stroke: '#fff',
                      strokeWidth: 3,
                      pointerEvents: 'none'
                    }}
                  >
                    {place.properties.name}
                  </text>
                ))}
            </g>
          )}

          {/* Incident Markers (Top Layer) */}
          {markers.map(m => (
            <Marker 
              key={m.key} 
              coordinates={m.coords}
              onMouseEnter={(e) => handleIncidentHover(m.incident, e)}
              onMouseLeave={handleIncidentLeave}
              onClick={() => onIncidentSelect?.(m.incident)}
            >
              <circle 
                r={m.size} 
                fill="rgba(239,68,68,.9)" 
                stroke="rgba(255,255,255,.8)" 
                strokeWidth={0.6} 
              />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>

      {/* Incident Tooltip */}
      {hoveredIncident && tooltipPosition && (
        <div
          className="absolute z-20 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-3 border border-gray-200 pointer-events-none"
          style={{
            left: tooltipPosition.x + 10,
            top: tooltipPosition.y - 10,
            transform: 'translateY(-100%)'
          }}
        >
          <div className="text-sm font-medium text-gray-900 mb-1">
            {hoveredIncident.date}
          </div>
          <div className="text-xs text-gray-600 mb-1">
            {hoveredIncident.school_name || 'School incident'}
          </div>
          <div className="text-xs text-gray-600 mb-1">
            {hoveredIncident.state}
          </div>
          <div className="text-xs text-red-600 font-medium">
            {hoveredIncident.killed} killed, {hoveredIncident.injured} injured
          </div>
        </div>
      )}
    </div>
  );
};

export default UsaMapView; 