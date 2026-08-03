"use client";

export function DifficultyRing({
  easy,
  medium,
  hard,
}: {
  easy: number;
  medium: number;
  hard: number;
}) {
  const total = easy + medium + hard;
  const radius = 76;
  const stroke = 13;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;

  const segments = [
    { value: easy, color: "#4FD1C5" },
    { value: medium, color: "#F5A623" },
    { value: hard, color: "#E8604C" },
  ];

  let cumulative = 0;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={radius * 2} height={radius * 2}>
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          stroke="#1A2029"
          strokeWidth={stroke}
          fill="transparent"
        />
        {total > 0 &&
          segments.map((seg, i) => {
            if (seg.value === 0) return null;
            const fraction = seg.value / total;
            const dash = fraction * circumference;
            const gap = circumference - dash;
            const offset = circumference * (1 - cumulative / total) + circumference * 0.25;
            cumulative += seg.value;
            return (
              <circle
                key={i}
                cx={radius}
                cy={radius}
                r={normalizedRadius}
                stroke={seg.color}
                strokeWidth={stroke}
                fill="transparent"
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
                transform={`rotate(-90 ${radius} ${radius})`}
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[30px] font-semibold text-ivory">{total}</span>
        <span className="text-[10.5px] uppercase tracking-wide text-faint">solved</span>
      </div>
    </div>
  );
}
