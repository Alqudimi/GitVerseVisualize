import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GitHubRepository } from "../types/github";

interface GalaxyViewProps {
  repositories: GitHubRepository[];
}

const languageColors: { [key: string]: string } = {
  JavaScript: "#f7df1e",
  TypeScript: "#3178c6",
  Python: "#3776ab",
  Java: "#ed8b00",
  "C++": "#00599c",
  Go: "#00add8",
  Rust: "#ce422b",
  PHP: "#777bb4",
  Ruby: "#cc342d",
};

export default function GalaxyView({ repositories }: GalaxyViewProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const galaxyRepos = useMemo(() => {
    return repositories.slice(0, 30).map((repo, index) => {
      const angle = (index / repositories.length) * Math.PI * 4;
      const radius = 5 + (index * 0.8);
      const heightVariation = Math.sin(index * 0.3) * 2;
      
      return {
        ...repo,
        position: [
          Math.cos(angle) * radius,
          heightVariation,
          Math.sin(angle) * radius
        ] as [number, number, number],
        color: languageColors[repo.language || ""] || "#888888",
        size: Math.log(repo.stargazers_count + 1) * 0.1 + 0.3,
      };
    });
  }, [repositories]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003;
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
        Galaxy View
      </Text>

      {galaxyRepos.map((repo, index) => (
        <group key={repo.id} position={repo.position}>
          <mesh
            onClick={() => window.open(repo.html_url, "_blank")}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry args={[repo.size, 16, 16]} />
            <meshStandardMaterial
              color={repo.color}
              emissive={repo.color}
              emissiveIntensity={0.4}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>

          <pointLight
            position={[0, 0, 0]}
            intensity={repo.stargazers_count > 100 ? 1 : 0.5}
            color={repo.color}
            distance={5}
          />

          {index % 4 === 0 && (
            <Text
              position={[0, repo.size + 0.5, 0]}
              fontSize={0.15}
              color="white"
              anchorX="center"
              anchorY="middle"
              font="/fonts/inter.json"
              maxWidth={3}
            >
              {repo.name}
            </Text>
          )}

          {repo.stargazers_count > 50 && (
            <>
              {[...Array(8)].map((_, i) => {
                const orbitAngle = (i / 8) * Math.PI * 2;
                const orbitRadius = repo.size + 0.5;
                return (
                  <mesh
                    key={i}
                    position={[
                      Math.cos(orbitAngle) * orbitRadius,
                      0,
                      Math.sin(orbitAngle) * orbitRadius
                    ]}
                  >
                    <sphereGeometry args={[0.05, 8, 8]} />
                    <meshStandardMaterial
                      color={repo.color}
                      emissive={repo.color}
                      emissiveIntensity={0.8}
                    />
                  </mesh>
                );
              })}
            </>
          )}
        </group>
      ))}

      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color="#4f46e5"
          emissive="#8b5cf6"
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}
