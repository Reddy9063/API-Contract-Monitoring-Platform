import React, { useState } from 'react';
import { cn } from '../lib/utils';
import {
    AlertTriangle, Bell, Mail, MessageSquare, Globe, Plus, Shield,
    Clock, CheckCircle2, ArrowRight, Settings, Zap, Activity
} from 'lucide-react';

// Mock data for alerts (no backend endpoint exists yet)
const mockAlertRules = [
    {
        id: 1,
        name: 'Breaking Change Detection',
        description: 'Alert when a breaking change is detected in any API contract',
        trigger: 'BREAKING_CHANGE',
        severity: 'critical',
        enabled: true,
        destinations: ['email', 'slack'],
        apiFilter: 'All APIs',
        lastTriggered: '2026-02-22T10:30:00Z',
    },
    {
        id: 2,
        name: 'API Downtime Alert',
        description: 'Alert when an API endpoint becomes unreachable',
        trigger: 'API_UNREACHABLE',
        severity: 'high',
        enabled: true,
        destinations: ['email'],
        apiFilter: 'All APIs',
        lastTriggered: '2026-02-21T14:15:00Z',
    },
    {
        id: 3,
        name: 'Schema Drift Warning',
        description: 'Notify when non-breaking schema changes accumulate beyond threshold',
        trigger: 'SCHEMA_DRIFT',
        severity: 'medium',
        enabled: false,
        destinations: ['slack'],
        apiFilter: 'Production APIs',
        lastTriggered: null,
    },
    {
        id: 4,
        name: 'New Endpoint Added',
        description: 'Notify when new endpoints are added to a monitored API',
        trigger: 'NEW_ENDPOINT',
        severity: 'low',
        enabled: true,
        destinations: ['webhook'],
        apiFilter: 'All APIs',
        lastTriggered: '2026-02-20T09:00:00Z',
    },
];

const mockDestinations = [
    { id: 1, type: 'email', name: 'Team Email', config: 'team@company.com', active: true },
    { id: 2, type: 'slack', name: 'Slack #api-alerts', config: '#api-alerts', active: true },
    { id: 3, type: 'webhook', name: 'PagerDuty Webhook', config: 'https://events.pagerduty.com/...', active: false },
];

const severityConfig = {
    critical: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', glow: 'shadow-glow-pink' },
    high: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', glow: 'shadow-glow-amber' },
    medium: { color: 'text-neon-blue-400', bg: 'bg-neon-blue-500/10', border: 'border-neon-blue-500/20', glow: 'shadow-glow-blue' },
    low: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', glow: 'shadow-glow-emerald' },
};

const destinationIcons = {
    email: Mail,
    slack: MessageSquare,
    webhook: Globe,
};

