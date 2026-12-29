import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Refined, restrained institutional UI primitives (flat hairline craft, zero bloated shadows)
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
    primary: 'bg-[#8B3A2B] text-[#FFFFFF] hover:bg-[#5C2218] border border-[#8B3A2B]',
    secondary: 'bg-[#F8F5F0] text-[#211B19] hover:bg-[#E7E0D1] border border-[#DDD3C7]',
    gold: 'bg-[#C59643] text-[#211B19] hover:bg-[#A67B31] font-semibold border border-[#A67B31]',
    outline: 'bg-transparent text-[#8B3A2B] border border-[#8B3A2B] hover:bg-[#8B3A2B] hover:text-[#FFFFFF]',
    ghost: 'bg-transparent text-[#211B19] hover:bg-[#F8F5F0] border border-transparent',
    danger: 'bg-[#8F1D2C] text-white hover:bg-[#6E1521] border border-[#8F1D2C]',
    shok: 'bg-[#1F1F1F] text-white hover:bg-[#3A3A3A] border border-[#1F1F1F]',
  };
  const sizes = {
    sm: 'px-3.5 py-2 text-xs sm:text-sm min-h-[38px]',
    md: 'px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-7 py-3 text-sm sm:text-base min-h-[48px]',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium tracking-[0.01em] transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl bg-white border border-[#E6DED4]',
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
    burgundy: 'bg-[#8B3A2B]/[0.07] text-[#8B3A2B] border-[#8B3A2B]/20',
    gold: 'bg-[#C59643]/[0.12] text-[#6E4D18] border-[#C59643]/35',
    green: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    amber: 'bg-amber-50 text-amber-900 border-amber-300',
    neutral: 'bg-[#F8F5F0] text-[#4D4440] border-[#DDD3C7]',
    red: 'bg-red-50 text-red-900 border-red-200',
    shok: 'bg-[#EBEAE6] text-[#1F1F1F] border-[#CFCBC4]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-medium tracking-[0.02em]',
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
    <div className={cn('mb-8', align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl')}>
      {eyebrow && (
        <p
          className={cn(
            'text-[11px] font-mono font-medium uppercase tracking-[0.16em] mb-2.5',
            calm ? 'text-[#555555]' : 'text-[#825D1F]'
          )}
        >
          {eyebrow}
        </p>
      )}
      <Tag
        className={cn(
          'font-display font-medium tracking-[-0.02em] leading-[1.12]',
          as === 'h1' ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl',
          calm ? 'text-[#1F1F1F]' : 'text-[#5C2218]'
        )}
      >
        {title}
      </Tag>
      {subtitle && (
        <p className={cn('mt-3 text-sm sm:text-base leading-relaxed', calm ? 'text-[#555555]' : 'text-[#5A504B]')}>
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
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#3A312D]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full rounded-lg border border-[#D4C8BA] bg-white px-3.5 py-2.5 text-sm text-[#211B19] placeholder:text-[#6B625D] focus:border-[#8B3A2B] focus:ring-2 focus:ring-[#8B3A2B]/15 outline-none min-h-[42px]',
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
        <label htmlFor={selectId} className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#3A312D]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg border border-[#D4C8BA] bg-white px-3.5 py-2.5 text-sm text-[#211B19] focus:border-[#8B3A2B] focus:ring-2 focus:ring-[#8B3A2B]/15 outline-none min-h-[42px]',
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
        <label htmlFor={areaId} className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#3A312D]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={cn(
          'w-full rounded-lg border border-[#D4C8BA] bg-white px-3.5 py-2.5 text-sm text-[#211B19] placeholder:text-[#6B625D] focus:border-[#8B3A2B] focus:ring-2 focus:ring-[#8B3A2B]/15 outline-none min-h-[96px]',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C2218]/45 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={cn(
          'relative w-full rounded-xl bg-[#FFFFFF] border border-[#E6DED4] shadow-2xl max-h-[90vh] overflow-y-auto',
          wide ? 'max-w-3xl' : 'max-w-xl'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E6DED4] bg-[#FFFFFF] px-6 py-4">
          <h3 id={titleId} className="font-display text-2xl font-medium text-[#5C2218]">
            {title}
          </h3>
          <button
            type="button"
            ref={closeBtnRef}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#5A504B] hover:bg-[#EDE7DA] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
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
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border-y border-[#E6DED4] py-10 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div className="flex items-start gap-4 max-w-xl">
        <Icon className="h-5 w-5 text-[#8B3A2B] shrink-0 mt-1" />
        <div>
          <h3 className="font-display text-xl font-medium text-[#211B19]">{title}</h3>
          <p className="mt-1 text-sm text-[#5A504B] leading-relaxed">{description}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
