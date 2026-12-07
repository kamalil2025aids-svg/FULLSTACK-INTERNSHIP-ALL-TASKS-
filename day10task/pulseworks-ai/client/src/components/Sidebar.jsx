import { BarChart2, CheckSquare, Settings, Shield } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'Tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'Analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'Settings', label: 'Settings', icon: Settings },
  { id: 'Admin', label: 'Admin', icon: Shield },
];

function Sidebar({ activeTab, onSelectTab }) {
  return (
    <aside className="sidebar">
      {NAV_ITEMS.map((item) => {
        const IconComponent = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            className={`sidebar-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            <IconComponent size={16} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </aside>
  );
}

export default Sidebar;
