import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { useQuery } from "@tanstack/react-query";
import { githubService } from "../services/github";

interface CommitTimelineProps {
  position: [number, number, number];
  username: string;
}

export default function CommitTimeline({ position, username }: CommitTimelineProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spiralRef = useRef<THREE.Group>(null);

  const { data: events } = useQuery({
    queryKey: ["github-events", username],
    queryFn: () => githubService.getUserEvents(username),
    enabled: !!username,
  });

  const timelineData = useMemo(() => {
    if (!events) return [];

    const commitEvents = events
      .filter((event: any) => 
        event.type === "PushEvent" || 
        event.type === "PullRequestEvent" ||
        event.type === "IssuesEvent" ||
        event.type === "CreateEvent"
      )
      .slice(0, 30)
      .map((event: any, index: number) => {
        const date = new Date(event.created_at);
        const eventType = event.type.replace("Event", "");
        
        let color = "#06b6d4";
        if (eventType === "Push") color = "#8b5cf6";
        if (eventType === "PullRequest") color = "#10b981";
        if (eventType === "Issues") color = "#f59e0b";
        if (eventType === "Create") color = "#ec4899";

        return {
          id: event.id,
          type: eventType,
          repo: event.repo.name.split("/")[1] || event.repo.name,
          date,
          color,
          index,
        };
      });

    return commitEvents;
  }, [events]);

  const spiralPoints = useMemo(() => {
    return timelineData.map((event: any) => {
      const t = event.index * 0.4;
      const radius = 3 + t * 0.15;
      const x = Math.cos(t) * radius;
      const z = Math.sin(t) * radius;
      const y = -t * 0.3;
      
      return new THREE.Vector3(x, y, z);
    });
  }, [timelineData]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.2;
    }
    if (spiralRef.current) {
      spiralRef.current.rotation.y += 0.002;
    }
  });

  if (!timelineData.length) return null;

  return (
    <group ref={groupRef} position={position}>
      <Text
        position={[0, 3, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        Recent Activity Timeline
      </Text>

      <group ref={spiralRef}>
        {spiralPoints.length > 1 && (
          <Line
            points={spiralPoints}
            color="#4f46e5"
            lineWidth={2}
            transparent
            opacity={0.4}
          />
        )}

        {timelineData.map((event: any, index: number) => {
          const t = event.index * 0.4;
          const radius = 3 + t * 0.15;
          const x = Math.cos(t) * radius;
          const z = Math.sin(t) * radius;
          const y = -t * 0.3;

          return (
            <group key={event.id} position={[x, y, z]}>
              <mesh castShadow>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial
                  color={event.color}
                  emissive={event.color}
                  emissiveIntensity={0.6}
                  metalness={0.5}
                  roughness={0.3}
                />
              </mesh>

              <pointLight
                position={[0, 0, 0]}
                intensity={0.4}
                color={event.color}
                distance={2}
              />

              {index % 3 === 0 && (
                <>
                  <Text
                    position={[0.5, 0.3, 0]}
                    fontSize={0.12}
                    color="white"
                    anchorX="left"
                    anchorY="middle"
                    font="/fonts/inter.json"
                    maxWidth={2}
                  >
                    {event.type}
                  </Text>
                  
                  <Text
                    position={[0.5, 0.1, 0]}
                    fontSize={0.1}
                    color="#888888"
                    anchorX="left"
                    anchorY="middle"
                    font="/fonts/inter.json"
                    maxWidth={2}
                  >
                    {event.repo}
                  </Text>

                  <Text
                    position={[0.5, -0.1, 0]}
                    fontSize={0.08}
                    color="#666666"
                    anchorX="left"
                    anchorY="middle"
                    font="/fonts/inter.json"
                  >
                    {event.date.toLocaleDateString()}
                  </Text>
                </>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
