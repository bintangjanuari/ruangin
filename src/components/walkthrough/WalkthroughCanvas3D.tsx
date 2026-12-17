"use client";

import { useMemo } from "react";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { buildExtrudedScene } from "@/lib/geometry/extrude";
import type { FloorPlanGeometry } from "@/types/geometry";

export interface WalkthroughCanvas3DProps {
  geometry: FloorPlanGeometry;
}

export function WalkthroughCanvas3D({ geometry }: WalkthroughCanvas3DProps) {
  const scene = useMemo(() => buildExtrudedScene(geometry), [geometry]);
  const { floorBounds, boxes } = scene;
  const camDist = Math.max(floorBounds.width, floorBounds.depth, 6) * 0.9;

  return (
    <div className="w-full h-full min-h-screen bg-scrim">
      <Canvas
        camera={{
          position: [
            floorBounds.centerX + camDist * 0.65,
            Math.max(4, scene.wallHeight * 1.6),
            floorBounds.centerZ + camDist * 0.75,
          ],
          fov: 50,
        }}
      >
        <color attach="background" args={["#0d0e12"]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[10, 14, 8]} intensity={1.1} />

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[floorBounds.centerX, 0, floorBounds.centerZ]}
        >
          <planeGeometry
            args={[
              Math.max(floorBounds.width + 2, 4),
              Math.max(floorBounds.depth + 2, 4),
            ]}
          />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>

        {boxes.map((box) => (
          <mesh
            key={box.id}
            position={box.position}
            rotation={[0, box.rotationY, 0]}
          >
            <boxGeometry args={box.size} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))}

        <OrbitControls
          target={[floorBounds.centerX, scene.wallHeight * 0.4, floorBounds.centerZ]}
          enableDamping
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>
    </div>
  );
}

