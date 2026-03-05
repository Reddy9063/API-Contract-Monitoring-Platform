import React from 'react';
import { cn } from '../../lib/utils';

export function StatCard({ title, value, icon: Icon, trend, className, color }) {
    const glowMap = {
        emerald: 'shadow-glow-emerald hover:border-emerald-500/20',
        amber: 'shadow-glow-amber hover:border-amber-500/20',
        rose: 'shadow-glow-pink hover:border-rose-500/20',
    };

    const iconBgMap = {
        emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400',
        amber: 'from-amber-500/20 to-amber-500/5 text-amber-400',
        rose: 'from-rose-500/20 to-rose-500/5 text-rose-400',
    };

    const glowClass = glowMap[color] || 'shadow-glow hover:border-neon-purple-500/20';
    const iconBgClass = iconBgMap[color] || 'from-neon-purple-500/20 to-neon-purple-500/5 text-neon-purple-400';

    return (
        <div className={cn(
            "glass-card glow-border rounded-2xl p-6 transition-all duration-300 animate-fade-in",
            glowClass,
            className
        )}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
                {Icon && (
                    <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center", iconBgClass)}>
                        <Icon className="w-5 h-5" />
                    </div>
                )}
            </div>
            <div className="flex items-baseline gap-3">
                <span className={cn(
                    "text-3xl font-bold tracking-tight",
                    color ? `text-${color}-400` : "text-foreground"
                )}>
                    {value}
                </span>
                {trend && (
                    <span className={cn(
                        "text-xs font-semibold px-2 py-0.5 rounded-full",
                        trend > 0
                            ? "text-emerald-400 bg-emerald-500/10"
                            : "text-rose-400 bg-rose-500/10"
                    )}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
        </div>
    );
}
