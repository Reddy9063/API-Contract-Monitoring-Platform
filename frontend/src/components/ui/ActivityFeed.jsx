import React, { useState, useEffect, useRef } from 'react';
import { FileDiff, AlertOctagon, Check, Ban, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

const MAX_VISIBLE = 6;

const getStatusStyle = (statusType) => {
    if (statusType === 'ERROR' || statusType === 'BREAKING_CHANGE_DETECTED' || statusType === 'BREAKING') {
        return { icon: AlertOctagon, color: 'text-rose-400', bg: 'bg-rose-500/15', ring: 'ring-rose-500/30', line: 'from-rose-500/40' };
    } else if (statusType === 'CHANGED' || statusType === 'CHANGE') {
        return { icon: FileDiff, color: 'text-amber-400', bg: 'bg-amber-500/15', ring: 'ring-amber-500/30', line: 'from-amber-500/40' };
    } else if (statusType === 'SKIPPED') {
        return { icon: Ban, color: 'text-slate-400', bg: 'bg-slate-500/15', ring: 'ring-slate-500/30', line: 'from-slate-500/40' };
    }
    return { icon: Check, color: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/30', line: 'from-emerald-500/40' };
};

export function ActivityFeed({ activities }) {
    const [displayItems, setDisplayItems] = useState([]);
    const [exitingIds, setExitingIds] = useState(new Set());
    const prevCountRef = useRef(0);
    const idCounterRef = useRef(0);

    useEffect(() => {
        if (!activities || activities.length === 0) {
            setDisplayItems([]);
            return;
        }

        // Tag each activity with a stable render id
        const incoming = activities.slice(0, MAX_VISIBLE).map((item, idx) => ({
            ...item,
            _rid: `act-${Date.now()}-${idx}-${idCounterRef.current++}`,
        }));

        const isNewPush = activities.length > prevCountRef.current;
        prevCountRef.current = activities.length;

        if (!isNewPush || displayItems.length === 0) {
            // Initial load or reset — no animation needed
            setDisplayItems(incoming.map(item => ({ ...item, _state: 'visible' })));
            return;
        }

        // Mark items that will be pushed out
        const exitCount = Math.max(0, displayItems.length - MAX_VISIBLE + 1);
        const exiting = displayItems.slice(displayItems.length - exitCount).map(i => i._rid);

        setExitingIds(new Set(exiting));

        // After exit animation completes, swap in the new list
        setTimeout(() => {
            setExitingIds(new Set());
            setDisplayItems(incoming.map((item, idx) => ({
                ...item,
                _state: idx === 0 ? 'entering' : 'visible',
            })));

            // Remove entering state after animation
            setTimeout(() => {
                setDisplayItems(prev => prev.map(i => ({ ...i, _state: 'visible' })));
            }, 500);
        }, 400);
    }, [activities]);

    const visibleItems = displayItems.slice(0, MAX_VISIBLE);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-purple-500/20 to-neon-blue-500/10 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-neon-purple-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-foreground">Activity</h3>
                        <p className="text-[10px] text-muted-foreground/60">Live updates</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/50 font-medium">
                        {activities?.length || 0} events
                    </span>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
            </div>

            {/* Feed */}
            <div className="flex-1 overflow-hidden -mx-1 px-1 pt-1">
                {(!activities || activities.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center mb-3">
                            <Sparkles className="w-6 h-6 text-muted-foreground/30" />
                        </div>
                        <p className="text-sm text-muted-foreground">No activity yet</p>
                        <p className="text-[11px] text-muted-foreground/50 mt-1">Events will appear here</p>
                    </div>
                ) : (
                    <div className="space-y-0 relative">
                        {visibleItems.map((item, idx) => {
                            const statusType = item.change || item.type || item.status || item.checkedAt;
                            const style = getStatusStyle(statusType);
                            const StatusIcon = style.icon;
                            const isLast = idx === visibleItems.length - 1;
                            const isExiting = exitingIds.has(item._rid);
                            const isEntering = item._state === 'entering';

                            return (
                                <div
                                    key={item._rid}
                                    className={cn(
                                        "relative flex gap-3 group transition-all duration-400",
                                        isEntering && "activity-enter",
                                        isExiting && "activity-exit",
                                    )}
                                >
                                    {/* Timeline connector */}
                                    <div className="flex flex-col items-center">
                                        <div className={cn(
                                            "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 ring-1",
                                            style.bg, style.ring,
                                            "group-hover:scale-110",
                                            isEntering && "animate-[pulse_0.6s_ease-out]"
                                        )}>
                                            <StatusIcon className={cn("w-3.5 h-3.5", style.color)} />
                                        </div>
                                        {!isLast && (
                                            <div className={cn("w-[1px] flex-1 min-h-[20px] bg-gradient-to-b to-transparent opacity-40", style.line)} />
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className={cn("flex-1 pb-4 min-w-0", isLast && "pb-1")}>
                                        <p className="text-[13px] font-medium text-foreground leading-snug">
                                            {item.apiName}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed break-all">
                                            {item.message}
                                        </p>
                                        <span className="text-[11px] text-muted-foreground/70 mt-1.5 block">
                                            {(() => {
                                                const raw = item.timestamp || item.time || item.checkedAt || item.lastCheckedAt || item.createdAt || item.date;
                                                if (!raw) return '';
                                                try {
                                                    return new Date(raw).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
                                                } catch {
                                                    return raw;
                                                }
                                            })()}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Inline styles for animations */}
            <style>{`
                @keyframes activitySlideIn {
                    0% {
                        opacity: 0;
                        transform: translateX(-20px) scale(0.95);
                        max-height: 0;
                        padding-bottom: 0;
                    }
                    40% {
                        max-height: 100px;
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0) scale(1);
                        max-height: 100px;
                    }
                }

                @keyframes activityFadeOut {
                    0% {
                        opacity: 1;
                        transform: translateX(0) scale(1);
                        max-height: 100px;
                    }
                    60% {
                        opacity: 0;
                        transform: translateX(16px) scale(0.92);
                    }
                    100% {
                        opacity: 0;
                        transform: translateX(16px) scale(0.92);
                        max-height: 0;
                        padding-bottom: 0;
                        margin-bottom: 0;
                    }
                }

                .activity-enter {
                    animation: activitySlideIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                }

                .activity-exit {
                    animation: activityFadeOut 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    pointer-events: none;
                }
            `}</style>
        </div>
    );
}
