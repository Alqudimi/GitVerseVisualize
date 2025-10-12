import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { GitHubRepository } from "../types/github";

interface NetworkViewProps {
  repositories: GitHubRepository[];
}

export default function NetworkView({ repositories }: NetworkViewProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const networkData = useMemo(() => {
    const nodes = repositories.slice(0, 20).map((repo, index) => {
      const angle = (index / 20) * Math.PI * 2;
      const layer = Math.floor(index / 8);
      const radius = 8 + layer * 5;
      
      return {
        ...repo,
        position: [
          Math.cos(angle) * radius,
          layer * 3 - 3,
          Math.sin(angle) * radius
        ] as [number, number, number],
      };
    });

    const connections: [number, number][] = [];
    nodes.forEach((node, i) => {
      if (i > 0 && node.language === nodes[i - 1].language) {
        connections.push([i - 1, i]);
      }
      if (i > 5 && Math.random() > 0.5) {
        connections.push([i - 5, i]);
      }
    });

    return { nodes, connections };
  }, [repositories]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <Text
        position={[0, 8, 0]}
        fontSize={0.8}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        Network View
      </Text>

      {networkData.connections.map(([from, to], index) => {
        const fromPos = new THREE.Vector3(...networkData.nodes[from].position);
        const toPos = new THREE.Vector3(...networkData.nodes[to].position);
        
        return (
          <Line
            key={`connection-${index}`}
            points={[fromPos, toPos]}
            color="#4f46e5"
            lineWidth={1}
            transparent
            opacity={0.3}
          />
        );
      })}

      {networkData.nodes.map((repo, index) => (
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
            <octahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial
              color="#06b6d4"
              emissive="#8b5cf6"
              emissiveIntensity={0.5}
              metalness={0.7}
              roughness={0.3}
              wireframe={false}
            />
          </mesh>

          {index % 3 === 0 && (
            <Text
              position={[0, 0.8, 0]}
              fontSize={0.12}
              color="white"
              anchorX="center"
              anchorY="middle"
              font="/fonts/inter.json"
              maxWidth={2}
            >
              {repo.name}
            </Text>
          )}

          <pointLight
            position={[0, 0, 0]}
            intensity={0.5}
            color="#06b6d4"
            distance={3}
          />

          <mesh position={[0, 0, 0]} scale={1.2}>
            <octahedronGeometry args={[0.5, 0]} />
            <meshBasicMaterial
              color="#06b6d4"
              transparent
              opacity={0.1}
              wireframe
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
