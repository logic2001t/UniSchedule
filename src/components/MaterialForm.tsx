import { useState } from "react";
import { Material, RoomType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MaterialFormProps {
  onAdd: (material: Omit<Material, "id">) => void;
}

const MaterialForm = ({ onAdd }: MaterialFormProps) => {
  const [name, setName] = useState("");
  const [teacher, setTeacher] = useState("");
  const [hours, setHours] = useState(2);
  const [roomType, setRoomType] = useState<RoomType>("class");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !teacher.trim()) return;
    onAdd({ name: name.trim(), teacher: teacher.trim(), hoursPerWeek: hours, roomType });
    setName("");
    setTeacher("");
    setHours(2);
    setRoomType("class");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 items-end">
      <div className="flex-1 min-w-full sm:min-w-[140px]">
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          Material Name
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mathematics"
        />
      </div>
      <div className="flex-1 min-w-full sm:min-w-[140px]">
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          Teacher
        </label>
        <Input
          value={teacher}
          onChange={(e) => setTeacher(e.target.value)}
          placeholder="e.g. Dr. Ahmed"
        />
      </div>
      <div className="w-full sm:w-24">
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          Hrs/Week
        </label>
        <Input
          type="number"
          min={1}
          max={5}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
      </div>
      <div className="w-full sm:w-28">
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          Room Type
        </label>
        <Select value={roomType} onValueChange={(v) => setRoomType(v as RoomType)}>
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="class">Class</SelectItem>
            <SelectItem value="lab">Lab</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="sm" className="gap-1 w-full sm:w-auto">
        <Plus className="h-4 w-4" />
        Add
      </Button>
    </form>
  );
};

export default MaterialForm;