export default function AlertsPage() {
    const [alertRules, setAlertRules] = useState(mockAlertRules);
    const [activeTab, setActiveTab] = useState('rules');

    const toggleRule = (id) => {
        setAlertRules(prev =>
            prev.map(rule => rule.id === id ? { ...rule, enabled: !rule.enabled } : rule)
        );
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Alerts & Notifications</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Configure alert rules and notification destinations
                    </p>
                </div>
                <button className="gradient-btn flex items-center gap-2 self-start">
                    <Plus className="w-4 h-4" /> New Alert Rule
                </button>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card rounded-2xl p-5 glow-border">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Active Rules</span>
                        <div className="w-9 h-9 rounded-xl bg-neon-purple-500/10 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-neon-purple-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold mt-2">{alertRules.filter(r => r.enabled).length}</p>
                </div>
                <div className="glass-card rounded-2xl p-5 glow-border">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Destinations</span>
                        <div className="w-9 h-9 rounded-xl bg-neon-blue-500/10 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-neon-blue-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold mt-2">{mockDestinations.filter(d => d.active).length}</p>
                </div>
                <div className="glass-card rounded-2xl p-5 glow-border">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Triggered Today</span>
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
                            <Activity className="w-5 h-5 text-amber-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold mt-2">3</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 glass-card rounded-xl w-fit">
                {[
                    { id: 'rules', label: 'Alert Rules', icon: AlertTriangle },
                    { id: 'destinations', label: 'Destinations', icon: Bell },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            activeTab === tab.id
                                ? "bg-neon-purple-500/10 text-neon-purple-400 shadow-glow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
                        )}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'rules' && (
                <div className="space-y-3">
                    {alertRules.map((rule, idx) => {
                        const severity = severityConfig[rule.severity] || severityConfig.medium;

                        return (
                            <div
                                key={rule.id}
                                className={cn(
                                    "glass-card rounded-2xl p-5 transition-all animate-slide-up",
                                    rule.enabled ? "glow-border" : "opacity-60"
                                )}
                                style={{ animationDelay: `${idx * 60}ms` }}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", severity.bg)}>
                                            <Zap className={cn("w-5 h-5", severity.color)} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                                <h3 className="font-semibold text-sm">{rule.name}</h3>
                                                <span className={cn("status-badge border", severity.bg, severity.color, severity.border, "text-[10px] uppercase tracking-wider")}>
                                                    {rule.severity}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground leading-relaxed">{rule.description}</p>
                                            <div className="flex items-center gap-3 mt-2 flex-wrap">
                                                <span className="text-[11px] text-muted-foreground/60 flex items-center gap-1">
                                                    <Settings className="w-3 h-3" /> {rule.apiFilter}
                                                </span>
                                                <span className="text-[11px] text-muted-foreground/60 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {rule.lastTriggered
                                                        ? `Last: ${new Date(rule.lastTriggered).toLocaleDateString()}`
                                                        : 'Never triggered'}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    {rule.destinations.map(dest => {
                                                        const DestIcon = destinationIcons[dest] || Globe;
                                                        return (
                                                            <span key={dest} className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center" title={dest}>
                                                                <DestIcon className="w-3 h-3 text-muted-foreground" />
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Toggle */}
                                    <button
                                        onClick={() => toggleRule(rule.id)}
                                        className={cn(
                                            "relative w-11 h-6 rounded-full transition-all shrink-0",
                                            rule.enabled
                                                ? "bg-gradient-to-r from-neon-purple-500 to-neon-blue-500 shadow-glow-sm"
                                                : "bg-white/[0.08]"
                                        )}
                                    >
                                        <div className={cn(
                                            "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                                            rule.enabled ? "left-6" : "left-1"
                                        )} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'destinations' && (
                <div className="space-y-3">
                    {mockDestinations.map((dest, idx) => {
                        const DestIcon = destinationIcons[dest.type] || Globe;

                        return (
                            <div
                                key={dest.id}
                                className="glass-card rounded-2xl p-5 glow-border transition-all animate-slide-up"
                                style={{ animationDelay: `${idx * 60}ms` }}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple-500/10 to-neon-blue-500/10 flex items-center justify-center">
                                            <DestIcon className="w-5 h-5 text-neon-purple-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-sm">{dest.name}</h3>
                                            <p className="text-xs text-muted-foreground font-mono mt-0.5">{dest.config}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={cn(
                                            "status-badge border",
                                            dest.active
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                : "bg-white/[0.04] text-muted-foreground border-white/[0.06]"
                                        )}>
                                            {dest.active ? (
                                                <><CheckCircle2 className="w-3 h-3" /> Active</>
                                            ) : (
                                                'Inactive'
                                            )}
                                        </span>
                                        <button className="p-1.5 rounded-lg text-muted-foreground hover:bg-white/[0.06] transition-colors">
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    <button className="glass-card rounded-2xl p-5 w-full text-center hover:bg-white/[0.06] transition-all border-dashed border-white/[0.08] group">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground group-hover:text-neon-purple-400 transition-colors">
                            <Plus className="w-4 h-4" /> Add New Destination
                        </div>
                    </button>
                </div>
            )}
        </div>
    );
}
