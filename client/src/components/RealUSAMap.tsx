import React from 'react';
import { Incident } from '../types';

interface RealUSAMapProps {
  incidents: Incident[];
  loading: boolean;
  onIncidentSelect?: (incident: Incident) => void;
  selectedState?: string;
  onSelectState?: (state: string) => void;
}

const RealUSAMap: React.FC<RealUSAMapProps> = ({ incidents, loading, onSelectState }) => {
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

  // Transform lat/lon to SVG coordinates (Albers USA projection approximation)
  const projectCoordinates = (lat: number, lon: number) => {
    // Simple approximation of Albers USA projection
    const x = (lon + 125) * 8.5; // Scale longitude
    const y = (50 - lat) * 9.5;   // Scale latitude (inverted)
    return { x: Math.max(0, Math.min(950, x)), y: Math.max(0, Math.min(500, y)) };
  };

  const handleStateClick = (stateCode: string) => {
    if (onSelectState) {
      onSelectState(stateCode);
    }
  };

  return (
    <div className="w-full h-full relative bg-slate-900 rounded-lg overflow-hidden">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 950 500"
        className="w-full h-full"
      >
        {/* USA States - simplified but recognizable outlines */}
        <g fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.3)" strokeWidth="1">
          
          {/* California */}
          <path
            d="M 50 150 L 50 350 L 120 400 L 150 380 L 180 350 L 160 300 L 140 250 L 120 200 L 100 150 Z"
            onClick={() => handleStateClick('CA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Texas */}
          <path
            d="M 350 250 L 450 250 L 480 300 L 470 400 L 400 420 L 350 400 L 320 350 L 330 300 Z"
            onClick={() => handleStateClick('TX')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Florida */}
          <path
            d="M 650 350 L 750 360 L 780 380 L 770 400 L 720 390 L 680 380 L 650 370 Z"
            onClick={() => handleStateClick('FL')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* New York */}
          <path
            d="M 700 120 L 780 130 L 790 150 L 780 170 L 750 160 L 720 150 L 700 140 Z"
            onClick={() => handleStateClick('NY')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Illinois */}
          <path
            d="M 550 180 L 580 180 L 590 220 L 580 260 L 550 250 L 540 210 Z"
            onClick={() => handleStateClick('IL')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Pennsylvania */}
          <path
            d="M 680 150 L 750 160 L 760 180 L 750 200 L 680 190 L 670 170 Z"
            onClick={() => handleStateClick('PA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Ohio */}
          <path
            d="M 620 170 L 670 180 L 680 200 L 670 220 L 620 210 L 610 190 Z"
            onClick={() => handleStateClick('OH')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Georgia */}
          <path
            d="M 640 280 L 680 290 L 690 320 L 680 350 L 640 340 L 630 310 Z"
            onClick={() => handleStateClick('GA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* North Carolina */}
          <path
            d="M 650 250 L 720 260 L 730 280 L 720 300 L 650 290 L 640 270 Z"
            onClick={() => handleStateClick('NC')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Michigan */}
          <path
            d="M 580 140 L 620 150 L 630 170 L 620 190 L 580 180 L 570 160 Z"
            onClick={() => handleStateClick('MI')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Virginia */}
          <path
            d="M 680 220 L 730 230 L 740 250 L 730 270 L 680 260 L 670 240 Z"
            onClick={() => handleStateClick('VA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Washington */}
          <path
            d="M 100 50 L 180 60 L 190 80 L 180 100 L 100 90 L 90 70 Z"
            onClick={() => handleStateClick('WA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Arizona */}
          <path
            d="M 200 280 L 280 290 L 290 330 L 280 370 L 200 360 L 190 320 Z"
            onClick={() => handleStateClick('AZ')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Nevada */}
          <path
            d="M 150 200 L 200 210 L 210 280 L 200 320 L 150 310 L 140 250 Z"
            onClick={() => handleStateClick('NV')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Colorado */}
          <path
            d="M 280 200 L 350 210 L 360 250 L 350 290 L 280 280 L 270 240 Z"
            onClick={() => handleStateClick('CO')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* More simplified state shapes... */}
          {/* Adding more major states for better coverage */}
          
          {/* Louisiana */}
          <path
            d="M 450 350 L 500 360 L 510 390 L 500 410 L 450 400 L 440 380 Z"
            onClick={() => handleStateClick('LA')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Tennessee */}
          <path
            d="M 550 250 L 640 260 L 650 280 L 640 300 L 550 290 L 540 270 Z"
            onClick={() => handleStateClick('TN')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Kentucky */}
          <path
            d="M 580 220 L 650 230 L 660 250 L 650 270 L 580 260 L 570 240 Z"
            onClick={() => handleStateClick('KY')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* Alabama */}
          <path
            d="M 580 300 L 620 310 L 630 340 L 620 370 L 580 360 L 570 330 Z"
            onClick={() => handleStateClick('AL')}
            className="cursor-pointer hover:fill-white/10"
          />
          
          {/* South Carolina */}
          <path
            d="M 680 300 L 720 310 L 730 330 L 720 350 L 680 340 L 670 320 Z"
            onClick={() => handleStateClick('SC')}
            className="cursor-pointer hover:fill-white/10"
          />
          
        </g>

        {/* Plot incidents as circles */}
        {incidents.map((incident, index) => {
          const { x, y } = projectCoordinates(incident.lat, incident.lon);
          const size = Math.max(2, Math.min(8, 2 + (incident.killed + incident.injured) * 0.5));
          
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={size}
              fill="rgba(239, 68, 68, 0.8)"
              stroke="rgba(248, 113, 113, 0.9)"
              strokeWidth="0.5"
              className="cursor-pointer hover:fill-red-400"
            />
          );
        })}

        {/* Title */}
        <text
          x="475"
          y="30"
          textAnchor="middle"
          fill="rgba(255,255,255,0.8)"
          fontSize="18"
          fontWeight="bold"
        >
          School Shooting Incidents Across USA
        </text>
        
        {/* Stats */}
        <text
          x="475"
          y="480"
          textAnchor="middle"
          fill="rgba(255,255,255,0.6)"
          fontSize="14"
        >
          {incidents.length} incidents plotted • Click states to filter
        </text>
      </svg>
    </div>
  );
};

export default RealUSAMap; 