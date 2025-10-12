import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { GitHubRepository } from "../types/github";

interface RepositoryCardProps {
  repository: GitHubRepository;
  position: [number, number, number];
  index: number;
}

export default function RepositoryCard({ repository, position, index }: RepositoryCardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const { camera } = useThree();

  // Animation
  useFrame((state) => {
    if (groupRef.current) {
      // Gentle floating animation
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + index) * 0.3;
      
      // Gentle rotation when hovered
      if (hovered) {
        groupRef.current.rotation.y += 0.01;
      }

      // Look at camera when clicked
      if (clicked) {
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        groupRef.current.lookAt(camera.position);
      }
    }
  });

  // Color based on language or stars
  const getCardColor = () => {
    const languages: { [key: string]: string } = {
      JavaScript: "#f7df1e",
      TypeScript: "#3178c6",
      Python: "#3776ab",
      Java: "#ed8b00",
      "C++": "#00599c",
      C: "#555555",
      Go: "#00add8",
      Rust: "#000000",
      PHP: "#777bb4",
      Ruby: "#cc342d",
      Swift: "#fa7343",
      Kotlin: "#7f52ff",
    };

    if (repository.language && languages[repository.language]) {
      return languages[repository.language];
    }

    // Fallback to stars-based color
    if (repository.stargazers_count > 1000) return "#ffd700"; // Gold
    if (repository.stargazers_count > 100) return "#c0c0c0"; // Silver
    return "#cd7f32"; // Bronze
  };

  const handleClick = () => {
    setClicked(!clicked);
    // Open repository in new tab
    window.open(repository.html_url, "_blank");
  };

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Main card */}
      <RoundedBox
        ref={meshRef}
        args={[3.5, 2.5, 0.3]}
        radius={0.15}
        smoothness={4}
        scale={hovered ? 1.15 : 1}
        castShadow
      >
        <meshStandardMaterial
          color={getCardColor()}
          metalness={0.6}
          roughness={0.2}
          emissive={new THREE.Color(getCardColor())}
          emissiveIntensity={hovered ? 0.4 : 0.1}
        />
      </RoundedBox>
      
      {/* Card border glow */}
      <RoundedBox
        args={[3.6, 2.6, 0.35]}
        radius={0.16}
        smoothness={4}
        scale={hovered ? 1.15 : 1}
      >
        <meshStandardMaterial
          color={getCardColor()}
          transparent
          opacity={hovered ? 0.3 : 0.1}
          emissive={new THREE.Color(getCardColor())}
          emissiveIntensity={0.5}
        />
      </RoundedBox>

      {/* Repository name */}
      <Text
        position={[0, 0.7, 0.2]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={3}
        font="/fonts/inter.json"
        fontWeight={700}
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {repository.name}
      </Text>

      {/* Language */}
      {repository.language && (
        <Text
          position={[0, 0.3, 0.2]}
          fontSize={0.15}
          color="#06b6d4"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          {repository.language}
        </Text>
      )}

      {/* Stars */}
      <Text
        position={[-0.6, -0.3, 0.2]}
        fontSize={0.15}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        ⭐ {repository.stargazers_count.toLocaleString()}
      </Text>

      {/* Forks */}
      <Text
        position={[0.6, -0.3, 0.2]}
        fontSize={0.15}
        color="#a855f7"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        🍴 {repository.forks_count.toLocaleString()}
      </Text>
      
      {/* Description preview (if available) */}
      {repository.description && (
        <Text
          position={[0, -0.7, 0.2]}
          fontSize={0.1}
          color="#9ca3af"
          anchorX="center"
          anchorY="middle"
          maxWidth={3}
          font="/fonts/inter.json"
        >
          {repository.description.slice(0, 50)}{repository.description.length > 50 ? '...' : ''}
        </Text>
      )}

      {/* Hover glow effect */}
      {hovered && (
        <>
          <pointLight
            position={[0, 0, 1]}
            intensity={1}
            color={getCardColor()}
            distance={8}
          />
          <pointLight
            position={[0, 0, -1]}
            intensity={0.5}
            color={getCardColor()}
            distance={6}
          />
        </>
      )}
    </group>
  );
}
