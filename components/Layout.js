
import React from 'react';

const Layout = ({ children }) => {
    return (
<div className="flex min-h-screen bg-gray-50">
            <aside className="sidebar">
                <div style={{ padding: '0 24px', marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>CloudOptimo</h2>
                </div>   

                {/* blackout date  20/12/2026 to 31/12/2026 in  between leave is not allowed to show the msg and submit Request button disabld  */}

                <nav style={{ flex: 1 }}>
                    <ul style={{ listStyle: 'none' }}>
                        <NavItem  label="Home" />
                        <NavItem  label="Employees" />
                        <NavItem  label="Leave Management" active />
                        <ul style={{ listStyle: 'none', paddingLeft: '48px', marginTop: '10px' }}>
                            <li style={{ marginBottom: '12px', fontSize: '0.9rem', opacity: 0.8 }}>Dashboard</li>
                            <li style={{ marginBottom: '12px', fontSize: '0.9rem', opacity: 0.8 }}>Request Time Off</li>
                            <li style={{ marginBottom: '12px', fontSize: '0.9rem', opacity: 0.8 }}>Leaves History</li>
                        </ul>
                        <NavItem  label="Settings" />
                        <NavItem  label="Task Board" />
                        <NavItem label="Calendar" />
                    </ul>
                </nav>
            </aside>

            <main className="main-content">
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <div style={{ position: 'relative', width: '400px' }}>
                        <input
                            type="text"
                            placeholder="Search"
                            style={{ width: '100%', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: '#fdf2f2' }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
                        <span style={{ fontWeight: '600' }}>Admin</span>
                    </div>
                </header>
                {children}
            </main>
        </div>
    );
};

const NavItem = ({ icon, label, active }) => (
    <li style={{
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'transparent',
        borderLeft: active ? '4px solid white' : '4px solid transparent',
        cursor: 'pointer'
    }}>
        <span style={{ fontSize: '0.95rem' }}>{label}</span>
    </li>
);

export default Layout;
