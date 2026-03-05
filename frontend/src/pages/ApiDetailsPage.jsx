import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, CheckCircle, AlertTriangle, AlertOctagon, ExternalLink, Clock, RefreshCw } from 'lucide-react';
import { DiffViewer } from '../components/ui/DiffViewer';
import { cn } from '../lib/utils';
import { api } from '../lib/api';


export default function ApiDetailsPage() {
    const { id } = useParams();
    const [history, setHistory] = useState([]);
    const [selectedSnapshot, setSelectedSnapshot] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await api.getSnapshotHistory(id);
                console.log("Snapshot History Data:", data);
                setHistory(data);
                if (data && data.length > 0) {
                    setSelectedSnapshot(data[0]);
                }
            } catch (error) {
                console.error("Failed to fetch history", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchHistory();
        }
    }, [id]);

    if (isLoading) {
        return (
            <div className="space-y-6 animate-fade-in">
                {/* Loading skeleton */}
                <div className="flex items-center gap-4">
                    <div className="skeleton w-10 h-10 rounded-xl" />
                    <div className="space-y-2">
                        <div className="skeleton h-6 w-48 rounded-lg" />
                        <div className="skeleton h-4 w-32 rounded-lg" />
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="skeleton h-[500px] rounded-2xl" />
                    <div className="lg:col-span-2 skeleton h-[500px] rounded-2xl" />
                </div>
            </div>
        );
    }

    if (!selectedSnapshot) {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2.5 rounded-xl glass-card hover:bg-white/[0.06] text-muted-foreground transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-2xl font-bold">API Details</h1>
                </div>
                <div className="glass-card rounded-2xl p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.04] flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No History Available</h3>
                    <p className="text-sm text-muted-foreground">This API hasn't been checked yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2.5 rounded-xl glass-card hover:bg-white/[0.06] text-muted-foreground transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">User Service API</h1>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <span className="status-badge bg-neon-purple-500/10 text-neon-purple-400 border border-neon-purple-500/20 text-xs font-mono">v3.0.1</span>
                            <span className="text-muted-foreground/30">•</span>
                            <a href="#" className="hover:text-neon-purple-400 transition-colors flex items-center gap-1">
                                https://api.example.com/docs <ExternalLink className="w-3 h-3" />
                            </a>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="gradient-btn flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" /> Check Now
                    </button>
                    <button className="px-4 py-2.5 glass-card rounded-xl text-sm font-medium hover:bg-white/[0.06] transition-all">
                        Edit Settings
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: History Timeline */}
                <div className="lg:col-span-1 glass-card rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-12rem)]">
                    <div className="p-4 border-b border-white/[0.06] bg-white/[0.02]">
                        <h2 className="font-semibold text-sm flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-neon-purple-400" /> Snapshot History
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">{history.length} snapshots recorded</p>
                    </div>
                    <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
                        {history.map((snap, idx) => {
                            const isActive = selectedSnapshot.id === snap.id;
                            return (
                                <button
                                    key={snap.id}
                                    onClick={() => setSelectedSnapshot(snap)}
                                    className={cn(
                                        "w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 animate-fade-in",
                                        isActive
                                            ? "bg-neon-purple-500/5 border-neon-purple-500/20 shadow-glow-sm"
                                            : "bg-transparent border-transparent hover:bg-white/[0.04]"
                                    )}
                                    style={{ animationDelay: `${idx * 40}ms` }}
                                >
                                    <div className="mt-0.5">
                                        {snap.status === 'BREAKING' && <AlertOctagon className="w-4 h-4 text-rose-400" />}
                                        {snap.status === 'CHANGED' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                                        {snap.status === 'OK' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className={cn(
                                                "font-medium text-sm truncate",
                                                isActive ? "text-neon-purple-400" : "text-foreground"
                                            )}>
                                                {snap.date}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">{snap.summary}</p>
                                        <p className="text-[10px] text-muted-foreground/40 font-mono mt-1">{snap.id}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Diff Viewer */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="glass-card rounded-2xl p-6 min-h-[500px]">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.06]">
                            <div>
                                <h2 className="text-lg font-semibold flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-muted-foreground" />
                                    Changes in <span className="text-neon-purple-400 font-mono text-sm ml-1">{selectedSnapshot.id}</span>
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">Compared to previous snapshot</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={cn(
                                    "status-badge font-bold border",
                                    selectedSnapshot.status === 'BREAKING'
                                        ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                        : selectedSnapshot.status === 'CHANGED'
                                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                )}>
                                    {selectedSnapshot.status}
                                </span>
                            </div>
                        </div>

                        <DiffViewer changes={selectedSnapshot.changes} />
                    </div>
                </div>
            </div>
        </div>
    );
}
