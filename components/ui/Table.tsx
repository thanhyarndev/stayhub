"use client";

import React from "react";
import { cn } from "@/lib/utils";

/* ─── Table Root ─── */
interface TableProps extends React.HTMLAttributes<HTMLTableElement> { }

export function Table({ className, ...props }: TableProps) {
    return (
        <div className="w-full overflow-auto rounded-[8px] ring-1 ring-black/[0.08] dark:ring-white/10">
            <table className={cn("w-full caption-bottom text-[13px]", className)} {...props} />
        </div>
    );
}

/* ─── Head ─── */
export function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
    return <thead className={cn("border-b border-black/[0.06] dark:border-white/[0.06] bg-black/[0.02] dark:bg-white/[0.02]", className)} {...props} />;
}

/* ─── Body ─── */
export function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
    return <tbody className={cn("[&>tr:last-child]:border-0 bg-white dark:bg-zinc-900/50", className)} {...props} />;
}

/* ─── Row ─── */
export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
    return (
        <tr
            className={cn(
                "border-b border-black/[0.04] dark:border-white/[0.04] transition-colors",
                "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]",
                className
            )}
            {...props}
        />
    );
}

/* ─── Head Cell ─── */
export function TableHead({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            className={cn(
                "h-10 px-4 text-left align-middle text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground",
                className
            )}
            {...props}
        />
    );
}

/* ─── Body Cell ─── */
export function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td className={cn("px-4 py-3 align-middle font-medium text-foreground", className)} {...props} />
    );
}
