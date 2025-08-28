import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import { Incident } from '../types';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  incidents: Incident[];
  loading: boolean;
}

const Map: React.FC<MapProps> = ({ incidents, loading }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerClusterRef = useRef<L.MarkerClusterGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    mapInstanceRef.current = L.map(mapRef.current, {
      center: [39.8283, -98.5795], // Center of USA
      zoom: 4,
      zoomControl: true,
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(mapInstanceRef.current);

    // Initialize marker cluster group
    markerClusterRef.current = L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 50,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        let className = 'marker-cluster-small';
        
        if (count > 100) {
          className = 'marker-cluster-large';
        } else if (count > 20) {
          className = 'marker-cluster-medium';
        }

        return L.divIcon({
          html: `<div><span>${count}</span></div>`,
          className: `marker-cluster ${className}`,
          iconSize: L.point(40, 40),
        });
      },
    });

    mapInstanceRef.current.addLayer(markerClusterRef.current);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !markerClusterRef.current) return;

    // Clear existing markers
    markerClusterRef.current.clearLayers();

    if (incidents.length === 0) return;

    // Add new markers
    const markers = incidents.map(incident => {
      const marker = L.marker([incident.lat, incident.lon]);
      
      const popupContent = `
        <div class="p-2">
          <h3 class="font-semibold text-sm mb-2">${incident.city}, ${incident.state}</h3>
          <div class="text-xs space-y-1">
            <div><strong>Date:</strong> ${incident.date}</div>
            <div><strong>County:</strong> ${incident.county}</div>
            ${incident.killed > 0 ? `<div><strong>Killed:</strong> ${incident.killed}</div>` : ''}
            ${incident.injured > 0 ? `<div><strong>Injured:</strong> ${incident.injured}</div>` : ''}
            ${incident.source ? `<div><strong>Source:</strong> ${incident.source}</div>` : ''}
            ${incident.notes ? `<div><strong>Notes:</strong> ${incident.notes}</div>` : ''}
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup'
      });

      return marker;
    });

    markerClusterRef.current.addLayers(markers);

    // Fit map to markers if there are incidents
    if (incidents.length > 0) {
      const group = new L.FeatureGroup(markers);
      mapInstanceRef.current.fitBounds(group.getBounds(), {
        padding: [20, 20],
        maxZoom: 10
      });
    }
  }, [incidents]);

  return (
    <div className="relative w-full h-full">
      <div 
        ref={mapRef} 
        className="leaflet-container"
        style={{ 
          height: '100%', 
          width: '100%',
          background: 'var(--bg-tertiary)'
        }}
      />
      
      {loading && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            <span className="text-sm text-white">Loading map...</span>
          </div>
        </div>
      )}

      {!loading && incidents.length === 0 && (
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 text-gray-300 mb-2">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <p className="text-sm text-gray-300">No incidents to display</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Map; 