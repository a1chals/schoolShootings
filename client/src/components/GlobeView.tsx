import React, { useEffect, useRef, useState } from 'react';
import Globe from 'globe.gl';
import * as THREE from 'three';
import bbox from '@turf/bbox';
import center from '@turf/center';
import { Incident } from '../types';

interface GlobeViewProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

interface GlobePoint {
  lat: number;
  lng: number;
  size: number;
  color: string;
  incident: Incident;
}

// US State coordinates for zooming
const stateCoordinates: { [key: string]: { lat: number; lng: number } } = {
  'AL': { lat: 32.806671, lng: -86.791130 },
  'AK': { lat: 61.570716, lng: -152.404419 },
  'AZ': { lat: 33.729759, lng: -111.431221 },
  'AR': { lat: 34.969704, lng: -92.373123 },
  'CA': { lat: 36.116203, lng: -119.681564 },
  'CO': { lat: 39.059811, lng: -105.311104 },
  'CT': { lat: 41.767, lng: -72.677 },
  'DE': { lat: 39.161921, lng: -75.526755 },
  'FL': { lat: 27.4518, lng: -82.4572 },
  'GA': { lat: 32.9866, lng: -83.6487 },
  'HI': { lat: 21.1098, lng: -157.5311 },
  'ID': { lat: 44.2394, lng: -114.5103 },
  'IL': { lat: 40.3363, lng: -89.0022 },
  'IN': { lat: 39.8647, lng: -86.2604 },
  'IA': { lat: 42.0046, lng: -93.214 },
  'KS': { lat: 38.5111, lng: -96.8005 },
  'KY': { lat: 37.669, lng: -84.6514 },
  'LA': { lat: 31.1801, lng: -91.8749 },
  'ME': { lat: 45.367584, lng: -68.972168 },
  'MD': { lat: 39.0724, lng: -76.7902 },
  'MA': { lat: 42.2373, lng: -71.5314 },
  'MI': { lat: 43.3266, lng: -84.5361 },
  'MN': { lat: 45.7326, lng: -93.9196 },
  'MS': { lat: 32.7673, lng: -89.6812 },
  'MO': { lat: 38.4623, lng: -92.302 },
  'MT': { lat: 47.0527, lng: -110.2148 },
  'NE': { lat: 41.1289, lng: -98.2883 },
  'NV': { lat: 39.161921, lng: -117.1611 },
  'NH': { lat: 43.4108, lng: -71.5653 },
  'NJ': { lat: 40.314, lng: -74.5089 },
  'NM': { lat: 34.8375, lng: -106.2371 },
  'NY': { lat: 42.1497, lng: -74.9384 },
  'NC': { lat: 35.771, lng: -78.638 },
  'ND': { lat: 47.5362, lng: -99.793 },
  'OH': { lat: 40.3963, lng: -82.7755 },
  'OK': { lat: 35.5376, lng: -96.9247 },
  'OR': { lat: 44.931109, lng: -123.029159 },
  'PA': { lat: 40.269789, lng: -76.875613 },
  'RI': { lat: 41.82355, lng: -71.422132 },
  'SC': { lat: 33.836082, lng: -81.163727 },
  'SD': { lat: 44.299782, lng: -99.438828 },
  'TN': { lat: 35.771, lng: -86.25 },
  'TX': { lat: 31.106, lng: -97.6475 },
  'UT': { lat: 39.161921, lng: -111.892622 },
  'VT': { lat: 44.26639, lng: -72.580536 },
  'VA': { lat: 37.54, lng: -78.86 },
  'WA': { lat: 47.042418, lng: -122.893077 },
  'WV': { lat: 38.349497, lng: -81.633294 },
  'WI': { lat: 44.95, lng: -89.5 },
  'WY': { lat: 42.7475, lng: -107.2085 }
};

