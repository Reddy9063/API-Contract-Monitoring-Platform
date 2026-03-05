import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import {
    Search, Filter, CheckCircle2, AlertTriangle, XCircle, Clock,
    ExternalLink, MoreHorizontal, ArrowUpDown, Database, Plus
} from 'lucide-react';

const statusConfig = {
    OK: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Operational' },
    CHANGED: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Changed' },
    ERROR: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', label: 'Error' },
};

const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

export default function ApiRegistryPage() {
    const [apis, setApis] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');

    React.useEffect(() => {
        api.getMonitoredApis()
            .then(data => {
                setApis(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error('Error fetching APIs:', err);
                setIsLoading(false);
            });
    }, []);

    const filteredApis = apis.filter(a => {
        const matchesSearch = a.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.url?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === 'ALL' || a.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">API Registry</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage and monitor all your registered API contracts
                    </p>
                </div>
                <Link to="/" className="gradient-btn flex items-center gap-2 self-start">
                    <Plus className="w-4 h-4" /> Register API
                </Link>
            </div>

            {/* Filters Bar */}
            <div className="glass-card rounded-2xl p-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    {/* Search */}
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                        <input
                            type="text"
                            placeholder="Search by name or URL..."
                            className="neon-input pl-10 w-full"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Status filter buttons */}
                    <div className="flex gap-1.5 flex-wrap">
                        {['ALL', 'OK', 'CHANGED', 'ERROR'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={cn(
                                    "px-3 py-1.5 rounded-xl text-xs font-medium transition-all border",
                                    filterStatus === status
                                        ? "bg-neon-purple-500/10 text-neon-purple-400 border-neon-purple-500/20 shadow-glow-sm"
                                        : "bg-white/[0.03] text-muted-foreground border-white/[0.06] hover:bg-white/[0.06]"
                                )}
                            >
                                {status === 'ALL' ? 'All' : status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="skeleton h-16 rounded-2xl" />
                    ))}
                </div>
            ) : filteredApis.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.04] flex items-center justify-center">
                        <Database className="w-8 h-8 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                        {searchQuery || filterStatus !== 'ALL' ? 'No APIs Match Your Filters' : 'No APIs Registered'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {searchQuery || filterStatus !== 'ALL'
                            ? 'Try adjusting your search or filter criteria'
                            : 'Register your first API to start monitoring'}
                    </p>
                </div>
            ) : (
                <div className="glass-card rounded-2xl overflow-hidden">
                    {/* Table Header */}
                    <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-white/[0.06] text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <div className="col-span-3 flex items-center gap-1">
                            Name <ArrowUpDown className="w-3 h-3" />
                        </div>
                        <div className="col-span-3">URL</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-2">Last Checked</div>
                        <div className="col-span-2 text-right">Actions</div>
                    </div>

                    {/* Table Rows */}
                    {filteredApis.map((apiItem, idx) => {
                        const config = statusConfig[apiItem.status] || statusConfig.OK;
                        const StatusIcon = config.icon;

                        return (
                            <div
                                key={apiItem.id}
                                className={cn(
                                    "grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 py-4 border-b border-white/[0.04] hover:bg-white/[0.03] transition-all animate-fade-in group",
                                )}
                                style={{ animationDelay: `${idx * 40}ms` }}
                            >
                                {/* Name */}
                                <div className="col-span-3 flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-purple-500/10 to-neon-blue-500/10 flex items-center justify-center shrink-0">
                                        <Database className="w-4 h-4 text-neon-purple-400" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-medium text-sm text-foreground truncate group-hover:text-neon-purple-400 transition-colors">
                                            {apiItem.name}
                                        </p>
                                    </div>
                                </div>

                                {/* URL */}
                                <div className="col-span-3 flex items-center">
                                    <span className="text-xs text-muted-foreground font-mono truncate">{apiItem.url}</span>
                                </div>

                                {/* Status */}
                                <div className="col-span-2 flex items-center">
                                    <span className={cn("status-badge border", config.bg, config.color, config.border)}>
                                        <StatusIcon className="w-3 h-3" />
                                        {config.label}
                                    </span>
                                </div>

                                {/* Last Checked */}
                                <div className="col-span-2 flex items-center">
                                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                                        <Clock className="w-3 h-3" />
                                        {apiItem.lastCheckedAt ? formatDate(apiItem.lastCheckedAt) : 'Never'}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div className="col-span-2 flex items-center justify-end gap-2">
                                    <Link
                                        to={`/api/${apiItem.id}`}
                                        className="px-3 py-1.5 rounded-xl text-xs font-medium text-neon-purple-400 bg-neon-purple-500/10 border border-neon-purple-500/20 hover:bg-neon-purple-500/20 transition-all flex items-center gap-1"
                                    >
                                        View <ExternalLink className="w-3 h-3" />
                                    </Link>
                                    <button className="p-1.5 rounded-lg text-muted-foreground hover:bg-white/[0.06] transition-colors">
                                        <MoreHorizontal className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Summary */}
            {!isLoading && filteredApis.length > 0 && (
                <div className="text-xs text-muted-foreground/60 text-center">
                    Showing {filteredApis.length} of {apis.length} APIs
                </div>
            )}
        </div>
    );
}
