"use client";

import React from "react";
import { cn } from "@/lib/utils";

type StatusBadgeStatus = "connected" | "disconnected" | "scanning" | "ready" | "error";

interface StatusBadgeProps {
    status: StatusBadgeStatus;
    label?: string;
    className?: string;
}

const statusStyles: Record<StatusBadgeStatus, { dot: string; text: string; label: string }> = {
    connected: {
        dot: "bg-emerald-500 animate-pulse",
        text: "text-emerald-700 dark:text-emerald-400",
        label: "Đang ở",
    },
    disconnected: {
        dot: "bg-slate-400/50",
        text: "text-slate-500",
        label: "Trống",
    },
    scanning: {
        dot: "bg-amber-500 animate-pulse",
        text: "text-amber-700 dark:text-amber-400",
        label: "Đang sửa chữa",
    },
    ready: {
        dot: "bg-blue-500",
        text: "text-blue-700 dark:text-blue-400",
        label: "Sẵn sàng",
    },
    error: {
        dot: "bg-red-500",
        text: "text-red-600 dark:text-red-400",
        label: "Lỗi",
    },
};

export function StatusBadge({
    status,
    label,
    className,
}: StatusBadgeProps) {
    const styles = statusStyles[status];
    return (
        <div className={cn("inline-flex items-center gap-2 bg-black/[0.03] dark:bg-white/[0.04] px-2.5 py-1 rounded-[6px]", className)}>
            <div className={cn("w-2 h-2 rounded-full", styles.dot)} />
            <span className={cn("font-semibold text-[12px]", styles.text)}>
                {label || styles.label}
            </span>
        </div>
    );
}
