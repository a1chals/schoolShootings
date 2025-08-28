import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface KpiCardProps {
  title: string;
  value: number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  sparklineData?: number[];
  color?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ 
  title, 
  value, 
  change, 
  changeType = 'increase',
  sparklineData = [],
  color = '#3b82f6'
}) => {
  // Generate sample sparkline data if none provided
  const chartData = sparklineData.length > 0 
    ? sparklineData.map((val, idx) => ({ value: val, index: idx }))
    : Array.from({ length: 20 }, (_, i) => ({ 
        value: Math.random() * 100 + 50, 
        index: i 
      }));

  const formatValue = (val: number) => {
    if (val >= 1000) {
      return (val / 1000).toFixed(1) + 'k';
    }
    return val.toLocaleString();
  };

  return (
    <div className="kpi-card">
      <div className="kpi-header">
        <h3 className="kpi-title">{title}</h3>
        {change !== undefined && (
          <div className={`kpi-change ${changeType}`}>
            <span className="kpi-change-icon">
              {changeType === 'increase' ? '↗' : '↘'}
            </span>
            <span className="kpi-change-value">
              {Math.abs(change)}%
            </span>
          </div>
        )}
      </div>
      
      <div className="kpi-value">
        {formatValue(value)}
      </div>
      
      <div className="kpi-sparkline">
        <ResponsiveContainer width="100%" height={40}>
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={color}
              strokeWidth={2}
              dot={false}
              strokeOpacity={0.8}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default KpiCard; 