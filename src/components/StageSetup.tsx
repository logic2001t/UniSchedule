import { StageData, Material } from "@/lib/types";
import MaterialForm from "./MaterialForm";
import { Trash2, FlaskConical, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StageSetupProps {
  stage: StageData;
  stageIndex: number;
  onAddMaterial: (stageId: number, material: Omit<Material, "id">) => void;
  onRemoveMaterial: (stageId: number, materialId: string) => void;
}

const STAGE_COLORS = [
  "stage-badge-1",
  "stage-badge-2",
  "stage-badge-3",
  "stage-badge-4",
];

const STAGE_BORDER_COLORS = [
  "border-l-[hsl(var(--stage-1))]",
  "border-l-[hsl(var(--stage-2))]",
  "border-l-[hsl(var(--stage-3))]",
  "border-l-[hsl(var(--stage-4))]",
];

const StageSetup = ({
  stage,
  stageIndex,
  onAddMaterial,
  onRemoveMaterial,
}: StageSetupProps) => {
  const progress = (stage.materials.length / 16) * 100;
  
  return (
    <div className={`rounded-xl border-2 bg-card p-4 sm:p-6 shadow-md hover:shadow-lg transition-all duration-300 ${STAGE_BORDER_COLORS[stageIndex]} border-l-4`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-5 gap-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
          <span
            className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide shadow-sm ${STAGE_COLORS[stageIndex]}`}
          >
            {stage.name}
          </span>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <div className="h-1 w-1 rounded-full bg-muted-foreground/40" />
            <span className="font-medium">
              {stage.materials.length} / 16 materials
            </span>
          </div>
        </div>
        
        {/* Progress indicator */}
        {stage.materials.length > 0 && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="w-full sm:w-24 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full ${STAGE_COLORS[stageIndex]} transition-all duration-500`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Materials List */}
      {stage.materials.length > 0 && (
        <div className="mb-5 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {stage.materials.map((mat, idx) => (
            <div
              key={mat.id}
              className="group relative flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-muted/80 to-muted/40 hover:from-muted hover:to-muted/60 rounded-lg px-3 sm:px-4 py-3 transition-all duration-200 hover:shadow-sm gap-3"
              style={{
                animation: `fadeIn 0.3s ease-out ${idx * 0.05}s both`
              }}
            >
              {/* Room Type Indicator */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg ${mat.roomType === "lab" ? "bg-accent" : "bg-primary/60"}`} />
              
              <div className="flex items-center gap-3 flex-1 ml-2 min-w-0 w-full">
                {/* Icon */}
                <div className={`flex items-center justify-center h-8 w-8 rounded-lg flex-shrink-0 ${mat.roomType === "lab" ? "bg-accent/10" : "bg-primary/10"}`}>
                  {mat.roomType === "lab" ? (
                    <FlaskConical className="h-4 w-4 text-accent" />
                  ) : (
                    <BookOpen className="h-4 w-4 text-primary" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className="font-semibold text-sm text-foreground truncate">
                      {mat.name}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${mat.roomType === "lab" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"}`}>
                      {mat.roomType}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground truncate block">
                    {mat.teacher}
                  </span>
                </div>

                {/* Hours Badge */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-card/60 border border-border/50 flex-shrink-0">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-foreground">
                    {mat.hoursPerWeek}h
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    /wk
                  </span>
                </div>
              </div>

              {/* Delete Button */}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 absolute top-2 right-2 sm:relative sm:top-0 sm:right-0 sm:ml-2"
                onClick={() => onRemoveMaterial(stage.id, mat.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {stage.materials.length === 0 && (
        <div className="mb-5 text-center py-8 border-2 border-dashed border-border/50 rounded-lg bg-muted/20">
          <BookOpen className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground font-medium">
            No materials added yet
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            Add your first material below
          </p>
        </div>
      )}

      {/* Form or Max Message */}
      {stage.materials.length < 16 ? (
        <div className="pt-4 border-t border-border/50">
          <MaterialForm onAdd={(mat) => onAddMaterial(stage.id, mat)} />
        </div>
      ) : (
        <div className="pt-4 border-t border-border/50">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground bg-muted/50 rounded-lg py-3 px-4">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse flex-shrink-0" />
            <span className="font-medium text-center">Maximum capacity reached (16/16 materials)</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StageSetup;
