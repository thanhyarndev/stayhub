"use client";

import React from "react";
import { cn } from "@/lib/utils";

type InputState = "default" | "success" | "error" | "warning";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: React.ReactNode;
    state?: InputState;
    helperText?: string;
}

const stateRing: Record<InputState, string> = {
    default: "ring-black/[0.12] dark:ring-white/10 focus:ring-primary/30",
    success: "ring-green-500/40 focus:ring-green-500/60",
    error: "ring-red-500/40 focus:ring-red-500/60",
    warning: "ring-amber-500/40 focus:ring-amber-500/60",
};

const helperColor: Record<InputState, string> = {
    default: "text-muted-foreground",
    success: "text-green-500",
    error: "text-red-500",
    warning: "text-amber-500",
};

export function Input({
    icon,
    state = "default",
    helperText,
    className,
    ...props
}: InputProps) {
    const baseClasses = cn(
        "w-full h-11 text-[14px] font-medium",
        "bg-black/[0.03] dark:bg-white/[0.06] ring-1 rounded-[6px]",
        stateRing[state],
        "text-foreground placeholder:text-muted-foreground/50",
        "focus:outline-none focus:ring-2",
        "disabled:opacity-50 disabled:pointer-events-none",
        "transition-all duration-200"
    );

    const input = icon ? (
        <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {icon}
            </div>
            <input
                className={cn(baseClasses, "pl-10 pr-3", className)}
                {...props}
            />
        </div>
    ) : (
        <input
            className={cn(baseClasses, "px-3", className)}
            {...props}
        />
    );

    if (helperText) {
        return (
            <div>
                {input}
                <p className={cn("mt-1.5 text-[11px] font-medium px-1", helperColor[state])}>
                    {helperText}
                </p>
            </div>
        );
    }

    return input;
}
