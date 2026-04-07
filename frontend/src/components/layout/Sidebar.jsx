import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Grid3X3, Library, FileText, Heart,
  LayoutDashboard, BookOpen, Users, ClipboardList,
  Settings, HelpCircle, LogOut
} from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';

const userNavItems = [
  { to: '/', icon: Home, label: 'Discover' },
  { to: '/category', icon: Grid3X3, label: 'Category' },
  { to: '/my-library', icon: Library, label: 'My Library' },
  { to: '/my-requests', icon: FileText, label: 'My Requests' },
  { to: '/favourites', icon: Heart, label: 'Favourites' },
];

const adminNavItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Admin Dashboard' },
  { to: '/admin/books', icon: BookOpen, label: 'Manage Books' },
  { to: '/admin/users', icon: Users, label: 'Manage Users' },
  { to: '/admin/requests', icon: ClipboardList, label: 'All Requests' },
];

const bottomNavItems = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { user, token, logout } = useAuthStore();
  const { closeSidebar } = useUIStore();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    logout();
    closeSidebar();
    navigate('/');
  };

  const handleNavClick = () => {
    closeSidebar();
  };

  return (
    <div className="flex flex-col h-full py-5 px-3">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-semibold text-lg tracking-tight">
          BookBase
        </span>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 flex flex-col gap-1">
        {userNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={handleNavClick}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <item.icon className="w-[18px] h-[18px]" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        {/* Admin Section */}
        {isAdmin && (
          <>
            <div className="mt-4 mb-2 px-4">
              <span className="text-[11px] font-medium uppercase tracking-wider text-navy-muted/60">
                Admin
              </span>
            </div>
            {adminNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'nav-item-active' : ''}`
                }
              >
                <item.icon className="w-[18px] h-[18px]" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom section */}
        <div className="border-t border-white/10 pt-3 mt-3 flex flex-col gap-1">
          {bottomNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item-active' : ''}`
              }
            >
              <item.icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          <a
            href="mailto:support@bookbase.com"
            className="nav-item"
          >
            <HelpCircle className="w-[18px] h-[18px]" />
            <span>Support</span>
          </a>

          {token && (
            <button onClick={handleLogout} className="nav-item w-full text-left">
              <LogOut className="w-[18px] h-[18px]" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
