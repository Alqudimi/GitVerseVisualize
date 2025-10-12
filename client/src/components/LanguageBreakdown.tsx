import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { GitHubRepository } from "../types/github";

interface LanguageBreakdownProps {
  position: [number, number, number];
  repositories: GitHubRepository[];
}

const languageColors: { [key: string]: string } = {
  JavaScript: "#f7df1e",
  TypeScript: "#3178c6",
  Python: "#3776ab",
  Java: "#ed8b00",
  "C++": "#00599c",
  C: "#555555",
  Go: "#00add8",
  Rust: "#ce422b",
  PHP: "#777bb4",
  Ruby: "#cc342d",
  Swift: "#fa7343",
  Kotlin: "#7f52ff",
  HTML: "#e34c26",
  CSS: "#264de4",
  Shell: "#89e051",
  Dart: "#00b4ab",
  Vue: "#42b883",
};

export default function LanguageBreakdown({ position, repositories }: LanguageBreakdownProps) {
  const groupRef = useRef<THREE.Group>(null);

  const languageStats = useMemo(() => {
    const stats: { [key: string]: number } = {};
    
    repositories.forEach((repo) => {
      if (repo.language) {
        stats[repo.language] = (stats[repo.language] || 0) + 1;
      }
    });

    const sorted = Object.entries(stats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([language, count]) => ({
        language,
        count,
        color: languageColors[language] || "#888888",
      }));

    return sorted;
  }, [repositories]);

  const maxCount = useMemo(() => {
    return Math.max(...languageStats.map((s) => s.count), 1);
  }, [languageStats]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <Text
        position={[0, 6, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        Language Breakdown
      </Text>

      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[12, 0.3, 6]} />
        <meshStandardMaterial color="#0d1117" transparent opacity={0.8} />
      </mesh>

      {languageStats.map((stat, index) => {
        const barHeight = (stat.count / maxCount) * 4 + 0.5;
        const x = (index - languageStats.length / 2) * 1.1;
        const y = barHeight / 2;

        return (
          <group key={stat.language}>
            <mesh position={[x, y, 0]} castShadow>
              <boxGeometry args={[0.8, barHeight, 0.8]} />
              <meshStandardMaterial
                color={stat.color}
                metalness={0.4}
                roughness={0.3}
                emissive={new THREE.Color(stat.color).multiplyScalar(0.2)}
              />
            </mesh>

            <mesh position={[x, barHeight + 0.4, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial
                color={stat.color}
                emissive={stat.color}
                emissiveIntensity={0.5}
              />
            </mesh>

            <Text
              position={[x, -0.5, 0]}
              fontSize={0.18}
              color="#cccccc"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 6, 0, 0]}
              font="/fonts/inter.json"
              maxWidth={1}
            >
              {stat.language}
            </Text>

            <Text
              position={[x, -0.8, 0]}
              fontSize={0.15}
              color="#888888"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 6, 0, 0]}
              font="/fonts/inter.json"
            >
              {stat.count} {stat.count === 1 ? 'repo' : 'repos'}
            </Text>

            <pointLight
              position={[x, barHeight + 0.4, 0.5]}
              intensity={0.3}
              color={stat.color}
              distance={3}
            />
          </group>
        );
      })}
    </group>
  );
}
