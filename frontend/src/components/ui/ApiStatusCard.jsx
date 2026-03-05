import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

const statusConfig = {
    OK: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Operational', glow: 'shadow-glow-emerald', dotColor: 'bg-emerald-400', borderHover: 'hover:border-emerald-500/30' },
    CHANGED: { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Changes Detected', glow: 'shadow-glow-amber', dotColor: 'bg-amber-400', borderHover: 'hover:border-amber-500/30' },
    ERROR: { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-500/10', label: 'Error', glow: 'shadow-glow-pink', dotColor: 'bg-rose-400', borderHover: 'hover:border-rose-500/30' },
};

const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};


export function ApiStatusCard({ api }) {
    const { name, url, status, lastCheckedAt, nextCheckAt } = api;
    const config = statusConfig[status] || statusConfig.OK;
    const Icon = config.icon;

    return (
        <div className={cn(
            "group relative glass-card glow-border rounded-2xl p-5 transition-all duration-300 animate-slide-up",
            config.borderHover
        )}>
            {/* Status glow indicator */}
            <div className={cn("absolute top-4 right-4 w-2.5 h-2.5 rounded-full", config.dotColor)}>
                {status !== 'OK' && (
                    <span className={cn("absolute inset-0 rounded-full animate-ping", config.dotColor, "opacity-75")} />
                )}
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-base text-foreground group-hover:text-neon-purple-400 transition-colors pr-6">{name}</h3>
                <p className="text-xs text-muted-foreground truncate max-w-[220px] mt-1 font-mono">{url}</p>
            </div>

            {/* Status Badge */}
            <div className={cn("status-badge mb-4", config.bg, config.color)}>
                <Icon className="w-3.5 h-3.5" />
                {config.label}
            </div>

            <div className="space-y-2 mb-4">
                <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 mr-2 text-muted-foreground/50" />
                    Last checked: {formatDate(lastCheckedAt)}
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
                <span className="text-xs text-muted-foreground/70">Next: {formatDate(nextCheckAt)}</span>
                <Link
                    to={`/api/${api.id}`}
                    className="text-sm font-medium text-neon-purple-400 flex items-center gap-1 hover:gap-2.5 transition-all group/link"
                >
                    Details <ArrowRight className="w-4 h-4 group-hover/link:translate-x-0.5 transition-transform" />
                </Link>
            </div>
        </div>
    );
}
