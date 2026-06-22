import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Shared form UI primitives — Periplus aesthetic
 */

// ── Page Header ──────────────────────────────────────────────────────────────
export function PageHeader({ title, backTo, backLabel, icon: Icon, subtitle }) {
    return (
        <div>
            <Link
                to={backTo}
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-deep font-semibold transition group mb-3"
            >
                <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                {backLabel}
            </Link>
            <div className="flex items-center gap-3">
                {Icon && (
                    <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center shrink-0">
                        <Icon size={18} className="text-primary-deep" />
                    </div>
                )}
                <div>
                    <h1 className="text-2xl font-serif font-bold text-primary-deep">{title}</h1>
                    {subtitle && <p className="text-slate-400 text-sm mt-0.5">{subtitle}</p>}
                </div>
            </div>
        </div>
    );
}

// ── Form Card Wrapper ─────────────────────────────────────────────────────────
export function FormCard({ children, onSubmit }) {
    return (
        <form
            onSubmit={onSubmit}
            className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-7 space-y-6"
        >
            {children}
        </form>
    );
}

// ── Section Divider ───────────────────────────────────────────────────────────
export function FormSection({ title, children }) {
    return (
        <div className="space-y-4">
            {title && (
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                    {title}
                </p>
            )}
            {children}
        </div>
    );
}

// ── Field ─────────────────────────────────────────────────────────────────────
export function Field({ label, error, required, hint, children }) {
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                {label}
                {required && <span className="text-accent-crimson ml-0.5">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-[11px] text-slate-400">{hint}</p>}
            {error && (
                <p className="text-xs text-accent-crimson font-medium flex items-center gap-1">
                    <span>⚠</span> {error}
                </p>
            )}
        </div>
    );
}

// ── Input Classes ─────────────────────────────────────────────────────────────
export function inputCls(error) {
    return `w-full border ${
        error
            ? "border-accent-crimson/50 bg-red-50/30 focus:ring-accent-crimson/30"
            : "border-slate-200 bg-slate-50 focus:ring-accent-gold/40 focus:border-accent-gold/50"
    } rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:bg-white transition placeholder:text-slate-400`;
}

// ── Action Buttons ────────────────────────────────────────────────────────────
// Use these class names for consistent button styling across all form pages
// btn-primary / btn-secondary are defined in index.css
