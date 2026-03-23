"use client";

import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
    size?: "sm" | "default" | "lg" | "full";
}

const sizeStyles: Record<string, string> = {
    sm: "max-w-sm",
    default: "max-w-lg",
    lg: "max-w-2xl",
    full: "max-w-[90vw] max-h-[90vh]",
};

export function Dialog({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    className,
    size = "default",
}: DialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 animate-in fade-in duration-200"
                onClick={onClose}
            />
            <div className={cn(
                "relative w-full",
                "bg-white dark:bg-zinc-900 rounded-[12px] shadow-2xl ring-1 ring-white/10",
                "animate-in fade-in zoom-in-95 duration-200",
                sizeStyles[size],
                className
            )}>
                {(title || description) && (
                    <div className="px-5 py-4 border-b border-black/5 dark:border-white/[0.06]">
                        {title && <h2 className="text-[15px] font-bold text-foreground">{title}</h2>}
                        {description && <p className="text-[12px] text-muted-foreground mt-0.5">{description}</p>}
                    </div>
                )}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/[0.06] transition-colors"
                >
                    <X className="w-4 h-4 text-muted-foreground" />
                </button>
                <div className="px-5 py-4">{children}</div>
                {footer && (
                    <div className="px-5 py-3 border-t border-black/5 dark:border-white/[0.06] flex justify-end gap-2 bg-black/[0.02]">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
