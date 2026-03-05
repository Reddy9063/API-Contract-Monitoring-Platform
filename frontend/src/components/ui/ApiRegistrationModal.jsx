import React, { useState } from 'react';
import { X, Plus, Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

export function ApiRegistrationModal({ isOpen, onClose, onRegister }) {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ name: '', url: '', interval: '15' });
    const [isValidating, setIsValidating] = useState(false);
    const [error, setError] = useState(null);

    // Reset state when modal opens
    React.useEffect(() => {
        if (isOpen) {
            setStep(1);
            setIsValidating(false);
            setError(null);
            setFormData({ name: '', url: '', interval: '15' });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 1) {
            setIsValidating(true);
            setError(null);
            // Simulate validation delay
            setTimeout(() => {
                setIsValidating(false);
                if (!formData.url.startsWith('http')) {
                    setError("Invalid URL format");
                    return;
                }
                setStep(2);
            }, 1000);
        } else {
            // Final submit
            setIsValidating(true);
            setError(null);

            const payload = {
                apiName: formData.name,
                url: formData.url,
                intervalMinutes: parseInt(formData.interval, 10)
            };

            try {
                await onRegister(payload);
                onClose();
            } catch (err) {
                setError(err.message);
            } finally {
                setIsValidating(false);
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-md glass-panel rounded-2xl shadow-glow-lg p-6 mx-4 animate-slide-up">
                {/* Glow decoration */}
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-neon-purple-500/20 rounded-full blur-3xl pointer-events-none" />

                <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-all">
                    <X className="w-4 h-4" />
                </button>

                {/* Step indicators */}
                <div className="flex items-center gap-3 mb-6">
                    <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                        step >= 1 ? "bg-gradient-to-br from-neon-purple-500 to-neon-blue-500 text-white shadow-glow-sm" : "bg-white/[0.06] text-muted-foreground"
                    )}>1</div>
                    <div className={cn("flex-1 h-[2px] rounded-full transition-all", step >= 2 ? "bg-gradient-to-r from-neon-purple-500 to-neon-blue-500" : "bg-white/[0.08]")} />
                    <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                        step >= 2 ? "bg-gradient-to-br from-neon-purple-500 to-neon-blue-500 text-white shadow-glow-sm" : "bg-white/[0.06] text-muted-foreground"
                    )}>2</div>
                </div>

                <h2 className="text-xl font-bold mb-1">Register New API</h2>
                <p className="text-sm text-muted-foreground mb-6">Monitor a new OpenAPI specification.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {step === 1 && (
                        <>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">API Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. User Service"
                                    className="neon-input"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">OpenAPI / Swagger URL</label>
                                <input
                                    type="url"
                                    required
                                    placeholder="https://api.example.com/v3/api-docs"
                                    className="neon-input"
                                    value={formData.url}
                                    onChange={e => setFormData({ ...formData, url: e.target.value })}
                                />
                            </div>
                        </>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl text-sm flex items-center gap-2 border border-emerald-500/20">
                                <Plus className="w-4 h-4" /> Validated OpenAPI Spec found!
                            </div>

                            <div className="space-y-3">
                                <label className="text-sm font-medium text-foreground">Polling Interval</label>
                                <div className="grid grid-cols-5 gap-2">
                                    {[
                                        { label: '5m', value: '5' },
                                        { label: '15m', value: '15' },
                                        { label: '30m', value: '30' },
                                        { label: '60m', value: '60' },
                                        { label: 'Custom', value: 'custom' },
                                    ].map(opt => {
                                        const isCustomSelected = !['5', '15', '30', '60'].includes(formData.interval) && formData.interval !== '';
                                        const isActive = opt.value === 'custom'
                                            ? isCustomSelected
                                            : formData.interval === opt.value;

                                        return (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => {
                                                    if (opt.value === 'custom') {
                                                        setFormData({ ...formData, interval: '' });
                                                    } else {
                                                        setFormData({ ...formData, interval: opt.value });
                                                    }
                                                }}
                                                className={cn(
                                                    "py-2 px-2 rounded-xl text-xs font-semibold transition-all border",
                                                    isActive
                                                        ? "bg-gradient-to-r from-neon-purple-500/20 to-neon-blue-500/20 text-neon-purple-300 border-neon-purple-500/40 shadow-glow-sm"
                                                        : "bg-white/[0.04] text-muted-foreground border-white/[0.06] hover:bg-white/[0.08] hover:text-foreground"
                                                )}
                                            >
                                                {opt.label}
                                            </button>
                                        );
                                    })}
                                </div>
                                {/* Custom input — show only when custom is selected */}
                                {!['5', '15', '30', '60'].includes(formData.interval) && (
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        required
                                        className="neon-input mt-1"
                                        value={formData.interval}
                                        onChange={e => {
                                            const val = e.target.value.replace(/\D/g, '');
                                            setFormData({ ...formData, interval: val });
                                        }}
                                        placeholder="Enter minutes"
                                        autoFocus
                                    />
                                )}
                                <p className="text-[11px] text-muted-foreground/70">How often to check for changes</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl text-sm border border-rose-500/20">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-white/[0.06] rounded-xl transition-colors">
                            Cancel
                        </button>

                        {step === 2 && (
                            <button
                                type="button"
                                onClick={() => { setStep(1); setError(null); }}
                                className="px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-white/[0.06] rounded-xl transition-colors flex items-center gap-1.5"
                                disabled={isValidating}
                            >
                                <ArrowLeft className="w-3.5 h-3.5" /> Back
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={isValidating}
                            className="gradient-btn flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isValidating && <Loader2 className="w-4 h-4 animate-spin" />}
                            {step === 1 ? 'Next' : 'Register API'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
