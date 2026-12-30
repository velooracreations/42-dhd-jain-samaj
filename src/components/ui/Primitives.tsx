import React, { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold' | 'danger' | 'shok';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#1E3A8A] text-white hover:bg-[#172554] border border-[#1E3A8A] shadow-sm',
    secondary: 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0] border border-[#E2E8F0]',
    gold: 'bg-[#C28E36] text-white hover:bg-[#A8792A] font-semibold border border-[#C28E36]',
    outline: 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#1E3A8A] hover:text-[#1E3A8A]',
    ghost: 'bg-transparent text-[#334155] hover:text-[#0F172A] hover:bg-[#F1F5F9] border border-transparent',
    danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
    shok: 'bg-[#18181B] text-white hover:bg-[#27272A] border border-[#18181B]',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px]',
    md: 'px-4 py-2 text-xs sm:text-sm min-h-[38px]',
    lg: 'px-5 py-2.5 text-sm min-h-[42px]',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 active:scale-[0.985] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

// Signature Button-in-Button trailing-icon island pill CTA
export function IslandLink({
  to,
  children,
  tone = 'dark',
  className,
}: {
  to: string;
  children: React.ReactNode;
  tone?: 'dark' | 'light' | 'sandstone' | 'calm';
  className?: string;
}) {
  const styles = {
    dark: 'bg-[#0F172A] text-[#F8FAFC] hover:bg-[#1E293B]',
    light: 'bg-white text-[#0F172A] hover:bg-[#F8FAFC]',
    sandstone: 'bg-[#1E3A8A] text-white hover:bg-[#172554]',
    calm: 'bg-[#1F1F1F] text-white hover:bg-[#383838]',
  };
  const orbStyles = {
    dark: 'bg-white/12 text-[#E7C88B]',
    light: 'bg-[#0F172A]/8 text-[#0F172A]',
    sandstone: 'bg-white/15 text-white',
    calm: 'bg-white/15 text-white',
  };
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center justify-between gap-2.5 rounded-full pl-4 pr-1.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] min-h-[40px]',
        styles[tone],
        className
      )}
    >
      <span>{children}</span>
      <span
        className={cn(
          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105',
          orbStyles[tone]
        )}
      >
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
      </span>
    </Link>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl bg-white border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-18px_rgba(15,23,42,0.12)]',
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  tone = 'burgundy',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: 'burgundy' | 'gold' | 'green' | 'amber' | 'neutral' | 'red' | 'shok';
}) {
  const tones = {
    burgundy: 'bg-[#1E3A8A]/[0.09] text-[#172554] ring-[#1E3A8A]/20',
    gold: 'bg-[#C28E36]/[0.14] text-[#78350F] ring-[#C28E36]/30',
    green: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
    amber: 'bg-amber-50 text-amber-900 ring-amber-200',
    neutral: 'bg-[#F1F5F9] text-[#334155] ring-[#0F172A]/10',
    red: 'bg-red-50 text-red-900 ring-red-200',
    shok: 'bg-[#EBEAE6] text-[#1F1F1F] ring-[#CFCBC4]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full ring-1 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em]',
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  calm = false,
  as = 'h2',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  calm?: boolean;
  as?: 'h1' | 'h2';
}) {
  const Tag = as;
  return (
    <div className={cn('mb-4 sm:mb-5', align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl')}>
      {eyebrow && (
        <span
          className={cn(
            'inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] mb-1.5',
            calm
              ? 'bg-[#EBEAE6] text-[#333333]'
              : 'bg-[#0F172A]/[0.06] text-[#78350F] ring-1 ring-[#0F172A]/[0.08]'
          )}
        >
          {eyebrow}
        </span>
      )}
      <Tag
        className={cn(
          'font-display font-semibold tracking-[-0.02em] leading-[1.18]',
          as === 'h1' ? 'text-xl sm:text-2xl lg:text-[28px]' : 'text-lg sm:text-xl lg:text-2xl',
          calm ? 'text-[#1F1F1F]' : 'text-[#0F172A]'
        )}
      >
        {title}
      </Tag>
      {subtitle && (
        <p className={cn('mt-1.5 text-xs sm:text-sm leading-relaxed', calm ? 'text-[#444444]' : 'text-[#334155]')}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Input({
  label,
  className,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const autoId = useId();
  const inputId = id || props.name || autoId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#334155]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full rounded-lg ring-1 ring-[#0F172A]/15 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:ring-2 focus:ring-[#1E3A8A]/50 outline-none min-h-[40px] transition-shadow',
          className
        )}
        {...props}
      />
    </div>
  );
}

export function Select({
  label,
  className,
  id,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const autoId = useId();
  const selectId = id || props.name || autoId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#334155]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg ring-1 ring-[#0F172A]/15 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:ring-2 focus:ring-[#1E3A8A]/50 outline-none min-h-[40px]',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({
  label,
  className,
  id,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const autoId = useId();
  const areaId = id || props.name || autoId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={areaId} className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#334155]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={cn(
          'w-full rounded-lg ring-1 ring-[#0F172A]/15 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:ring-2 focus:ring-[#1E3A8A]/50 outline-none min-h-[88px]',
          className
        )}
        {...props}
      />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const titleId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={cn(
          'relative w-full rounded-2xl p-1 bg-white/20 ring-1 ring-white/25 max-h-[90vh] overflow-y-auto',
          wide ? 'max-w-3xl' : 'max-w-xl'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-[calc(1rem-4px)] bg-[#F8FAFC] overflow-hidden">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#0F172A]/10 bg-[#F8FAFC]/95 backdrop-blur px-5 py-3">
            <h3 id={titleId} className="font-display text-lg font-semibold text-[#0F172A]">
              {title}
            </h3>
            <button
              type="button"
              ref={closeBtnRef}
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full p-2 text-[#334155] hover:bg-[#0F172A]/8 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
          <div className="p-4 sm:p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bezel-outer">
      <div className="bezel-inner p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-xl">
          <div className="h-9 w-9 rounded-full bg-[#0F172A]/[0.05] text-[#0F172A] flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F172A]">{title}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[#334155] leading-relaxed">{description}</p>
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
