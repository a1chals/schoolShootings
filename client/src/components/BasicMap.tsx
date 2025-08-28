import React from 'react';
import { Incident } from '../types';

interface BasicMapProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

const BasicMap: React.FC<BasicMapProps> = ({ incidents, loading }) => {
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

  // Transform coordinates to fit in a 800x400 container
  const transformCoords = (lat: number, lon: number) => {
    // USA approximate bounds: lat 24.396308 to 49.384358, lon -125.0 to -66.93457
    const x = ((lon + 125) / 58.07) * 800;
    const y = ((49.38 - lat) / 24.99) * 400;
    return { 
      x: Math.max(0, Math.min(800, x)), 
      y: Math.max(0, Math.min(400, y)) 
    };
  };

  return (
    <div className="w-full h-full bg-slate-900 rounded-lg p-4">
      <h2 className="text-white text-xl font-bold mb-4 text-center">
        School Shooting Incidents Across USA
      </h2>
      
      <div className="relative w-full h-96 bg-slate-800 rounded border-2 border-slate-600">
        {/* Simple USA outline using CSS */}
        <div 
          className="absolute border-2 border-white rounded-lg opacity-30"
          style={{
            left: '10%',
            top: '20%',
            width: '80%',
            height: '60%',
            borderRadius: '20px 40px 20px 10px'
          }}
        />
        
        {/* Add some basic geographic features */}
        <div 
          className="absolute border border-white opacity-20"
          style={{
            left: '15%',
            top: '25%',
            width: '15%',
            height: '25%',
            borderRadius: '10px'
          }}
          title="California"
        />
        
        <div 
          className="absolute border border-white opacity-20"
          style={{
            left: '40%',
            top: '50%',
            width: '20%',
            height: '25%',
            borderRadius: '5px'
          }}
          title="Texas"
        />
        
        <div 
          className="absolute border border-white opacity-20"
          style={{
            left: '75%',
            top: '70%',
            width: '12%',
            height: '15%',
            borderRadius: '0 10px 10px 0'
          }}
          title="Florida"
        />

        {/* Plot incidents */}
        {incidents.map((incident, index) => {
          const { x, y } = transformCoords(incident.lat, incident.lon);
          const size = Math.max(4, Math.min(16, 4 + (incident.killed + incident.injured) * 1.5));
          
          return (
            <div
              key={index}
              className="absolute bg-red-500 rounded-full opacity-80 hover:opacity-100 cursor-pointer animate-pulse"
              style={{
                left: `${(x / 800) * 100}%`,
                top: `${(y / 400) * 100}%`,
                width: `${size}px`,
                height: `${size}px`,
                transform: 'translate(-50%, -50%)'
              }}
              title={`${incident.city}, ${incident.state} - ${incident.killed} killed, ${incident.injured} injured`}
            />
          );
        })}
      </div>
      
      <div className="mt-4 text-center">
        <p className="text-white text-sm">
          {incidents.length} incidents plotted • Red dots show school shooting locations
        </p>
        <div className="flex justify-center items-center mt-2 space-x-4">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
            <span className="text-xs text-gray-300">Low casualties</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
            <span className="text-xs text-gray-300">High casualties</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicMap; 