const GlobeView: React.FC<GlobeViewProps> = ({ incidents, loading, onIncidentSelect, selectedState, onSelectState }) => {
  const globeRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; incident: Incident } | null>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [statesData, setStatesData] = useState<any[]>([]);
  const [hoverState, setHoverState] = useState<string | null>(null);

  // Check WebGL support
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }
    } catch (e) {
      setWebGLSupported(false);
    }
  }, []);

  // Initialize globe
  useEffect(() => {
    if (!globeRef.current || !webGLSupported) return;

    // Clean up previous instance
    if (globeInstanceRef.current) {
      globeInstanceRef.current._destructor();
    }

    const globe = new Globe(globeRef.current)
      .globeImageUrl('') // Remove globe texture
      .bumpImageUrl('')  // Remove bump map
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png') // Keep background for context
      .showGlobe(false)    // Hide the globe sphere
      .showAtmosphere(false) // Remove atmosphere
      .enablePointerInteraction(true);

    // USA Center coordinates for flat view
    const USA_CENTER = { lat: 39.8283, lng: -98.5795, altitude: 1.0 };
    globe.pointOfView(USA_CENTER, 0);

    // Configure controls for flat USA view
    const controls = globe.controls();
    controls.autoRotate = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.enableZoom = true;
    controls.minDistance = 0.5;  // Allow closer zoom
    controls.maxDistance = 3.0;  // Limit zoom out
    
    // Lock view to USA area
    controls.minAzimuthAngle = THREE.MathUtils.degToRad(-180);
    controls.maxAzimuthAngle = THREE.MathUtils.degToRad(-60);
    controls.minPolarAngle = THREE.MathUtils.degToRad(10);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(90);

    // Configure points
    globe
      .pointsData([])
      .pointAltitude(0.01)
      .pointRadius('size')
      .pointColor('color')
      .pointsMerge(true)
      .pointsTransitionDuration(1000);

    // Configure polygons for US states
    globe
      .polygonsData([])
      .polygonCapColor(() => 'rgba(255,255,255,0.8)')
      .polygonSideColor(() => 'rgba(200,200,200,0.6)')
      .polygonStrokeColor(() => 'rgba(50,50,50,1.0)')
      .polygonAltitude(() => 0.01)
      .polygonLabel((f: any) => f.properties?.name || '');

    // Add hover and click interactions for points
    globe
      .onPointHover((point: any, prevPoint: any) => {
        if (point) {
          const globePoint = point as GlobePoint;
          setTooltip({
            x: 0, // Will be set by mouse position
            y: 0,
            incident: globePoint.incident
          });
          globeRef.current!.style.cursor = 'pointer';
        } else {
          setTooltip(null);
          globeRef.current!.style.cursor = 'grab';
        }
      })
      .onPointClick((point: any) => {
        if (point && onIncidentSelect) {
          const globePoint = point as GlobePoint;
          onIncidentSelect(globePoint.incident);
          
          // Zoom to point
          const coords = { lat: globePoint.lat, lng: globePoint.lng, altitude: 0.5 };
          globe.pointOfView(coords, 1000);
        }
      })
      // Add polygon interactions
      .onPolygonHover((polygon: any) => {
        setHoverState(polygon?.properties?.stusps ?? null);
      })
      .onPolygonClick((polygon: any) => {
        if (polygon && polygon.geometry) {
          // Compute centroid and zoom in for flat view
          const polygonBbox = bbox(polygon);
          const polygonCenter = center(polygon);
          const [minLng, minLat, maxLng, maxLat] = polygonBbox;
          const span = Math.max(Math.abs(maxLat - minLat), Math.abs(maxLng - minLng));
          const altitude = THREE.MathUtils.clamp(span / 4, 0.3, 0.8); // Closer zoom for flat view
          
          globe.pointOfView({
            lat: polygonCenter.geometry.coordinates[1],
            lng: polygonCenter.geometry.coordinates[0],
            altitude
          }, 900);
          
          // Sync with existing UI filter
          if (onSelectState && polygon.properties?.stusps) {
            onSelectState(polygon.properties.stusps);
          }
        }
      });

    globeInstanceRef.current = globe;

    // Handle resize
    const handleResize = () => {
      if (globeInstanceRef.current && globeRef.current) {
        globeInstanceRef.current
          .width(globeRef.current.clientWidth)
          .height(globeRef.current.clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (globeInstanceRef.current) {
        globeInstanceRef.current._destructor();
      }
    };
  }, [webGLSupported, onIncidentSelect, onSelectState]);

  // Load US states data
  useEffect(() => {
    const loadStatesData = async () => {
      try {
        console.log('Loading US states data...');
        const response = await fetch('/data/us-states.geo.json');
        const data = await response.json();
        console.log('Loaded states data:', data.features?.length, 'states');
        setStatesData(data.features || []);
      } catch (error) {
        console.error('Failed to load US states data:', error);
      }
    };

    loadStatesData();
  }, []);

  // Update polygons when states data changes
  useEffect(() => {
    if (globeInstanceRef.current && statesData.length > 0) {
      console.log('Setting polygons data with', statesData.length, 'states');
      globeInstanceRef.current.polygonsData(statesData);
    }
  }, [statesData]);

  // Update points when incidents change
  useEffect(() => {
    if (!globeInstanceRef.current || !incidents.length) return;

    const points: GlobePoint[] = incidents.map(incident => {
      const casualties = (incident.killed || 0) + (incident.injured || 0);
      const size = Math.max(0.3, Math.min(2, casualties * 0.3));
      
      let color = '#3b82f6'; // Blue for low casualties
      if (casualties > 10) color = '#ef4444'; // Red for high casualties
      else if (casualties > 5) color = '#f59e0b'; // Orange for medium casualties

      return {
        lat: incident.lat,
        lng: incident.lon,
        size,
        color,
        incident
      };
    });

    globeInstanceRef.current.pointsData(points);
  }, [incidents]);

  // Handle state selection zoom
  useEffect(() => {
    if (!globeInstanceRef.current) return;

    if (selectedState && stateCoordinates[selectedState]) {
      const coords = stateCoordinates[selectedState];
      globeInstanceRef.current.pointOfView({
        lat: coords.lat,
        lng: coords.lng,
        altitude: 0.4  // Closer zoom for flat view
      }, 1500);
    } else {
      // Return to US overview
      const USA_CENTER = { lat: 39.8283, lng: -98.5795, altitude: 1.0 };
      globeInstanceRef.current.pointOfView(USA_CENTER, 1500);
    }
  }, [selectedState]);

  // Handle mouse move for tooltip positioning
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (tooltip && globeRef.current) {
        const rect = globeRef.current.getBoundingClientRect();
        setTooltip(prev => prev ? {
          ...prev,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        } : null);
      }
    };

    if (tooltip) {
      document.addEventListener('mousemove', handleMouseMove);
      return () => document.removeEventListener('mousemove', handleMouseMove);
    }
  }, [tooltip]);

  if (!webGLSupported) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100 rounded-2xl">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🌍</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">WebGL Not Supported</h3>
          <p className="text-gray-500 text-sm">
            Your browser doesn't support WebGL. Please use a modern browser to view the 3D globe.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={globeRef} className="w-full h-full" />
      
      {loading && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-sm text-gray-600">Loading globe...</span>
          </div>
        </div>
      )}

      {tooltip && (
        <div
          className="absolute z-50 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-none border border-white/50"
          style={{
            left: tooltip.x + 10,
            top: tooltip.y - 10,
            transform: 'translateY(-100%)'
          }}
        >
          <div className="text-sm">
            <div className="font-semibold text-gray-800">{tooltip.incident.city}, {tooltip.incident.state}</div>
            <div className="text-gray-600 text-xs mt-1">{tooltip.incident.date}</div>
            <div className="flex space-x-4 text-xs mt-2">
              <span className="text-red-600">Killed: {tooltip.incident.killed || 0}</span>
              <span className="text-orange-600">Injured: {tooltip.incident.injured || 0}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobeView; 