import React from 'react';
import { IncidentSummary } from '../types';

interface KPICardsProps {
  summary: IncidentSummary;
  loading: boolean;
}

const KPICards: React.FC<KPICardsProps> = ({ summary, loading }) => {
  const cards = [
    {
      title: 'Total Incidents',
      value: summary.total_incidents,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      gradient: 'gradient-blue',
      iconColor: 'text-blue-400',
    },
    {
      title: 'Lives Lost',
      value: summary.total_killed,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      gradient: 'gradient-red',
      iconColor: 'text-red-400',
    },
    {
      title: 'People Injured',
      value: summary.total_injured,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      gradient: 'gradient-orange',
      iconColor: 'text-orange-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4">
      {cards.map((card) => (
        <div key={card.title} className="glass-card kpi-card p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="stat-label">{card.title}</p>
              <div className="mt-2">
                {loading ? (
                  <div className="loading-pulse">
                    <div className="h-8 bg-gray-600 rounded w-16"></div>
                  </div>
                ) : (
                  <p className="stat-number text-2xl">
                    {card.value.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div className={`p-3 rounded-xl ${card.gradient} glow-purple`}>
              <div className={card.iconColor}>
                {card.icon}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KPICards; 