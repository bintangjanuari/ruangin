import type { DemoFloorPlan } from "../../types/project";

// 50 px = 1 meter -> coordinates represent realistic room dimensions
export const DEMO_FLOOR_PLANS: DemoFloorPlan[] = [
  {
    id: "demo-studio",
    title: "Apartemen Studio (4m x 6m)",
    description: "Denah studio ringkas dengan area tidur, dapur, dan kamar mandi.",
    geometry_json: {
      scale: { pixelsPerMeter: 50 },
      wallHeight: 2.8,
      walls: [
        { id: "w1", start: { x: 100, y: 100 }, end: { x: 300, y: 100 }, thickness: 0.15 },
        { id: "w2", start: { x: 300, y: 100 }, end: { x: 300, y: 400 }, thickness: 0.15 },
        { id: "w3", start: { x: 300, y: 400 }, end: { x: 100, y: 400 }, thickness: 0.15 },
        { id: "w4", start: { x: 100, y: 400 }, end: { x: 100, y: 100 }, thickness: 0.15 },
        { id: "w5", start: { x: 100, y: 280 }, end: { x: 200, y: 280 }, thickness: 0.12 },
        { id: "w6", start: { x: 200, y: 280 }, end: { x: 200, y: 400 }, thickness: 0.12 },
      ],
      openings: [
        { id: "o1", wallId: "w3", type: "door", offset: 40, width: 0.9, height: 2.1, sillHeight: 0 },
        { id: "o2", wallId: "w6", type: "door", offset: 25, width: 0.8, height: 2.1, sillHeight: 0 },
        { id: "o3", wallId: "w1", type: "window", offset: 60, width: 1.4, height: 1.2, sillHeight: 0.9 },
      ],
    },
  },
  {
    id: "demo-house-2br",
    title: "Rumah 1 Lantai 2 Kamar (8m x 7m)",
    description: "Ruang tamu terbuka, 2 kamar tidur, dan ruang makan.",
    geometry_json: {
      scale: { pixelsPerMeter: 50 },
      wallHeight: 2.8,
      walls: [
        { id: "w1", start: { x: 80, y: 80 }, end: { x: 480, y: 80 }, thickness: 0.15 },
        { id: "w2", start: { x: 480, y: 80 }, end: { x: 480, y: 430 }, thickness: 0.15 },
        { id: "w3", start: { x: 480, y: 430 }, end: { x: 80, y: 430 }, thickness: 0.15 },
        { id: "w4", start: { x: 80, y: 430 }, end: { x: 80, y: 80 }, thickness: 0.15 },
        { id: "w5", start: { x: 280, y: 80 }, end: { x: 280, y: 260 }, thickness: 0.12 },
        { id: "w6", start: { x: 280, y: 260 }, end: { x: 480, y: 260 }, thickness: 0.12 },
        { id: "w7", start: { x: 80, y: 260 }, end: { x: 220, y: 260 }, thickness: 0.12 },
      ],
      openings: [
        { id: "o1", wallId: "w3", type: "door", offset: 180, width: 1.0, height: 2.1, sillHeight: 0 },
        { id: "o2", wallId: "w5", type: "door", offset: 110, width: 0.85, height: 2.1, sillHeight: 0 },
        { id: "o3", wallId: "w6", type: "door", offset: 40, width: 0.85, height: 2.1, sillHeight: 0 },
        { id: "o4", wallId: "w1", type: "window", offset: 60, width: 1.5, height: 1.2, sillHeight: 0.9 },
        { id: "o5", wallId: "w2", type: "window", offset: 80, width: 1.2, height: 1.2, sillHeight: 0.9 },
      ],
    },
  },
  {
    id: "demo-office",
    title: "Ruang Kantor Minimalis (6m x 5m)",
    description: "Area kerja utama dengan satu ruang rapat kaca/dinding.",
    geometry_json: {
      scale: { pixelsPerMeter: 50 },
      wallHeight: 3.0,
      walls: [
        { id: "w1", start: { x: 100, y: 100 }, end: { x: 400, y: 100 }, thickness: 0.15 },
        { id: "w2", start: { x: 400, y: 100 }, end: { x: 400, y: 350 }, thickness: 0.15 },
        { id: "w3", start: { x: 400, y: 350 }, end: { x: 100, y: 350 }, thickness: 0.15 },
        { id: "w4", start: { x: 100, y: 350 }, end: { x: 100, y: 100 }, thickness: 0.15 },
        { id: "w5", start: { x: 260, y: 100 }, end: { x: 260, y: 240 }, thickness: 0.12 },
        { id: "w6", start: { x: 260, y: 240 }, end: { x: 400, y: 240 }, thickness: 0.12 },
      ],
      openings: [
        { id: "o1", wallId: "w3", type: "door", offset: 120, width: 1.0, height: 2.1, sillHeight: 0 },
        { id: "o2", wallId: "w5", type: "door", offset: 80, width: 0.9, height: 2.1, sillHeight: 0 },
        { id: "o3", wallId: "w1", type: "window", offset: 40, width: 1.8, height: 1.4, sillHeight: 0.8 },
      ],
    },
  },
];

