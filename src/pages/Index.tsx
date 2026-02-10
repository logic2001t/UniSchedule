import { useState, useCallback } from "react";
import { StageData, Material, DEFAULT_STAGES, StageSchedule } from "@/lib/types";
import { generateSchedules } from "@/lib/scheduleGenerator";
import StageSetup from "@/components/StageSetup";
import ScheduleGrid from "@/components/ScheduleGrid";
import { Button } from "@/components/ui/button";
import { CalendarDays, Settings, Sparkles } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [stages, setStages] = useState<StageData[]>(() => {
    const saved = localStorage.getItem("uni-stages");
    return saved ? JSON.parse(saved) : DEFAULT_STAGES;
  });
  const [schedules, setSchedules] = useState<StageSchedule[] | null>(null);
  const [activeTab, setActiveTab] = useState<"setup" | "schedules">("setup");

  const saveStages = useCallback((newStages: StageData[]) => {
    setStages(newStages);
    localStorage.setItem("uni-stages", JSON.stringify(newStages));
  }, []);

  const handleAddMaterial = useCallback(
    (stageId: number, material: Omit<Material, "id">) => {
      const newStages = stages.map((s) =>
        s.id === stageId
          ? {
              ...s,
              materials: [
                ...s.materials,
                { ...material, id: crypto.randomUUID() },
              ],
            }
          : s
      );
      saveStages(newStages);
    },
    [stages, saveStages]
  );

  const handleRemoveMaterial = useCallback(
    (stageId: number, materialId: string) => {
      const newStages = stages.map((s) =>
        s.id === stageId
          ? {
              ...s,
              materials: s.materials.filter((m) => m.id !== materialId),
            }
          : s
      );
      saveStages(newStages);
      setSchedules(null);
    },
    [stages, saveStages]
  );

  const handleGenerate = () => {
    const hasAnyMaterials = stages.some((s) => s.materials.length > 0);
    if (!hasAnyMaterials) {
      toast.error("Please add at least one material to any stage.");
      return;
    }
    const result = generateSchedules(stages);
    setSchedules(result);
    setActiveTab("schedules");
    toast.success("Schedules generated successfully!");
  };

  const totalMaterials = stages.reduce(
    (sum, s) => sum + s.materials.length,
    0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <CalendarDays className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">UniScheduler</h1>
              <p className="text-xs text-muted-foreground">
                Conflict-free timetable generator
              </p>
            </div>
          </div>
          <Button onClick={handleGenerate} className="gap-2 w-full sm:w-auto">
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Generate Schedules</span>
            <span className="sm:hidden">Generate</span>
          </Button>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="border-b bg-card/50">
        <div className="container mx-auto px-4 flex gap-1">
          <button
            onClick={() => setActiveTab("setup")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "setup"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Settings className="h-4 w-4" />
            Setup ({totalMaterials})
          </button>
          <button
            onClick={() => setActiveTab("schedules")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "schedules"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Schedules
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="container mx-auto px-4 py-6">
        {activeTab === "setup" && (
          <div className="space-y-4 w-full">
            <p className="text-sm text-muted-foreground">
              Add materials and teachers for each stage (up to 16 materials per
              stage). Then click <strong>Generate Schedules</strong> to create
              conflict-free timetables.
            </p>
            <div className="grid gap-6 lg:grid-cols-2 w-full">
            {stages.map((stage, i) => (
              <StageSetup
                key={stage.id}
                stage={stage}
                stageIndex={i}
                onAddMaterial={handleAddMaterial}
                onRemoveMaterial={handleRemoveMaterial}
              />
            ))}
            </div>
          </div>
        )}

        {activeTab === "schedules" && (
          <div className="space-y-6">
            {schedules ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Generated timetables for all 4 stages. Sunday–Thursday, 8:30
                  AM – 2:30 PM.
                </p>
                <div className="grid gap-6 lg:grid-cols-2">
                  {schedules.map((sched, i) => (
                    <ScheduleGrid
                      key={sched.stageId}
                      schedule={sched}
                      stageIndex={i}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground">
                  No schedules generated yet. Add materials and click{" "}
                  <strong>Generate Schedules</strong>.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
