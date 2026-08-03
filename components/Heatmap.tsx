"use client";

import { useMemo, useState } from "react";
import { DayActivity } from "@/lib/aggregate";

const SCORE_COLORS = ["#161B24", "#4A3313", "#7A551C", "#B9801D", "#F5A623"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface Cell {
  activity: DayActivity | null;
}

export function Heatmap({ activity }: { activity: DayActivity[] }) {
  const [hovered, setHovered] = useState<DayActivity | null>(null);

  const { weeks, monthLabels } = useMemo(() => {
    if (activity.length === 0) return { weeks: [] as Cell[][], monthLabels: [] as { index: number; label: string }[] };

    const firstDate = new Date(activity[0].dateISO);
    const leadingEmpty = firstDate.getDay(); // 0 = Sunday

    const cells: Cell[] = [
      ...Array.from({ length: leadingEmpty }, () => ({ activity: null })),
      ...activity.map((a) => ({ activity: a })),
    ];

    const weeksArr: Cell[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeksArr.push(cells.slice(i, i + 7));
    }

    const labels: { index: number; label: string }[] = [];
    let lastMonth = -1;
    weeksArr.forEach((week, wi) => {
      const firstReal = week.find((c) => c.activity);
      if (!firstReal?.activity) return;
      const month = new Date(firstReal.activity.dateISO).getMonth();
      if (month !== lastMonth) {
        labels.push({ index: wi, label: MONTH_NAMES[month] });
        lastMonth = month;
      }
    });

    return { weeks: weeksArr, monthLabels: labels };
  }, [activity]);

  return (
    <div className="relative w-full overflow-x-auto pb-2">
      <div className="inline-flex flex-col gap-1" style={{ minWidth: weeks.length * 13 }}>
        <div className="relative h-4">
          {monthLabels.map(({ index, label }) => (
            <span
              key={index}
              className="absolute text-[10.5px] text-faint"
              style={{ left: index * 13 }}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex gap-[3px]">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((cell, di) => (
                <div
                  key={di}
                  onMouseEnter={() => cell.activity && setHovered(cell.activity)}
                  onMouseLeave={() => setHovered(null)}
                  className="h-[10px] w-[10px] rounded-[2px] transition-transform hover:scale-125"
                  style={{
                    backgroundColor: cell.activity
                      ? SCORE_COLORS[cell.activity.score]
                      : "transparent",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10.5px] text-faint">
          <span>Less</span>
          {SCORE_COLORS.map((c, i) => (
            <div key={i} className="h-[10px] w-[10px] rounded-[2px]" style={{ backgroundColor: c }} />
          ))}
          <span>More</span>
        </div>
        <div className="h-4 text-[11.5px] text-muted">
          {hovered
            ? `${hovered.dateISO} — ${hovered.focusMinutes}m focus, ${hovered.tasksCompleted} tasks, ${hovered.codingSolved} solved, ${hovered.readingMinutes}m reading`
            : ""}
        </div>
      </div>
    </div>
  );
}
