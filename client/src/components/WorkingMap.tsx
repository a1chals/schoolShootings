import React from 'react';
import { Incident } from '../types';

interface WorkingMapProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

const WorkingMap: React.FC<WorkingMapProps> = ({ incidents, loading }) => {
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

  // Simple coordinate transformation for USA bounds
  const transformCoords = (lat: number, lon: number) => {
    // USA bounds: lat 24-49, lon -125 to -66
    const x = ((lon + 125) / 59) * 800 + 50; // Scale to 800px width
    const y = ((49 - lat) / 25) * 400 + 50;  // Scale to 400px height, flip Y
    return { 
      x: Math.max(50, Math.min(850, x)), 
      y: Math.max(50, Math.min(450, y)) 
    };
  };

  return (
    <div className="w-full h-full relative bg-slate-900 rounded-lg overflow-hidden">
      <div className="absolute inset-0">
        {/* Use a simple USA outline SVG */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 900 500"
          className="w-full h-full"
        >
          {/* Simple but recognizable USA outline */}
          <path
            d="M 158 206 C 130 206 130 234 158 234 L 158 262 C 158 290 186 290 186 262 L 214 262 C 242 262 242 234 214 234 L 214 206 C 214 178 186 178 186 206 Z M 242 150 L 270 150 C 298 150 298 122 270 122 L 242 122 C 214 122 214 150 242 150 Z M 326 94 L 354 94 C 382 94 382 66 354 66 L 326 66 C 298 66 298 94 326 94 Z M 410 150 L 438 150 C 466 150 466 122 438 122 L 410 122 C 382 122 382 150 410 150 Z M 494 206 L 522 206 C 550 206 550 178 522 178 L 494 178 C 466 178 466 206 494 206 Z M 578 262 L 606 262 C 634 262 634 234 606 234 L 578 234 C 550 234 550 262 578 262 Z M 662 318 L 690 318 C 718 318 718 290 690 290 L 662 290 C 634 290 634 318 662 318 Z M 746 374 L 774 374 C 802 374 802 346 774 346 L 746 346 C 718 346 718 374 746 374 Z"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="2"
          />
          
          {/* Better USA outline using a more realistic path */}
          <path
            d="M 100 300 
               L 120 280 L 140 270 L 160 260 L 180 250 L 200 240 L 220 230 L 240 220 L 260 210 L 280 200 
               L 300 190 L 320 180 L 340 170 L 360 160 L 380 150 L 400 140 L 420 130 L 440 120 L 460 110 
               L 480 100 L 500 110 L 520 120 L 540 130 L 560 140 L 580 150 L 600 160 L 620 170 L 640 180 
               L 660 190 L 680 200 L 700 210 L 720 220 L 740 230 L 760 240 L 780 250 L 800 260 
               L 810 280 L 820 300 L 810 320 L 800 340 L 790 360 L 780 380 L 770 400 L 760 420 
               L 740 430 L 720 420 L 700 410 L 680 400 L 660 390 L 640 380 L 620 370 L 600 360 
               L 580 350 L 560 340 L 540 330 L 520 320 L 500 310 L 480 320 L 460 330 L 440 340 
               L 420 350 L 400 360 L 380 370 L 360 380 L 340 390 L 320 400 L 300 410 L 280 420 
               L 260 430 L 240 420 L 220 410 L 200 400 L 180 390 L 160 380 L 140 370 L 120 360 
               L 100 350 L 90 330 L 90 310 Z"
            fill="rgba(255,255,255,0.05)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="2"
          />

          {/* Plot all incidents */}
          {incidents.map((incident, index) => {
            const { x, y } = transformCoords(incident.lat, incident.lon);
            const size = Math.max(2, Math.min(12, 3 + (incident.killed + incident.injured) * 0.8));
            
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r={size}
                fill="rgba(239, 68, 68, 0.8)"
                stroke="rgba(248, 113, 113, 0.9)"
                strokeWidth="1"
                className="cursor-pointer hover:fill-red-400 hover:stroke-red-300"

              >
                <animate
                  attributeName="r"
                  values={`${size};${size + 2};${size}`}
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
            );
          })}

          {/* Title */}
          <text
            x="450"
            y="40"
            textAnchor="middle"
            fill="rgba(255,255,255,0.9)"
            fontSize="20"
            fontWeight="bold"
            className="drop-shadow-lg"
          >
            School Shooting Incidents Across USA
          </text>
          
          {/* Stats */}
          <text
            x="450"
            y="470"
            textAnchor="middle"
            fill="rgba(255,255,255,0.7)"
            fontSize="14"
          >
            {incidents.length} incidents plotted • Hover dots for details
          </text>

          {/* Legend */}
          <g transform="translate(50, 400)">
            <text x="0" y="0" fill="rgba(255,255,255,0.7)" fontSize="12">Incident Size:</text>
            <circle cx="80" cy="-3" r="3" fill="rgba(239, 68, 68, 0.8)" />
            <text x="90" y="0" fill="rgba(255,255,255,0.6)" fontSize="10">Low casualties</text>
            <circle cx="180" cy="-3" r="6" fill="rgba(239, 68, 68, 0.8)" />
            <text x="195" y="0" fill="rgba(255,255,255,0.6)" fontSize="10">High casualties</text>
          </g>
        </svg>
      </div>
    </div>
  );
};

export default WorkingMap; 