"use client";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  selected?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = "", selected, onClick }: CardProps) {
  const interactive = onClick !== undefined;
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-2xl border transition-all duration-200
        ${interactive ? "cursor-pointer hover:shadow-md hover:border-brand-300 active:scale-[0.99]" : ""}
        ${selected ? "border-brand-500 ring-2 ring-brand-200 shadow-md" : "border-slate-200 shadow-sm"}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
