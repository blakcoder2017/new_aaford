import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, User, Search, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';
import { AppDispatch } from '../../store/store';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const handleUserClick = () => {
    navigate('/profile');
  };

  // Modify this line to safely parse user from localStorage
  // Ensure that if localStorage.getItem('user') returns "undefined",
  // it's treated as an empty string before parsing.
  const userString = localStorage.getItem('user');
  const user = JSON.parse(userString && userString !== "undefined" ? userString : '{}');
//console.log(user);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          
          {/* <div className="ml-4 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div> */}
        </div>

        <div className="flex items-center space-x-4">
          {user.mustChangePassword
 && (
     <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-md mb-4 flex items-start space-x-3">
  <svg className="w-5 h-5 mt-1 text-red-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M12 3.75A8.25 8.25 0 103.75 12 8.25 8.25 0 0012 3.75z" />
  </svg>
  <div>
    <p className="font-semibold">Important</p>
    <p>
      You must change your password. Please go to your{' '}
      <a href="/profile" className="underline font-medium text-red-700 hover:text-red-900">
        profile settings
      </a>{' '}
      to update it.
    </p>
  </div>
</div>
      )}
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleUserClick}
              className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg p-2 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-700">{user.name || 'Admin User'}</p>
                <p className="text-xs text-gray-500">{user.role || 'Administrator'}</p>
              </div>
            </button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-1 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;