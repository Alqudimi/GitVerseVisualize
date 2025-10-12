import { Suspense, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { githubService } from "../services/github";
import RepositoryCard from "./RepositoryCard";
import ContributionGraph from "./ContributionGraph";
import ParticleField from "./ParticleField";
import CameraControls from "./CameraControls";
import LanguageBreakdown from "./LanguageBreakdown";
import CommitTimeline from "./CommitTimeline";
import GalaxyView from "./GalaxyView";
import NetworkView from "./NetworkView";
import CityView from "./CityView";
import { useGitHub } from "../stores/useGitHub";
import { VisualizationMode } from "./VisualizationModeSelector";

interface GitHubVisualizerProps {
  username: string;
  visualizationMode?: VisualizationMode;
}

function Lighting() {
  return (
    <>
      {/* Ambient light for general illumination */}
      <ambientLight intensity={0.3} color="#4f46e5" />
      
      {/* Main directional light */}
      <directionalLight
        position={[10, 10, 5]}
        intensity={1}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      
      {/* Secondary fill light */}
      <directionalLight
        position={[-5, 5, -5]}
        intensity={0.5}
        color="#8b5cf6"
      />
      
      {/* Rim light */}
      <pointLight
        position={[0, 20, 0]}
        intensity={0.8}
        color="#06b6d4"
        distance={50}
      />
    </>
  );
}

function LoadingIndicator() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#4f46e5" emissiveIntensity={0.5} />
      </mesh>
      
      {/* Rotating rings */}
      {[1, 1.5, 2].map((radius, index) => (
        <mesh key={index} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 4 * index]}>
          <torusGeometry args={[radius, 0.05, 8, 16]} />
          <meshStandardMaterial color="#06b6d4" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

export default function GitHubVisualizer({ username, visualizationMode = "default" }: GitHubVisualizerProps) {
  const { setUser, setRepositories, setContributions } = useGitHub();

  // Fetch user profile
  const { data: userProfile, isLoading: isLoadingUser } = useQuery({
    queryKey: ["github-user", username],
    queryFn: () => githubService.getUser(username),
    enabled: !!username,
  });

  // Fetch repositories
  const { data: repositories, isLoading: isLoadingRepos } = useQuery({
    queryKey: ["github-repos", username],
    queryFn: () => githubService.getRepositories(username),
    enabled: !!username,
  });

  // Update store when data changes
  useEffect(() => {
    if (userProfile) {
      setUser(userProfile);
    }
  }, [userProfile, setUser]);

  useEffect(() => {
    if (repositories) {
      setRepositories(repositories);
    }
  }, [repositories, setRepositories]);

  const isLoading = isLoadingUser || isLoadingRepos;

  return (
    <>
      <Lighting />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <CameraControls />
      
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        maxDistance={50}
        minDistance={2}
        maxPolarAngle={Math.PI}
        minPolarAngle={0}
      />

      <Suspense fallback={<LoadingIndicator />}>
        {isLoading && <LoadingIndicator />}
        
        {!isLoading && userProfile && repositories && (
          <>
            {visualizationMode === "galaxy" && (
              <GalaxyView repositories={repositories} />
            )}
            
            {visualizationMode === "network" && (
              <NetworkView repositories={repositories} />
            )}
            
            {visualizationMode === "city" && (
              <CityView repositories={repositories} />
            )}
            
            {visualizationMode === "default" && (
              <>
                {/* User info display */}
                <group position={[0, 8, 0]}>
                  <mesh>
                    <planeGeometry args={[6, 2]} />
                    <meshStandardMaterial
                      color="#1f2937"
                      transparent
                      opacity={0.8}
                    />
                  </mesh>
                </group>

                {/* Repository cards in a spiral pattern */}
                {repositories.length > 0 && (
                  <group>
                    {repositories.slice(0, 20).map((repo: any, index: number) => {
                      const angle = (index / repositories.length) * Math.PI * 4;
                      const radius = 8 + index * 0.5;
                      const x = Math.cos(angle) * radius;
                      const z = Math.sin(angle) * radius;
                      const y = Math.sin(index * 0.5) * 3;

                      return (
                        <RepositoryCard
                          key={repo.id}
                          repository={repo}
                          position={[x, y, z]}
                          index={index}
                        />
                      );
                    })}
                  </group>
                )}

                {/* Contribution graph */}
                <ContributionGraph
                  position={[0, -5, 0]}
                  username={username}
                />

                {/* Language breakdown */}
                {repositories.length > 0 && (
                  <LanguageBreakdown
                    position={[0, -12, 0]}
                    repositories={repositories}
                  />
                )}

                {/* Commit timeline spiral */}
                <CommitTimeline
                  position={[20, 2, 0]}
                  username={username}
                />
              </>
            )}

            {/* Particle field - shown in all modes */}
            <ParticleField count={1000} />
          </>
        )}
      </Suspense>
    </>
  );
}
