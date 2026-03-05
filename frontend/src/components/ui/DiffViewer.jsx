import React from 'react';
import { cn } from '../../lib/utils';
import { Minus, Plus, AlertOctagon, CheckCircle2, FileCode } from 'lucide-react';

export function DiffViewer({ changes }) {
    if (!changes || changes.length === 0) {
        return (
            <div className="glass-card rounded-2xl p-8 text-center animate-fade-in">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/[0.04] flex items-center justify-center">
                    <FileCode className="w-7 h-7 text-muted-foreground/40" />
                </div>
                <p className="text-sm text-muted-foreground">No changes detected in this snapshot.</p>
                <p className="text-xs text-muted-foreground/50 mt-1">The API contract is unchanged.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {changes.map((change, idx) => {
                const isBreaking = change.type === 'BREAKING';
                const Icon = isBreaking ? AlertOctagon : CheckCircle2;

                return (
                    <div
                        key={idx}
                        className={cn(
                            "rounded-2xl border p-5 font-mono text-sm overflow-auto transition-all animate-slide-up glass-card",
                            isBreaking
                                ? "border-rose-500/20 hover:border-rose-500/40 hover:shadow-glow-pink"
                                : "border-emerald-500/20 hover:border-emerald-500/40 hover:shadow-glow-emerald"
                        )}
                        style={{ animationDelay: `${idx * 80}ms` }}
                    >
                        <div className="flex items-start gap-3">
                            <div className={cn(
                                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                                isBreaking ? "bg-rose-500/10" : "bg-emerald-500/10"
                            )}>
                                <Icon className={cn("w-5 h-5", isBreaking ? "text-rose-400" : "text-emerald-400")} />
                            </div>
                            <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className={cn(
                                        "status-badge text-[10px] uppercase tracking-wider font-bold",
                                        isBreaking
                                            ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                                            : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                                    )}>
                                        {change.type}
                                    </span>
                                    <span className="text-foreground font-semibold text-sm truncate">{change.path}</span>
                                </div>

                                <p className="text-muted-foreground font-sans text-sm leading-relaxed">{change.message}</p>

                                {/* Diff Display */}
                                {change.diff && (
                                    <div className="mt-3 rounded-xl overflow-hidden border border-white/[0.06] bg-black/30">
                                        {change.diff.removed && (
                                            <div className="flex items-center text-rose-400 bg-rose-500/5 px-3 py-2 text-xs border-b border-white/[0.04]">
                                                <Minus className="w-3.5 h-3.5 mr-2 shrink-0" />
                                                <code className="break-all">{change.diff.removed}</code>
                                            </div>
                                        )}
                                        {change.diff.added && (
                                            <div className="flex items-center text-emerald-400 bg-emerald-500/5 px-3 py-2 text-xs">
                                                <Plus className="w-3.5 h-3.5 mr-2 shrink-0" />
                                                <code className="break-all">{change.diff.added}</code>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
