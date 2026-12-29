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
    primary: 'bg-[#1C1614] text-[#F7F3EC] hover:bg-[#2D2420] border border-[#1C1614]',
    secondary: 'bg-[#EDE7DC] text-[#1C1614] hover:bg-[#E2DBD0] border border-transparent',
    gold: 'bg-[#C49A52] text-[#1C1614] hover:bg-[#B48A42] font-semibold border border-[#C49A52]',
    outline: 'bg-transparent text-[#1C1614] border border-[#1C1614]/25 hover:border-[#1C1614] hover:bg-[#1C1614]/[0.04]',
    ghost: 'bg-transparent text-[#1C1614] hover:bg-[#1C1614]/[0.05] border border-transparent',
    danger: 'bg-[#8F1D2C] text-white hover:bg-[#6E1521] border border-[#8F1D2C]',
    shok: 'bg-[#1F1F1F] text-white hover:bg-[#3A3A3A] border border-[#1F1F1F]',
  };
  const sizes = {
    sm: 'px-4 py-2 text-xs sm:text-sm min-h-[38px]',
    md: 'px-5 py-2.5 text-sm min-h-[44px]',
    lg: 'px-7 py-3 text-sm sm:text-base min-h-[50px]',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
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
    dark: 'bg-[#1C1614] text-[#F7F3EC] hover:bg-[#2D2420]',
    light: 'bg-white text-[#1C1614] hover:bg-[#F7F3EC]',
    sandstone: 'bg-[#8F3B29] text-white hover:bg-[#6E2A1C]',
    calm: 'bg-[#1F1F1F] text-white hover:bg-[#383838]',
  };
  const orbStyles = {
    dark: 'bg-white/12 text-[#E8CCA0]',
    light: 'bg-[#1C1614]/8 text-[#1C1614]',
    sandstone: 'bg-white/15 text-white',
    calm: 'bg-white/15 text-white',
  };
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center justify-between gap-4 rounded-full pl-6 pr-2 py-2 text-sm font-semibold transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] min-h-[48px]',
        styles[tone],
        className
      )}
    >
      <span>{children}</span>
      <span
        className={cn(
          'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105',
          orbStyles[tone]
        )}
      >
        <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
      </span>
    </Link>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[1.5rem] bg-white ring-1 ring-[#1C1614]/[0.07] shadow-[0_8px_30px_-18px_rgba(28,22,20,0.16)]',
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
    burgundy: 'bg-[#8F3B29]/[0.09] text-[#6E2A1C] ring-[#8F3B29]/20',
    gold: 'bg-[#C49A52]/[0.14] text-[#6E4D18] ring-[#C49A52]/30',
    green: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
    amber: 'bg-amber-50 text-amber-900 ring-amber-200',
    neutral: 'bg-[#EDE7DC] text-[#4D4440] ring-[#1C1614]/10',
    red: 'bg-red-50 text-red-900 ring-red-200',
    shok: 'bg-[#EBEAE6] text-[#1F1F1F] ring-[#CFCBC4]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full ring-1 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]',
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
    <div className={cn('mb-10', align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl')}>
      {eyebrow && (
        <span
          className={cn(
            'inline-block rounded-full px-3.5 py-1 text-[10px] font-mono font-medium uppercase tracking-[0.2em] mb-4',
            calm
              ? 'bg-[#EBEAE6] text-[#4A4A4A]'
              : 'bg-[#1C1614]/[0.05] text-[#7A5820] ring-1 ring-[#1C1614]/[0.07]'
          )}
        >
          {eyebrow}
        </span>
      )}
      <Tag
        className={cn(
          'font-display font-medium tracking-[-0.025em] leading-[1.08]',
          as === 'h1' ? 'text-4xl sm:text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl lg:text-5xl',
          calm ? 'text-[#1F1F1F]' : 'text-[#1C1614]'
        )}
      >
        {title}
      </Tag>
      {subtitle && (
        <p className={cn('mt-4 text-base sm:text-lg leading-relaxed', calm ? 'text-[#555555]' : 'text-[#5E534C]')}>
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
        <label htmlFor={inputId} className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D4440]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full rounded-xl ring-1 ring-[#1C1614]/15 bg-white px-4 py-3 text-sm text-[#1C1614] placeholder:text-[#786D66] focus:ring-2 focus:ring-[#8F3B29]/50 outline-none min-h-[46px] transition-shadow',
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
        <label htmlFor={selectId} className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D4440]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-xl ring-1 ring-[#1C1614]/15 bg-white px-4 py-3 text-sm text-[#1C1614] focus:ring-2 focus:ring-[#8F3B29]/50 outline-none min-h-[46px]',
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
        <label htmlFor={areaId} className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D4440]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={cn(
          'w-full rounded-xl ring-1 ring-[#1C1614]/15 bg-white px-4 py-3 text-sm text-[#1C1614] placeholder:text-[#786D66] focus:ring-2 focus:ring-[#8F3B29]/50 outline-none min-h-[104px]',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1614]/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={cn(
          'relative w-full rounded-[2rem] p-1.5 bg-white/20 ring-1 ring-white/25 max-h-[90vh] overflow-y-auto',
          wide ? 'max-w-3xl' : 'max-w-xl'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-[calc(2rem-6px)] bg-[#F7F3EC] overflow-hidden">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#1C1614]/10 bg-[#F7F3EC]/95 backdrop-blur px-6 py-4">
            <h3 id={titleId} className="font-display text-2xl font-medium text-[#1C1614]">
              {title}
            </h3>
            <button
              type="button"
              ref={closeBtnRef}
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full p-2.5 text-[#5E534C] hover:bg-[#1C1614]/8 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
          <div className="p-6">{children}</div>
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
      <div className="bezel-inner p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-xl">
          <div className="h-11 w-11 rounded-full bg-[#1C1614]/[0.05] text-[#1C1614] flex items-center justify-center shrink-0">
            <Icon className="h-5 w-5" strokeWidth={1.4} />
          </div>
          <div>
            <h3 className="font-display text-xl font-medium text-[#1C1614]">{title}</h3>
            <p className="mt-1.5 text-sm text-[#5E534C] leading-relaxed">{description}</p>
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
