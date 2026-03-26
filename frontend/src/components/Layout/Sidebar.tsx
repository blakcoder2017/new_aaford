
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Home, 
  Building, 
  UserCog, 
  Database,
  ChevronDown,
  ChevronRight,
  BarChart3,
  Printer,
  Download,
  QrCode,
  Upload,
  HardDrive,
  RotateCcw,
  PieChart,
  GitFork
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

interface BaseMenuItem {
  key: string;
  title: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  path?: string;
}

interface MenuItemWithChildren extends BaseMenuItem {
  children: Array<{
    title: string;
    path: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  }>;
}

interface MenuItemWithPath extends BaseMenuItem {
  path: string;
  requiredRoles?: string[];
}

type MenuItem = MenuItemWithChildren | MenuItemWithPath;

// Type guard to check if item has children
const hasChildren = (item: MenuItem): item is MenuItemWithChildren => {
  return 'children' in item;
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['training-reports']);
  const currentUser = useSelector((state: RootState) => state.auth.user);

  const toggleMenu = (menuKey: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuKey) 
        ? prev.filter(key => key !== menuKey)
        : [...prev, menuKey]
    );
  };

  // Helper function to check if user has required role
  const hasRole = (allowedRoles: string[]) => {
    return currentUser && allowedRoles.includes(currentUser.role);
  };

  const baseMenuItems = [
    {
      key: 'dashboard',
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/',
    },
    {
      key: 'training-reports',
      title: 'Training Reports',
      icon: FileText,
      children: [
        { title: 'Reports Dashboard', path: '/training-reports/dashboard', icon: BarChart3 },
        { title: 'Print Reports', path: '/training-reports/print', icon: Printer },
        { title: 'Training Comparison', path: '/training-reports/comparison', icon: BarChart3 },
      ]
    },
    {
      key: 'custom-reports',
      title: 'Custom Reports',
      icon: PieChart,
      children: [
        { title: 'Report Builder', path: '/custom-reports', icon: PieChart },
        { title: 'Advanced Reports', path: '/advanced-reports', icon: BarChart3 },
        ...(hasRole(['admin', 'manager']) 
          ? [{ title: 'SQL Editor', path: '/sql-editor', icon: FileText }] 
          : []
        ),
      ]
    },
    {
      key: 'beneficiaries',
      title: 'Beneficiaries',
      icon: Users,
      children: [
        { title: 'Beneficiaries Data', path: '/beneficiaries/data', icon: Users },
        { title: 'Print QR Code Cards', path: '/beneficiaries/qr-cards', icon: QrCode },
      ]
    },
    {
      key: 'households',
      title: 'Households',
      icon: Home,
      path: '/households',
    },
    {
      key: 'community-institutions',
      title: 'Community Institutions',
      icon: Building,
      path: '/community-institutions',
    },
    {
      key: 'distribution',
      title: 'Distribution of Items',
      icon: GitFork,
      path: '/distribution',
    },
    {
      key: 'other-beneficiaries',
      title: 'Other Beneficiaries',
      icon: Users,
      path: '/other-beneficiaries'
    },
  ];

  // Admin and Manager only menu items
  const restrictedMenuItems = [
    {
      key: 'fam',
      title: 'FAM',
      icon: Users,
      path: '/fam',
      requiredRoles: ['admin', 'manager']
    },
    {
      key: 'user-management',
      title: 'User Management',
      icon: UserCog,
      path: '/users',
      requiredRoles: ['admin', 'manager']
    },
    {
      key: 'data-management',
      title: 'Data Management',
      icon: Database,
      path: '/data-management',
      requiredRoles: ['admin']
    },
  ];

  // Filter menu items based on user role
  const menuItems = [
    ...baseMenuItems,
    ...restrictedMenuItems.filter(item => hasRole(item.requiredRoles))
  ];

  const isActive = (path: string) => location.pathname === path;
  const isMenuExpanded = (key: string) => expandedMenus.includes(key);

  const userString = localStorage.getItem('user');
  const user = JSON.parse(userString && userString !== "undefined" ? userString : '{}');

  return (
    <div className={`fixed left-0 top-0 h-full bg-white shadow-lg transition-all duration-300 z-50 ${
      isOpen ? 'w-64' : 'w-16'
    }`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          {isOpen && (
            <div className="ml-3">
              <h1 className="text-lg font-semibold text-gray-800">Dashboard</h1>
              <p className="text-sm text-gray-500">{`${user.role} Panel`}</p>
            </div>
          )}
        </div>
      </div>

      <nav className="mt-4 px-2">
        {menuItems.map((item) => (
          <div key={item.key} className="mb-1">
            {hasChildren(item) ? (
              <div>
                <button
                  onClick={() => toggleMenu(item.key)}
                  className={`w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {isOpen && (
                    <>
                      <span className="ml-3 flex-1">{item.title}</span>
                      {isMenuExpanded(item.key) ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </>
                  )}
                </button>
                {isOpen && isMenuExpanded(item.key) && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        className={`flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                          isActive(child.path)
                            ? 'bg-blue-100 text-blue-700'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        <child.icon className="w-4 h-4 mr-2" />
                        {child.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                to={item.path!}
                className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                  isActive(item.path!)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${!isOpen ? 'justify-center' : ''}`}
              >
                <item.icon className="w-5 h-5" />
                {isOpen && <span className="ml-3">{item.title}</span>}
              </Link>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
