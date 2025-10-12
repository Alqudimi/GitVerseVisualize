import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GitHubRepository } from "../types/github";

interface CityViewProps {
  repositories: GitHubRepository[];
}

export default function CityView({ repositories }: CityViewProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const cityData = useMemo(() => {
    const gridSize = 8;
    return repositories.slice(0, 30).map((repo, index) => {
      const row = Math.floor(index / gridSize);
      const col = index % gridSize;
      
      const height = Math.log(repo.stargazers_count + 10) * 0.8 + 1;
      const width = 0.8;
      
      return {
        ...repo,
        position: [
          (col - gridSize / 2) * 1.5,
          height / 2,
          (row - gridSize / 2) * 1.5
        ] as [number, number, number],
        height,
        width,
      };
    });
  }, [repositories]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <Text
        position={[0, 12, 0]}
        fontSize={0.8}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        City Skyline View
      </Text>

      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[15, 0.2, 15]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {cityData.map((repo) => (
        <group key={repo.id} position={repo.position}>
          <mesh
            castShadow
            onClick={() => window.open(repo.html_url, "_blank")}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <boxGeometry args={[repo.width, repo.height, repo.width]} />
            <meshStandardMaterial
              color={repo.stargazers_count > 100 ? "#fbbf24" : repo.stargazers_count > 10 ? "#3b82f6" : "#6b7280"}
              emissive={repo.stargazers_count > 100 ? "#f59e0b" : "#1e40af"}
              emissiveIntensity={0.3}
              metalness={0.5}
              roughness={0.4}
            />
          </mesh>

          {repo.stargazers_count > 50 && (
            <pointLight
              position={[0, repo.height / 2 + 0.5, 0]}
              intensity={0.8}
              color="#fbbf24"
              distance={5}
            />
          )}

          <Text
            position={[0, repo.height / 2 + 0.5, 0]}
            fontSize={0.1}
            color="white"
            anchorX="center"
            anchorY="middle"
            font="/fonts/inter.json"
            maxWidth={1.5}
            rotation={[-Math.PI / 4, 0, 0]}
          >
            {repo.name}
          </Text>

          <Text
            position={[0, repo.height / 2 + 0.7, 0]}
            fontSize={0.08}
            color="#fbbf24"
            anchorX="center"
            anchorY="middle"
            font="/fonts/inter.json"
            rotation={[-Math.PI / 4, 0, 0]}
          >
            ⭐ {repo.stargazers_count}
          </Text>

          {[...Array(3)].map((_, i) => (
            <mesh
              key={i}
              position={[
                (Math.random() - 0.5) * repo.width * 0.6,
                repo.height * 0.3 + i * (repo.height * 0.2),
                repo.width / 2 + 0.01
              ]}
            >
              <boxGeometry args={[0.15, 0.1, 0.01]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#fbbf24"
                emissiveIntensity={Math.random() > 0.5 ? 1 : 0}
              />
            </mesh>
          ))}
        </group>
      ))}

      <fog attach="fog" args={["#000011", 10, 30]} />
    </group>
  );
}
