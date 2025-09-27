import { useEffect, useState } from 'react';
import { MessageSquare, Menu, X } from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const COLLAPSE_KEY = 'sidebar_collapsed_v1';
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const raw = localStorage.getItem(COLLAPSE_KEY);
      return raw ? JSON.parse(raw) : false;
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, JSON.stringify(isCollapsed));
    } catch (e) {
    }
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed((s) => !s);
  };

  const handleKeyActivate = (fn) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };

  const tabs = [
    {
      id: 'ai-assistant',
      label: 'AI Assistant',
      icon: MessageSquare,
    },
  ];

  return (
    <div
      className={`bg-[#e2e9ef] h-full flex flex-col transition-all duration-300 
        ${isCollapsed
          ? `
          w-18 md:w-20 lg:w-[75px] 
        `
          : `
          w-[200px] md:w-[240px] lg:w-[280px] xl:w-[320px] 
        `
        }`}
    >
      <div className="p-4 flex flex-col  gap-3">
        <div className='flex justify-end'>
          <button
            className="p-2 text-blue-800 rounded focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            onClick={toggleSidebar}
            onKeyDown={handleKeyActivate(toggleSidebar)}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? 'Open sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <Menu size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />}
          </button>
        </div>


        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-3 p-3 rounded-md cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${activeTab === tab.id ? 'bg-[#27368F] text-white' : 'hover:bg-gray-100'
                }`}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={handleKeyActivate(() => setActiveTab(tab.id))}
              aria-current={activeTab === tab.id}
            >
              <Icon size={20} aria-hidden="true" />
              {!isCollapsed && <span className="font-medium">{tab.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};