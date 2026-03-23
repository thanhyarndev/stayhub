"use client";

import React from "react";
import { cn } from "@/lib/utils";

type GlassCardVariant = "default" | "raised" | "inset";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: GlassCardVariant;
    children: React.ReactNode;
}

const variantStyles: Record<GlassCardVariant, string> = {
    default:
        "bg-white dark:bg-neutral-900 ring-1 ring-black/[0.08] dark:ring-white/10 rounded-[10px] shadow-sm",
    raised:
        "bg-white dark:bg-neutral-900 ring-1 ring-black/[0.08] dark:ring-white/10 rounded-xl shadow-md hover:shadow-lg transition-shadow",
    inset:
        "bg-white dark:bg-neutral-950 ring-1 ring-black/[0.06] dark:ring-white/5 rounded-[16px]",
};

export function GlassCard({
    variant = "default",
    className,
    children,
    ...props
}: GlassCardProps) {
    return (
        <div
            className={cn(variantStyles[variant], "p-4", className)}
            {...props}
        >
            {children}
        </div>
    );
}
