// src/components/Sidebar.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import '../style/sidebar.css';

interface SidebarProps {
  collapsed: boolean;
  activeMenu?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, activeMenu = 'home' }) => {
  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-content">
        <div className="menu-section">
          <Link
            to="/"
            className={`menu-item ${activeMenu === 'home' ? 'active' : ''}`}
            title="Home"
          >
             {collapsed ? '' : 'Home'}
          </Link>

          <Link
            to="/koleksi"
            className={`menu-item ${activeMenu === 'koleksi' ? 'active' : ''}`}
            title="Koleksi"
          >
            {collapsed ? '' : 'Koleksi'}
          </Link>
        </div>

        {!collapsed && (
          <>
          </>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
