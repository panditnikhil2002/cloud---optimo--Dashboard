import React from 'react';
import { NAV_ITEMS } from '../../constants';

// Sidebar Component
const Sidebar = () => (
    <aside className="fixed inset-y-0 left-0 z-50 flex flex-col py-6 bg-violet-900 text-white transition-all w-0 md:w-20 lg:w-64 overflow-hidden">
        <div className="px-6 mb-10 flex justify-center lg:justify-start">
            <h2 className="hidden lg:block text-2xl font-bold">CloudOptimo</h2>
            <span className="lg:hidden text-xl font-bold">CO</span>
        </div>
        <nav className="flex-1">
            <ul className="list-none">
                {NAV_ITEMS.map((item, i) => (
                    <li key={i} className={`px-6 py-3 flex items-center gap-3 cursor-pointer border-l-4 transition-colors justify-center lg:justify-start ${item.active ? 'bg-white/10 border-white' : 'border-transparent hover:bg-white/5'}`}>
                        <span className="text-xl">{item.icon}</span>
                        <span className="hidden lg:block text-sm">{item.label}</span>
                    </li>
                ))}
            </ul>
        </nav>
    </aside>
);

// Header Component
const Header = () => (
    <header className="flex justify-between items-center mb-8">
        <input type="text" placeholder="Search" className="w-full max-w-md px-4 py-2.5 rounded-lg border border-gray-200 bg-red-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">👤</div>
            <span className="font-semibold text-gray-900">Admin</span>
        </div>
    </header>
);

// Main Layout
const Layout = ({ children }) => (
    <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-8 ml-0 md:ml-20 lg:ml-64 transition-all">
            <Header />
            {children}
        </main>
    </div>
);

export default Layout;
