import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useQuery } from "@tanstack/react-query";
import * as THREE from "three";
import { githubService } from "../services/github";

interface ContributionGraphProps {
  position: [number, number, number];
  username: string;
}

export default function ContributionGraph({ position, username }: ContributionGraphProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { data: contributions } = useQuery({
    queryKey: ["github-contributions", username],
    queryFn: () => githubService.getContributions(username),
    enabled: !!username,
  });

  const contributionData = useMemo(() => {
    if (!contributions) return [];
    
    const data = [];
    const today = new Date();
    
    for (let week = 0; week < 52; week++) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(today.getTime() - (52 - week) * 7 * 24 * 60 * 60 * 1000 - (6 - day) * 24 * 60 * 60 * 1000);
        const dateKey = date.toISOString().split('T')[0];
        const dayData = contributions.find((c: any) => c.date === dateKey);
        
        data.push({
          date,
          contributions: dayData?.count || 0,
          week,
          day,
          intensity: dayData ? dayData.intensity / 4 : 0,
        });
      }
    }
    
    return data;
  }, [contributions]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  const getContributionColor = (intensity: number) => {
    if (intensity === 0) return "#1a1a2e";
    if (intensity < 0.25) return "#4f46e5";
    if (intensity < 0.5) return "#7c3aed";
    if (intensity < 0.75) return "#a855f7";
    return "#c084fc";
  };

  return (
    <group ref={groupRef} position={position}>
      <Text
        position={[0, 4, 0]}
        fontSize={0.6}
        color="#06b6d4"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        📊 Contribution Heatmap
      </Text>

      {/* Background platform */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[15, 0.3, 4]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
      
      {/* Glow effect under the platform */}
      <pointLight position={[0, -0.5, 0]} intensity={0.5} color="#8b5cf6" distance={8} />

      {contributionData.map((day, index) => {
        const x = (day.week - 26) * 0.28;
        const z = (day.day - 3) * 0.5;
        const height = day.intensity * 3 + 0.15;
        const y = height / 2;
        const color = getContributionColor(day.intensity);

        return (
          <group key={index} position={[x, y, z]}>
            <mesh castShadow>
              <boxGeometry args={[0.25, height, 0.45]} />
              <meshStandardMaterial
                color={color}
                emissive={new THREE.Color(color)}
                emissiveIntensity={day.intensity * 0.5}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
            {/* Add light glow for high contribution days */}
            {day.intensity > 0.5 && (
              <pointLight 
                position={[0, height / 2, 0]} 
                intensity={day.intensity * 0.3} 
                color={color} 
                distance={1} 
              />
            )}
          </group>
        );
      })}

      {[0, 13, 26, 39, 51].map((week) => (
        <Text
          key={week}
          position={[(week - 26) * 0.28, -0.5, 2.5]}
          fontSize={0.15}
          color="#7d8590"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          {`Week ${week + 1}`}
        </Text>
      ))}

      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
        <Text
          key={day}
          position={[-8, -0.5, (index - 3) * 0.5]}
          fontSize={0.12}
          color="#7d8590"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          {day}
        </Text>
      ))}
    </group>
  );
}
