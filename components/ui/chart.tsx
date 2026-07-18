"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ChartProps extends React.HTMLAttributes<HTMLDivElement> {
  type: "progress-ring" | "bar" | "line" | "donut";
  title?: string;
  value?: string | number;
  subtitle?: string;
  percentage?: number;
  data?: Array<{ label: string; value: number; color?: string }>;
  accentColor?: string;
}

export function Chart({
  type,
  title,
  value,
  subtitle,
  percentage = 70,
  data = [],
  accentColor = "#1ab293",
  className,
  ...props
}: ChartProps) {
  if (type === "progress-ring") {
    // Standard circular progress ring
    const radius = 36;
    const stroke = 6;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className={cn("flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5", className)} {...props}>
        <div className="relative flex items-center justify-center">
          <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
            <circle
              stroke="#eff6f3"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke={accentColor}
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + " " + circumference}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-sm font-extrabold text-[#1c2421]">{value}</span>
          </div>
        </div>
        {title && <span className="text-[11px] font-bold text-[#687771] mt-3.5 tracking-wide uppercase">{title}</span>}
        {subtitle && <span className="text-[10px] text-[#687771]/60 mt-0.5">{subtitle}</span>}
      </div>
    );
  }

  if (type === "bar") {
    // Vertical bar chart
    const maxVal = Math.max(...data.map(d => d.value), 1);
    return (
      <div className={cn("p-5 bg-white rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5", className)} {...props}>
        <div className="flex justify-between items-center mb-5">
          {title && <h4 className="text-[13px] font-extrabold text-[#1c2421] tracking-tight">{title}</h4>}
          {subtitle && <span className="text-[11px] font-bold text-[#687771] bg-primary/10 px-2.5 py-1 rounded-lg text-primary">{subtitle}</span>}
        </div>
        <div className="flex items-end justify-between h-36 pt-4 gap-2">
          {data.map((item, idx) => {
            const barHeight = (item.value / maxVal) * 100;
            return (
              <div key={idx} className="flex flex-col items-center flex-1 group">
                <div className="w-full bg-[#f3f8f6] rounded-t-lg h-full flex items-end relative overflow-hidden">
                  <div
                    className="w-full rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: item.color || accentColor,
                    }}
                  />
                </div>
                <span className="text-[10px] font-bold text-[#687771] mt-2 tracking-wide uppercase">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "donut") {
    // Circular donut segment
    const radius = 50;
    const strokeWidth = 10;
    const normalizedRadius = radius - strokeWidth;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className={cn("p-5 bg-white rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5 flex flex-col items-center justify-center", className)} {...props}>
        {title && <h4 className="text-[13px] font-extrabold text-[#1c2421] tracking-tight mb-4 text-left w-full">{title}</h4>}
        <div className="relative flex items-center justify-center h-32 w-32">
          <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
            <circle
              stroke="#eff6f3"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke={accentColor}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference + " " + circumference}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-xl font-extrabold text-[#1c2421]">{value || `${percentage}%`}</span>
            {subtitle && <span className="text-[10px] text-[#687771] font-semibold mt-0.5">{subtitle}</span>}
          </div>
        </div>
      </div>
    );
  }

  // Default Line/Area Preview
  return (
    <div className={cn("p-5 bg-white rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5", className)} {...props}>
      <div className="flex justify-between items-start mb-4">
        <div>
          {title && <h4 className="text-[11px] font-bold text-[#687771] uppercase tracking-wider">{title}</h4>}
          {value && <span className="text-2xl font-black text-[#1c2421] mt-1 block">{value}</span>}
        </div>
        {subtitle && (
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
            {subtitle}
          </span>
        )}
      </div>
      {/* Decorative Sparkline */}
      <div className="h-16 w-full flex items-end overflow-hidden mt-4">
        <svg viewBox="0 0 100 30" className="w-full h-full text-primary" preserveAspectRatio="none">
          <path
            d="M0,25 Q15,5 30,18 T60,8 T90,22 L100,15 L100,30 L0,30 Z"
            fill="url(#sparkline-grad)"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.15" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
