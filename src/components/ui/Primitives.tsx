import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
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
    primary: 'bg-[#641E32] text-[#FAF7F0] hover:bg-[#4A1424] shadow-sm border border-[#641E32]',
    secondary: 'bg-[#F3EDE0] text-[#292929] hover:bg-[#E5DCCB] border border-[#D8CCB7]',
    gold: 'bg-[#C49A45] text-[#292929] hover:bg-[#B28836] font-semibold shadow-sm border border-[#C49A45]',
    outline: 'bg-transparent text-[#641E32] border border-[#641E32] hover:bg-[#641E32] hover:text-[#FAF7F0]',
    ghost: 'bg-transparent text-[#292929] hover:bg-[#F3EDE0]',
    danger: 'bg-[#8F1D2C] text-white hover:bg-[#6E1521]',
    shok: 'bg-[#222222] text-white hover:bg-[#3A3A3A] border border-[#222222]',
  };
  const sizes = {
    sm: 'px-3.5 py-2 text-sm min-h-[40px] sm:min-h-[38px]',
    md: 'px-5 py-2.5 text-sm min-h-[44px]',
    lg: 'px-7 py-3.5 text-base min-h-[50px]',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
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
        'rounded-xl bg-white border border-[#E5DCCB] shadow-[0_2px_12px_rgba(41,41,41,0.04)]',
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
    burgundy: 'bg-[#641E32]/10 text-[#641E32] border-[#641E32]/20',
    gold: 'bg-[#C49A45]/15 text-[#6E5118] border-[#C49A45]/40',
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-50 text-amber-900 border-amber-300',
    neutral: 'bg-[#F3EDE0] text-[#4E4742] border-[#D8CCB7]',
    red: 'bg-red-50 text-red-800 border-red-200',
    shok: 'bg-[#E9E7E3] text-[#222222] border-[#CFCBC4]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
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
  align = 'center',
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
        <p
          className={cn(
            'text-xs font-semibold uppercase tracking-[0.18em] mb-2',
            calm ? 'text-[#555555]' : 'text-[#7A5B1F]'
          )}
        >
          {eyebrow}
        </p>
      )}
      <Tag
        className={cn(
          'font-display font-semibold tracking-tight',
          as === 'h1' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl',
          calm ? 'text-[#222222]' : 'text-[#641E32]'
        )}
      >
        {title}
      </Tag>
      {align === 'center' && !calm && (
        <div className="ornament-rule max-w-[160px] mx-auto my-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-[#C49A45]" aria-hidden="true" />
        </div>
      )}
      {subtitle && (
        <p className={cn('mt-2 text-base leading-relaxed', calm ? 'text-[#555555]' : 'text-[#5C5550]')}>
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
        <label htmlFor={inputId} className="block text-sm font-medium text-[#292929]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full rounded-lg border border-[#D8CCB7] bg-white px-3.5 py-2.5 text-sm text-[#292929] placeholder:text-[#6B625D] focus:border-[#641E32] focus:ring-2 focus:ring-[#C49A45]/30 outline-none min-h-[44px]',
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
        <label htmlFor={selectId} className="block text-sm font-medium text-[#292929]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg border border-[#D8CCB7] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#641E32] focus:ring-2 focus:ring-[#C49A45]/30 outline-none min-h-[44px]',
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
        <label htmlFor={areaId} className="block text-sm font-medium text-[#292929]">
          {label}
          {props.required && <span className="text-[#8F1D2C] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        className={cn(
          'w-full rounded-lg border border-[#D8CCB7] bg-white px-3.5 py-2.5 text-sm text-[#292929] placeholder:text-[#6B625D] focus:border-[#641E32] focus:ring-2 focus:ring-[#C49A45]/30 outline-none min-h-[96px]',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={cn(
          'relative w-full rounded-2xl bg-[#FAF7F0] border border-[#E5DCCB] shadow-2xl max-h-[90vh] overflow-y-auto',
          wide ? 'max-w-3xl' : 'max-w-xl'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E5DCCB] bg-[#FAF7F0]/95 backdrop-blur px-6 py-4">
          <h3 id={titleId} className="font-display text-2xl font-semibold text-[#641E32]">
            {title}
          </h3>
          <button
            type="button"
            ref={closeBtnRef}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#5C5550] hover:bg-[#E5DCCB]/60 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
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
    <div className="rounded-2xl border border-dashed border-[#D8CCB7] bg-white/90 p-10 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EDE0] text-[#641E32]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-xl font-semibold text-[#292929]">{title}</h3>
      <p className="mt-2 max-w-md mx-auto text-sm text-[#5C5550] leading-relaxed">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
