import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface FloorPlanPropertiesPanelProps {
  pixelsPerMeter: number;
  wallHeight: number;
  opacity: number;
  wallCount: number;
  doorCount: number;
  windowCount: number;
  isDetecting?: boolean;
  onPixelsPerMeterChange: (value: number) => void;
  onWallHeightChange: (value: number) => void;
  onOpacityChange: (value: number) => void;
  onRedetect: () => void;
}

export function FloorPlanPropertiesPanel({
  pixelsPerMeter,
  wallHeight,
  opacity,
  wallCount,
  doorCount,
  windowCount,
  isDetecting = false,
  onPixelsPerMeterChange,
  onWallHeightChange,
  onOpacityChange,
  onRedetect,
}: FloorPlanPropertiesPanelProps) {
  return (
    <aside className="lg:col-span-3 bg-canvas border-t lg:border-t-0 lg:border-l border-hairline-soft p-6 flex flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        <div className="pb-3 border-b border-hairline-soft">
          <p className="text-sm leading-[1.43] tracking-[0.35px] font-medium uppercase text-slate">
            PROPERTI DENAH
          </p>
          <h2 className="text-2xl leading-[1.15] tracking-[-0.3px] font-normal text-ink mt-1">
            Pengaturan Ruang
          </h2>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="editor-scale"
            className="text-sm font-semibold leading-[1.43] text-ink"
          >
            Skala (piksel per meter)
          </label>
          <div className="flex items-center justify-between border-b border-hairline-soft py-2">
            <input
              id="editor-scale"
              type="number"
              min={10}
              max={500}
              step={1}
              value={pixelsPerMeter}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val) && val > 0) onPixelsPerMeterChange(val);
              }}
              className="bg-transparent border-0 p-0 text-base text-ink tabular-nums focus:outline-none w-full"
            />
            <span className="text-[13px] text-slate shrink-0 ml-2">
              px = 1.0 m
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="editor-wall-height"
            className="text-sm font-semibold leading-[1.43] text-ink"
          >
            Tinggi Dinding
          </label>
          <div className="flex items-center justify-between border-b border-hairline-soft py-2">
            <input
              id="editor-wall-height"
              type="number"
              min={1.5}
              max={10}
              step={0.1}
              value={wallHeight}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val) && val > 0) onWallHeightChange(val);
              }}
              className="bg-transparent border-0 p-0 text-base text-ink tabular-nums focus:outline-none w-full"
            />
            <span className="text-[13px] text-slate shrink-0 ml-2">m</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="editor-opacity"
              className="text-sm font-semibold leading-[1.43] text-ink"
            >
              Opasitas Denah
            </label>
            <span className="text-[13px] text-slate tabular-nums">
              {opacity}%
            </span>
          </div>
          <input
            id="editor-opacity"
            type="range"
            min={10}
            max={100}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        <div className="p-4 bg-canvas-warm border border-hairline-soft rounded-md flex flex-col gap-1">
          <span className="text-[13px] text-ink-soft tabular-nums">
            {wallCount} dinding • {doorCount} pintu • {windowCount} jendela
          </span>
          <span className="text-[13px] text-graphite">
            Siap dikonversi ke ruang 3D
          </span>
        </div>
      </div>

      <Button
        variant="secondary"
        onClick={onRedetect}
        disabled={isDetecting}
        className="w-full"
      >
        <RefreshCw
          className={`w-[18px] h-[18px] ${isDetecting ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
        <span>{isDetecting ? "Mendeteksi..." : "Deteksi Ulang"}</span>
      </Button>
    </aside>
  );
}

