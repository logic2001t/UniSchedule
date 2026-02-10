import { StageData, StageSchedule, ScheduleSlot, DAYS, TIME_SLOTS, MAX_LABS, MAX_CLASSES } from "./types";

export function generateSchedules(stages: StageData[]): StageSchedule[] | null {
  const numDays = DAYS.length;
  const numSlots = TIME_SLOTS.length;

  // Initialize empty grids for each stage
  const schedules: StageSchedule[] = stages.map((s) => ({
    stageId: s.id,
    stageName: s.name,
    grid: Array.from({ length: numDays }, () =>
      Array.from({ length: numSlots }, () => null as ScheduleSlot | null)
    ),
  }));

  // Collect all material assignments needed
  interface Assignment {
    stageIndex: number;
    material: { id: string; name: string; teacher: string; roomType: "class" | "lab" };
    remaining: number;
  }

  const assignments: Assignment[] = [];
  stages.forEach((stage, si) => {
    stage.materials.forEach((mat) => {
      assignments.push({
        stageIndex: si,
        material: { id: mat.id, name: mat.name, teacher: mat.teacher, roomType: mat.roomType || "class" },
        remaining: mat.hoursPerWeek,
      });
    });
  });

  // Sort by remaining hours descending (hardest to place first)
  assignments.sort((a, b) => b.remaining - a.remaining);

  // Track teacher usage: teacher -> Set of "day-slot" strings
  const teacherSlots: Record<string, Set<string>> = {};
  // Track per-stage per-day usage to avoid same material twice in one day
  const stageDayMaterials: Record<string, Set<string>> = {};
  // Track room usage per time slot: "day-slot" -> { labs: count, classes: count }
  const roomUsage: Record<string, { labs: number; classes: number }> = {};

  function getSlotKey(day: number, slot: number) {
    return `${day}-${slot}`;
  }

  function getStageDayKey(stageIndex: number, day: number) {
    return `${stageIndex}-${day}`;
  }

  function canUseRoom(day: number, slot: number, roomType: "class" | "lab"): boolean {
    const key = getSlotKey(day, slot);
    const usage = roomUsage[key] || { labs: 0, classes: 0 };
    // Lab lectures split into 2 groups, so they need 2 lab rooms
    if (roomType === "lab") return (usage.labs + 2) <= MAX_LABS;
    return usage.classes < MAX_CLASSES;
  }

  function useRoom(day: number, slot: number, roomType: "class" | "lab") {
    const key = getSlotKey(day, slot);
    if (!roomUsage[key]) roomUsage[key] = { labs: 0, classes: 0 };
    // Lab lectures use 2 rooms (Group A + Group B)
    if (roomType === "lab") roomUsage[key].labs += 2;
    else roomUsage[key].classes++;
  }

  for (const assignment of assignments) {
    let placed = 0;
    const { stageIndex, material } = assignment;
    const teacherName = material.teacher.toLowerCase().trim();

    if (!teacherSlots[teacherName]) {
      teacherSlots[teacherName] = new Set();
    }

    // Try to spread across different days
    for (let d = 0; d < numDays && placed < assignment.remaining; d++) {
      const sdKey = getStageDayKey(stageIndex, d);
      if (!stageDayMaterials[sdKey]) {
        stageDayMaterials[sdKey] = new Set();
      }

      // Skip if this material already placed on this day
      if (stageDayMaterials[sdKey].has(material.id)) continue;

      for (let s = 0; s < numSlots && placed < assignment.remaining; s++) {
        const slotKey = getSlotKey(d, s);

        // Check: slot empty for this stage
        if (schedules[stageIndex].grid[d][s] !== null) continue;
        // Check: teacher not busy at this time (across all stages)
        if (teacherSlots[teacherName].has(slotKey)) continue;
        // Check: room availability
        if (!canUseRoom(d, s, material.roomType)) continue;

        // Place it
        schedules[stageIndex].grid[d][s] = {
          materialId: material.id,
          materialName: material.name,
          teacher: material.teacher,
          isLab: material.roomType === "lab",
        };
        teacherSlots[teacherName].add(slotKey);
        stageDayMaterials[sdKey].add(material.id);
        useRoom(d, s, material.roomType);
        placed++;

        // Only one slot per day per material, break to next day
        break;
      }
    }

    // If we couldn't place all, try again on any available slot
    if (placed < assignment.remaining) {
      for (let d = 0; d < numDays && placed < assignment.remaining; d++) {
        for (let s = 0; s < numSlots && placed < assignment.remaining; s++) {
          const slotKey = getSlotKey(d, s);
          if (schedules[stageIndex].grid[d][s] !== null) continue;
          if (teacherSlots[teacherName].has(slotKey)) continue;
          if (!canUseRoom(d, s, material.roomType)) continue;

          schedules[stageIndex].grid[d][s] = {
            materialId: material.id,
            materialName: material.name,
            teacher: material.teacher,
            isLab: material.roomType === "lab",
          };
          teacherSlots[teacherName].add(slotKey);
          useRoom(d, s, material.roomType);
          placed++;
        }
      }
    }

    if (placed < assignment.remaining) {
      console.warn(
        `Could not place all hours for ${material.name} (${placed}/${assignment.remaining})`
      );
    }
  }

  // Insert rest breaks: if 3+ consecutive lectures in a day, insert a break after the 2nd
  for (const schedule of schedules) {
    for (let d = 0; d < numDays; d++) {
      let consecutive = 0;
      for (let s = 0; s < numSlots; s++) {
        if (schedule.grid[d][s] !== null && !schedule.grid[d][s]?.isBreak) {
          consecutive++;
          if (consecutive === 3) {
            // Find the 3rd slot and try to make it a break by shifting or just marking
            // We'll clear the current slot and mark it as break, then try to re-place the material
            const displaced = schedule.grid[d][s];
            schedule.grid[d][s] = {
              materialId: null,
              materialName: "Break",
              teacher: "",
              isBreak: true,
            };
            // Try to place the displaced material in a later slot on the same day
            let rePlaced = false;
            for (let rs = s + 1; rs < numSlots; rs++) {
              if (schedule.grid[d][rs] === null) {
                schedule.grid[d][rs] = displaced;
                rePlaced = true;
                break;
              }
            }
            if (!rePlaced) {
              // If can't re-place, just keep the break and lose one slot
              console.warn(`Could not re-place ${displaced?.materialName} after adding break`);
            }
            consecutive = 0; // reset after break
          }
        } else {
          consecutive = 0;
        }
      }
    }
  }

  return schedules;
}
