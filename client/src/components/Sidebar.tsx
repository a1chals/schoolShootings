import React from 'react';
import { Home, Grid3X3, Sliders, Globe, Settings, Download, Info } from 'lucide-react';

interface SidebarProps {
  onExportData: () => void;
  onShowAbout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onExportData, onShowAbout }) => {
  const navItems = [
    { icon: Home, label: 'Home', active: true },
    { icon: Grid3X3, label: 'Grid' },
    { icon: Sliders, label: 'Filters' },
    { icon: Globe, label: 'Map', active: false },
    { icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="sidebar-rail">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-container">
          ⚠️
        </div>
      </div>

      {/* Navigation */}
      <div className="nav-rail">
        {navItems.map((item, index) => (
          <button
            key={index}
            className={`nav-rail-item ${item.active ? 'active' : ''}`}
            title={item.label}
          >
            <item.icon size={20} />
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="nav-rail-actions">
        <button
          onClick={onExportData}
          className="nav-rail-item"
          title="Export Data"
        >
          <Download size={20} />
        </button>
        
        <button
          onClick={onShowAbout}
          className="nav-rail-item"
          title="About Data"
        >
          <Info size={20} />
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 