"use client";

import { motion } from "framer-motion";
import { cn, formatClock } from "@/lib/utils";
import { PomodoroPhase } from "@/lib/types";

const PHASE_COLOR: Record<PomodoroPhase, string> = {
  focus: "#F5A623",
  break: "#4FD1C5",
  longBreak: "#4FD1C5",
};

const PHASE_LABEL: Record<PomodoroPhase, string> = {
  focus: "Focus session",
  break: "Short break",
  longBreak: "Long break",
};

export function PomodoroRing({
  phase,
  secondsLeft,
  totalSeconds,
  isRunning,
}: {
  phase: PomodoroPhase;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
}) {
  const radius = 130;
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;
  const dashoffset = circumference * (1 - progress);
  const color = PHASE_COLOR[phase];

  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        animate={isRunning ? { opacity: [0.5, 0.85, 0.5] } : { opacity: 0.35 }}
        transition={{ duration: 4.5, repeat: isRunning ? Infinity : 0, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${color}44, transparent 70%)` }}
      />
      <svg
        width={radius * 2}
        height={radius * 2}
        className={cn(isRunning && "animate-breathe")}
      >
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          stroke="#1A2029"
          strokeWidth={stroke}
          fill="transparent"
        />
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          stroke={color}
          strokeWidth={stroke}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform={`rotate(-90 ${radius} ${radius})`}
          style={{ transition: "stroke-dashoffset 0.9s linear, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[54px] font-semibold tabular-nums text-ivory">
          {formatClock(secondsLeft)}
        </span>
        <span
          className="mt-1 text-[12px] font-medium uppercase tracking-[0.14em]"
          style={{ color }}
        >
          {PHASE_LABEL[phase]}
        </span>
      </div>
    </div>
  );
}
