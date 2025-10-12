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

  const { data: events } = useQuery({
    queryKey: ["github-events", username],
    queryFn: () => githubService.getUserEvents(username),
    enabled: !!username,
  });

  const contributionData = useMemo(() => {
    const data = [];
    const today = new Date();
    const activityMap = new Map<string, number>();
    
    if (events) {
      events.forEach((event: any) => {
        const eventDate = new Date(event.created_at);
        const dateKey = eventDate.toISOString().split('T')[0];
        activityMap.set(dateKey, (activityMap.get(dateKey) || 0) + 1);
      });
    }
    
    for (let week = 0; week < 52; week++) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(today.getTime() - (52 - week) * 7 * 24 * 60 * 60 * 1000 - (6 - day) * 24 * 60 * 60 * 1000);
        const dateKey = date.toISOString().split('T')[0];
        const contributions = activityMap.get(dateKey) || 0;
        
        data.push({
          date,
          contributions,
          week,
          day,
          intensity: Math.min(contributions / 5, 1), // Normalize to 0-1, cap at 5+ events
        });
      }
    }
    
    return data;
  }, [events]);

  // Animation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  const getContributionColor = (intensity: number) => {
    if (intensity === 0) return "#1e1e1e";
    if (intensity < 0.25) return "#0e4429";
    if (intensity < 0.5) return "#006d32";
    if (intensity < 0.75) return "#26a641";
    return "#39d353";
  };

  return (
    <group ref={groupRef} position={position}>
      {/* Title */}
      <Text
        position={[0, 4, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        Recent Activity
      </Text>

      {/* Graph base */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[15, 0.2, 4]} />
        <meshStandardMaterial color="#0d1117" />
      </mesh>

      {/* Contribution cubes */}
      {contributionData.map((day, index) => {
        const x = (day.week - 26) * 0.28; // Center around 0
        const z = (day.day - 3) * 0.5; // Center around 0
        const height = day.intensity * 2 + 0.1; // Height based on contributions
        const y = height / 2;

        return (
          <mesh
            key={index}
            position={[x, y, z]}
            scale={[1, 1, 1]}
          >
            <boxGeometry args={[0.25, height, 0.45]} />
            <meshStandardMaterial
              color={getContributionColor(day.intensity)}
              emissive={new THREE.Color(getContributionColor(day.intensity)).multiplyScalar(0.1)}
            />
          </mesh>
        );
      })}

      {/* Week labels */}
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

      {/* Day labels */}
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
