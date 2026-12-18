import {
  BrickWall,
  DoorOpen,
  MousePointer2,
  PanelTop,
  Redo2,
  Ruler,
  Trash2,
  Undo2,
  type LucideIcon,
} from "lucide-react";

export type EditorTool = "select" | "wall" | "door" | "window" | "scale";

interface ToolItem {
  id: EditorTool;
  label: string;
  icon: LucideIcon;
}

const EDITOR_TOOLS: readonly ToolItem[] = [
  { id: "select", label: "Pilih", icon: MousePointer2 },
  { id: "wall", label: "Dinding", icon: BrickWall },
  { id: "door", label: "Pintu", icon: DoorOpen },
  { id: "window", label: "Jendela", icon: PanelTop },
  { id: "scale", label: "Kalibrasi Skala", icon: Ruler },
];

export interface EditorToolbarProps {
  activeTool: EditorTool;
  onSelectTool: (tool: EditorTool) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  canDelete?: boolean;
}

export function EditorToolbar({
  activeTool,
  onSelectTool,
  onUndo,
  onRedo,
  onDelete,
  canUndo,
  canRedo,
  canDelete = false,
}: EditorToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Alat editor denah 2D"
      className="max-w-[calc(100%-2rem)] overflow-x-auto bg-canvas border border-hairline-soft rounded-full px-3 py-2 flex items-center gap-1 shadow-xs"
    >
      {EDITOR_TOOLS.map((tool) => {
        const Icon = tool.icon;
        const isActive = tool.id === activeTool;

        return (
          <button
            key={tool.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectTool(tool.id)}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors duration-150 ease-out shrink-0 ${
              isActive
                ? "bg-primary text-on-primary"
                : "text-ink-soft hover:bg-hairline"
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{tool.label}</span>
          </button>
        );
      })}

      <span className="h-5 w-px bg-hairline-soft mx-1 shrink-0" aria-hidden="true" />

      <button
        type="button"
        aria-label="Undo"
        disabled={!canUndo}
        onClick={onUndo}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-ink hover:bg-hairline disabled:opacity-40 shrink-0"
      >
        <Undo2 className="w-[18px] h-[18px]" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Redo"
        disabled={!canRedo}
        onClick={onRedo}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-ink hover:bg-hairline disabled:opacity-40 shrink-0"
      >
        <Redo2 className="w-[18px] h-[18px]" aria-hidden="true" />
      </button>

      {onDelete ? (
        <button
          type="button"
          aria-label="Hapus dinding terpilih"
          disabled={!canDelete}
          onClick={onDelete}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-red-700 hover:bg-red-50 disabled:opacity-40 shrink-0"
        >
          <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

