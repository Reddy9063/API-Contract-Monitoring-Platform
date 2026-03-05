import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, Activity, Settings, Bell, Menu, X, Search, Database, AlertTriangle, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Layout() {
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/registry', label: 'API Registry', icon: Database },
        { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
        { path: '/history', label: 'History', icon: History },
        { path: '/activity', label: 'Activity', icon: Activity },
        { path: '/settings', label: 'Settings', icon: Settings },
    ];

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="h-16 flex items-center px-5 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="API Contract Monitoring" className="w-10 h-10 rounded-lg object-contain drop-shadow-[0_0_10px_rgba(139,92,246,0.6)]" />
                    <div className="flex flex-col leading-none gap-0.5">
                        <span className="font-bold text-[15px] tracking-tight gradient-text">API Contract</span>
                        <span className="text-[11px] text-muted-foreground font-medium tracking-wider uppercase">Monitoring</span>
                    </div>
                </div>
                <button className="md:hidden ml-auto p-1.5 rounded-lg hover:bg-white/[0.06] text-muted-foreground" onClick={toggleMobileMenu}>
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 px-3 pt-2 pb-1">Main Menu</p>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium relative",
                                isActive
                                    ? "bg-neon-purple-500/10 text-neon-purple-400 shadow-glow-sm"
                                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                            )}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-gradient-to-b from-neon-purple-400 to-neon-blue-500" />
                            )}
                            <Icon className={cn("w-[18px] h-[18px] transition-colors", isActive && "text-neon-purple-400")} />
                            {item.label}
                            {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />}
                        </Link>
                    );
                })}
            </nav>

            {/* User */}
            <div className="p-3 border-t border-white/[0.06]">
                <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-purple-500/30 to-neon-blue-500/30 flex items-center justify-center text-neon-purple-300 text-xs font-bold ring-1 ring-white/[0.08]">
                        NR
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-foreground truncate">Nithin Reddy</span>
                        <span className="text-[11px] text-muted-foreground">Admin</span>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground flex font-sans antialiased">
            {/* Desktop Sidebar */}
            <aside className="w-[260px] glass-panel hidden md:flex flex-col fixed inset-y-0 left-0 z-30">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar (Overlay) */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={toggleMobileMenu} />
                    <div className="fixed inset-y-0 left-0 w-[280px] glass-panel shadow-2xl animate-slide-in-left">
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 md:ml-[260px]">
                {/* Header */}
                <header className="h-16 border-b border-white/[0.06] bg-background/60 backdrop-blur-xl sticky top-0 z-20 flex items-center justify-between px-4 md:px-6 gap-4">
                    <div className="flex items-center gap-3 flex-1">
                        <button className="md:hidden p-2 -ml-2 rounded-xl hover:bg-white/[0.06] text-muted-foreground transition-colors" onClick={toggleMobileMenu}>
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Search Bar */}
                        <div className="relative flex-1 max-w-md hidden sm:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                            <input
                                type="text"
                                placeholder="Search APIs, endpoints, changes..."
                                className="neon-input pl-10 py-2 text-sm w-full"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <h1 className="font-semibold text-lg truncate sm:hidden">
                            {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Notification Bell */}
                        <button className="p-2.5 rounded-xl hover:bg-white/[0.06] text-muted-foreground transition-all relative group">
                            <Bell className="w-5 h-5 group-hover:text-foreground transition-colors" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-neon-purple-500 rounded-full ring-2 ring-background animate-pulse" />
                        </button>

                        {/* Avatar */}
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-purple-500/30 to-neon-blue-500/30 flex items-center justify-center text-neon-purple-300 text-xs font-bold ring-1 ring-white/[0.08] cursor-pointer hover:ring-neon-purple-500/30 transition-all hidden sm:flex">
                            NR
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 p-4 md:p-6 overflow-auto custom-scrollbar">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
