import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    HomeIcon,
    CalendarDaysIcon,
    QrCodeIcon,
    Bars3Icon,
    XMarkIcon,
    ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

const Layout = () => {
    const { user, logout, isOrganizer } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);

        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    useEffect(() => {
        if (isMobile) {
            setSidebarOpen(false);
        }
    }, [location.pathname, isMobile]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navigation = isOrganizer() ? [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Events', href: '/events', icon: CalendarDaysIcon },
        { name: 'Check-In', href: '/checkin', icon: QrCodeIcon },
    ] : [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Register', href: '/register', icon: CalendarDaysIcon },
    ];

    const isActive = (path) => location.pathname === path || (path === '/events' && location.pathname.startsWith('/events/'));

    const SidebarContent = ({ mobile = false }) => (
        <>
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
                <div className="flex items-center">
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center mr-3 shadow-lg" style={{ background: '#3b82f6' }}>
                        <span className="text-lg font-bold text-white">E</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Event Manager</h2>
                </div>
                {mobile && (
                    <button
                        className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                )}
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                {navigation.map((item) => (
                    <Link
                        key={item.name}
                        to={item.href}
                        className={`group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${isActive(item.href)
                            ? 'bg-blue-50 text-blue-700 shadow-sm border-l-4 border-blue-600'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                            }`}
                        onClick={() => mobile && setSidebarOpen(false)}
                    >
                        <item.icon
                            className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors ${isActive(item.href) ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'
                                }`}
                        />
                        <span className="truncate">{item.name}</span>
                    </Link>
                ))}
            </nav>

            <div className="border-t border-gray-200 p-4">
                <div className="flex items-center">
                    <div className="flex-shrink-0">
                        <img
                            className="h-10 w-10 rounded-full ring-2 ring-gray-200"
                            src={`https://ui-avatars.com/api/?name=${user?.name || 'Organizer'}&background=3b82f6&color=fff&bold=true&size=64`}
                            alt={user?.name || 'Organizer'}
                        />
                    </div>
                    <div className="ml-3 flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'Organizer'}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role || 'Admin'}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="ml-2 logout-btn inline-flex items-center text-gray-500 hover:text-gray-700"
                        aria-label="Logout"
                        title="Logout"
                    >
                        <ArrowRightOnRectangleIcon className="h-5 w-5" />
                        <span className="ml-2 text-sm font-medium hidden md:block">Logout</span>
                    </button>
                </div>
            </div>
        </>
    );

    return (
        <div className="min-h-screen flex bg-gray-50 w-full">
            {isMobile && sidebarOpen && (
                <div className="fixed inset-0 z-50 flex">
                    <div
                        className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="relative flex flex-col w-full max-w-xs bg-white shadow-xl flex-shrink-0">
                        <SidebarContent mobile={true} />
                    </div>
                </div>
            )}

            {!isMobile && (
                <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:flex-shrink-0">
                    <div className="flex flex-col flex-1 bg-white border-r border-gray-200 shadow-sm">
                        <SidebarContent />
                    </div>
                </div>
            )}

            <div className={`flex flex-col flex-1 w-full min-w-0 ${!isMobile ? 'md:pl-64' : ''}`}>
                <header className="bg-white shadow-sm border-b border-gray-200">
                    <div className="w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
                        {isMobile && (
                            <button
                                className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Bars3Icon className="h-6 w-6" />
                            </button>
                        )}

                        <div className="flex-1">
                            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                                {navigation.find(item => isActive(item.href))?.name || 'Dashboard'}
                            </h1>
                        </div>

                        <div className="flex items-center space-x-2 sm:space-x-4">
                            {!isMobile && (
                                <div className="flex items-center">
                                    <img
                                        className="h-8 w-8 rounded-full ring-2 ring-gray-200"
                                        src={`https://ui-avatars.com/api/?name=${user?.name || 'Organizer'}&background=3b82f6&color=fff&bold=true&size=64`}
                                        alt={user?.name || 'Organizer'}
                                    />
                                    <span className="ml-2 text-sm font-medium text-gray-700 hidden lg:block">
                                        {user?.name || 'Organizer'}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 focus:outline-none w-full min-w-0">
                    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
