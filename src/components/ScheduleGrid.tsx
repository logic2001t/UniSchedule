import { StageSchedule, DAYS, TIME_SLOTS } from "@/lib/types";
import * as XLSX from "xlsx";
import { Download } from "lucide-react";

interface ScheduleGridProps {
  schedule: StageSchedule;
  stageIndex: number;
}

const STAGE_BG = [
  "bg-stage-1/10 border-stage-1/30",
  "bg-stage-2/10 border-stage-2/30",
  "bg-stage-3/10 border-stage-3/30",
  "bg-stage-4/10 border-stage-4/30",
];

const STAGE_ACCENT = [
  "bg-stage-1 text-primary-foreground",
  "bg-stage-2 text-secondary-foreground",
  "bg-stage-3 text-secondary-foreground",
  "bg-stage-4 text-secondary-foreground",
];

const ScheduleGrid = ({ schedule, stageIndex }: ScheduleGridProps) => {
  const handleExportToExcel = () => {
    // Create worksheet data
    const wsData: any[][] = [];
    
    // Add header row
    const headerRow = ["Time", ...DAYS];
    wsData.push(headerRow);
    
    // Add data rows
    TIME_SLOTS.forEach((time, slotIndex) => {
      const row = [time];
      DAYS.forEach((_, dayIndex) => {
        const slot = schedule.grid[dayIndex]?.[slotIndex];
        if (slot) {
          if (slot.isBreak) {
            row.push("☕ Break");
          } else {
            const cellContent = `${slot.materialName}\n${slot.teacher}${
              slot.isLab ? "\n(Lab - Group A/B)" : ""
            }`;
            row.push(cellContent);
          }
        } else {
          row.push("—");
        }
      });
      wsData.push(row);
    });
    
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // Set column widths
    ws["!cols"] = [
      { wch: 8 },  // Time column
      ...DAYS.map(() => ({ wch: 20 })) // Day columns
    ];
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, schedule.stageName);
    
    // Generate filename with stage name
    const filename = `${schedule.stageName.replace(/\s+/g, "_")}_Schedule.xlsx`;
    
    // Save file
    XLSX.writeFile(wb, filename);
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <div
        className={`px-4 sm:px-5 py-3 font-semibold text-sm ${STAGE_ACCENT[stageIndex]} flex items-center justify-between`}
      >
        <span>{schedule.stageName}</span>
        <button
          onClick={handleExportToExcel}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/20 hover:bg-white/30 transition-colors text-xs font-medium"
          title="Export to Excel"
        >
          <Download size={14} />
          <span className="hidden sm:inline">Export Excel</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm min-w-[600px]">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-2 sm:px-3 py-2 text-left text-[10px] sm:text-xs font-medium text-muted-foreground w-16 sm:w-20">
                Time
              </th>
              {DAYS.map((day) => (
                <th
                  key={day}
                  className="px-2 sm:px-3 py-2 text-center text-[10px] sm:text-xs font-medium text-muted-foreground"
                >
                  {day.slice(0, 3)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map((time, slotIndex) => (
              <tr key={time} className="border-b last:border-b-0">
                <td className="px-2 sm:px-3 py-2 text-[10px] sm:text-xs font-mono text-muted-foreground whitespace-nowrap">
                  {time}
                </td>
                {DAYS.map((_, dayIndex) => {
                  const slot = schedule.grid[dayIndex]?.[slotIndex];
                  return (
                    <td key={dayIndex} className="px-1 py-1 text-center">
                      {slot ? (
                        slot.isBreak ? (
                          <div className="rounded-lg border border-dashed border-muted-foreground/30 px-1.5 sm:px-2 py-1 sm:py-1.5 bg-muted/50">
                            <div className="font-medium text-[10px] sm:text-xs text-muted-foreground italic">
                              ☕ Break
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`rounded-lg border px-1.5 sm:px-2 py-1 sm:py-1.5 ${STAGE_BG[stageIndex]}`}
                          >
                            <div className="font-medium text-[10px] sm:text-xs leading-tight">
                              {slot.materialName}
                            </div>
                            <div className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5 truncate">
                              {slot.teacher}
                            </div>
                            {slot.isLab && (
                              <div className="flex gap-1 mt-1 justify-center flex-wrap">
                                <span className="text-[8px] sm:text-[9px] font-semibold px-1 py-0.5 rounded bg-primary/15 text-primary">
                                  Grp A
                                </span>
                                <span className="text-[8px] sm:text-[9px] font-semibold px-1 py-0.5 rounded bg-accent/50 text-accent-foreground">
                                  Grp B
                                </span>
                              </div>
                            )}
                          </div>
                        )
                      ) : (
                        <div className="text-muted-foreground/30 text-xs">—</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScheduleGrid;
