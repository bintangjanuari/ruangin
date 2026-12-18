"use client";

import { useEffect, useMemo, useRef } from "react";
import { PointerLockControls } from "@react-three/drei/core/PointerLockControls";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CameraPose } from "@/components/walkthrough/Minimap2D";
import {
  buildCollisionSegments,
  resolveCameraMovement,
  type CollisionSegment,
} from "@/lib/geometry/collision";
import { buildExtrudedScene } from "@/lib/geometry/extrude";
import type { FloorPlanGeometry } from "@/types/geometry";

const EYE_HEIGHT_M = 1.6;
const MOVE_SPEED_MPS = 3.2;

interface FirstPersonControllerProps {
  initialX: number;
  initialZ: number;
  collisionSegments: CollisionSegment[];
  onCameraChange?: (pose: CameraPose) => void;
}

function FirstPersonController({
  initialX,
  initialZ,
  collisionSegments,
  onCameraChange,
}: FirstPersonControllerProps) {
  const { camera } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const lastReportedRef = useRef<CameraPose>({ x: initialX, z: initialZ, yaw: 0 });
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);

  useEffect(() => {
    camera.position.set(initialX, EYE_HEIGHT_M, initialZ);
  }, [camera, initialX, initialZ]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      keysRef.current.add(e.code);
    }
    function handleKeyUp(e: KeyboardEvent) {
      keysRef.current.delete(e.code);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const keys = keysRef.current;
    const forwardInput =
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
      (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const strafeInput =
      (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);

    if (forwardInput !== 0 || strafeInput !== 0) {
      camera.getWorldDirection(forwardVec);
      forwardVec.y = 0;
      if (forwardVec.lengthSq() > 0.0001) {
        forwardVec.normalize();
      }
      rightVec.crossVectors(forwardVec, camera.up).normalize();

      const step = MOVE_SPEED_MPS * Math.min(delta, 0.1);
      const moveX =
        (forwardVec.x * forwardInput + rightVec.x * strafeInput) * step;
      const moveZ =
        (forwardVec.z * forwardInput + rightVec.z * strafeInput) * step;

      const resolved = resolveCameraMovement(
        { x: camera.position.x, y: camera.position.z },
        { x: camera.position.x + moveX, y: camera.position.z + moveZ },
        collisionSegments,
        0.3
      );

      camera.position.x = resolved.x;
      camera.position.y = EYE_HEIGHT_M;
      camera.position.z = resolved.y;
    }

    if (onCameraChange) {
      euler.setFromQuaternion(camera.quaternion, "YXZ");
      const prev = lastReportedRef.current;
      const moved =
        Math.hypot(camera.position.x - prev.x, camera.position.z - prev.z) >
        0.04;
      const turned = Math.abs(euler.y - prev.yaw) > 0.05;
      if (moved || turned) {
        const nextPose = {
          x: camera.position.x,
          z: camera.position.z,
          yaw: euler.y,
        };
        lastReportedRef.current = nextPose;
        onCameraChange(nextPose);
      }
    }
  });

  return <PointerLockControls />;
}

export interface WalkthroughCanvas3DProps {
  geometry: FloorPlanGeometry;
  onCameraChange?: (pose: CameraPose) => void;
}

export function WalkthroughCanvas3D({
  geometry,
  onCameraChange,
}: WalkthroughCanvas3DProps) {
  const scene = useMemo(() => buildExtrudedScene(geometry), [geometry]);
  const collisionSegments = useMemo(
    () => buildCollisionSegments(geometry),
    [geometry]
  );
  const { floorBounds, boxes, wallHeight } = scene;

  return (
    <div className="w-full h-full min-h-screen bg-scrim">
      <Canvas
        camera={{
          position: [floorBounds.centerX, EYE_HEIGHT_M, floorBounds.centerZ],
          fov: 68,
        }}
      >
        <color attach="background" args={["#0d0e12"]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 14, 8]} intensity={1.0} />

        {/* Floor */}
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
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>

        {/* Ceiling */}
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          position={[floorBounds.centerX, wallHeight, floorBounds.centerZ]}
        >
          <planeGeometry
            args={[
              Math.max(floorBounds.width + 2, 4),
              Math.max(floorBounds.depth + 2, 4),
            ]}
          />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>

        {/* Extruded Walls */}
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

        <FirstPersonController
          initialX={floorBounds.centerX}
          initialZ={floorBounds.centerZ}
          collisionSegments={collisionSegments}
          onCameraChange={onCameraChange}
        />
      </Canvas>
    </div>
  );
}
