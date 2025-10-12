import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

export default function CameraControls() {
  const { camera } = useThree();
  const [, get] = useKeyboardControls();
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const originalPosition = useRef(new THREE.Vector3(0, 5, 10));
  const originalTarget = useRef(new THREE.Vector3(0, 0, 0));

  // Store original camera position and target
  useEffect(() => {
    originalPosition.current.copy(camera.position);
  }, [camera]);

  useFrame((state, delta) => {
    const { forward, backward, leftward, rightward, up, down, reset } = get();

    // Reset camera to original position
    if (reset) {
      camera.position.copy(originalPosition.current);
      camera.lookAt(originalTarget.current);
      velocity.current.set(0, 0, 0);
      return;
    }

    // Calculate movement direction
    direction.current.set(0, 0, 0);

    if (forward) direction.current.z -= 1;
    if (backward) direction.current.z += 1;
    if (leftward) direction.current.x -= 1;
    if (rightward) direction.current.x += 1;
    if (up) direction.current.y += 1;
    if (down) direction.current.y -= 1;

    // Normalize direction
    if (direction.current.length() > 0) {
      direction.current.normalize();
    }

    // Apply camera orientation to movement
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    const right = new THREE.Vector3();
    right.crossVectors(cameraDirection, camera.up).normalize();
    
    const forwardVector = new THREE.Vector3();
    forwardVector.crossVectors(camera.up, right).normalize();

    // Calculate final movement
    const movement = new THREE.Vector3();
    movement.addScaledVector(right, direction.current.x);
    movement.addScaledVector(camera.up, direction.current.y);
    movement.addScaledVector(forwardVector, -direction.current.z);

    // Apply movement with smooth acceleration/deceleration
    const speed = 15;
    velocity.current.lerp(movement.multiplyScalar(speed), delta * 8);
    
    // Apply velocity to camera position
    camera.position.add(velocity.current.clone().multiplyScalar(delta));

    // Add damping when no input
    if (direction.current.length() === 0) {
      velocity.current.multiplyScalar(0.9);
    }
  });

  return null;
}
