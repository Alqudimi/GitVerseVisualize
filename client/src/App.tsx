import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect } from "react";
import { KeyboardControls } from "@react-three/drei";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import "@fontsource/inter";
import GitHubVisualizer from "./components/GitHubVisualizer";
import GitHubInput from "./components/GitHubInput";
import VisualizationModeSelector, { VisualizationMode } from "./components/VisualizationModeSelector";
import { cn } from "./lib/utils";

// Create query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

// Define control keys for camera movement
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "leftward", keys: ["KeyA", "ArrowLeft"] },
  { name: "rightward", keys: ["KeyD", "ArrowRight"] },
  { name: "up", keys: ["KeyQ"] },
  { name: "down", keys: ["KeyE"] },
  { name: "reset", keys: ["KeyR"] },
];

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [githubUsernames, setGithubUsernames] = useState<string[]>([]);
  const [showVisualization, setShowVisualization] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [visualizationMode, setVisualizationMode] = useState<VisualizationMode>("default");

  // Load from URL parameters on mount
  useEffect(() => {
    const user = searchParams.get('user');
    const compare = searchParams.get('compare');
    
    console.log('URL params detected:', { user, compare });
    
    if (user) {
      if (compare) {
        console.log('Setting comparison mode with users:', [user, compare]);
        setGithubUsernames([user, compare]);
      } else {
        console.log('Setting single user:', user);
        setGithubUsernames([user]);
      }
      setShowVisualization(true);
    }
  }, [searchParams]);

  // Update URL when usernames change
  useEffect(() => {
    if (githubUsernames.length > 0 && showVisualization) {
      const newParams: Record<string, string> = { user: githubUsernames[0] };
      if (githubUsernames.length > 1) {
        newParams.compare = githubUsernames[1];
      }
      setSearchParams(newParams);
    } else if (githubUsernames.length === 0) {
      setSearchParams({});
    }
  }, [githubUsernames, showVisualization, setSearchParams]);

  const handleUsernameSubmit = (username: string) => {
    if (comparisonMode && githubUsernames.length < 2) {
      const newUsernames = [...githubUsernames, username];
      setGithubUsernames(newUsernames);
      setShowVisualization(true);
      if (newUsernames.length === 2) {
        setComparisonMode(false);
      }
    } else {
      setGithubUsernames([username]);
      setShowVisualization(true);
      setComparisonMode(false);
    }
  };

  const handleReset = () => {
    setShowVisualization(false);
    setGithubUsernames([]);
    setComparisonMode(false);
  };

  const handleAddCompare = () => {
    setComparisonMode(true);
    setShowVisualization(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-screen h-screen relative overflow-hidden bg-black">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-black z-0" />
        
        {/* UI Overlay */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {!showVisualization && (
            <div className="flex items-center justify-center w-full h-full">
              <div className="pointer-events-auto">
                <GitHubInput 
                  onSubmit={handleUsernameSubmit}
                  comparisonMode={comparisonMode}
                  existingUsernames={githubUsernames}
                />
              </div>
            </div>
          )}
          
          {showVisualization && (
            <div className="absolute top-4 left-4 pointer-events-auto">
              <div className="bg-black/40 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <h2 className="text-white text-lg font-semibold mb-2">
                  Visualizing: {githubUsernames.join(" vs ")}
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors"
                  >
                    Reset
                  </button>
                  {githubUsernames.length === 1 && !comparisonMode && (
                    <button
                      onClick={handleAddCompare}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                    >
                      Add Compare
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {showVisualization && (
            <div className="absolute bottom-4 right-4 pointer-events-auto flex flex-col gap-4">
              <VisualizationModeSelector
                currentMode={visualizationMode}
                onModeChange={setVisualizationMode}
              />
              <div className="bg-black/40 backdrop-blur-md rounded-lg p-4 border border-white/20 text-white text-sm">
                <div className="space-y-1">
                  <div><strong>WASD:</strong> Move camera</div>
                  <div><strong>Q/E:</strong> Up/Down</div>
                  <div><strong>R:</strong> Reset view</div>
                  <div><strong>Mouse:</strong> Look around</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3D Scene */}
        {showVisualization && (
          <KeyboardControls map={controls}>
            <Canvas
              shadows
              camera={{
                position: githubUsernames.length > 1 ? [0, 5, 30] : [0, 5, 10],
                fov: 60,
                near: 0.1,
                far: 1000
              }}
              gl={{
                antialias: true,
                alpha: false,
                powerPreference: "high-performance"
              }}
            >
              <color attach="background" args={["#000011"]} />
              
              <Suspense fallback={null}>
                {githubUsernames.length === 1 ? (
                  <GitHubVisualizer username={githubUsernames[0]} visualizationMode={visualizationMode} />
                ) : githubUsernames.length === 2 ? (
                  <>
                    <group position={[-25, 0, 0]}>
                      <GitHubVisualizer username={githubUsernames[0]} visualizationMode={visualizationMode} />
                    </group>
                    <group position={[25, 0, 0]}>
                      <GitHubVisualizer username={githubUsernames[1]} visualizationMode={visualizationMode} />
                    </group>
                  </>
                ) : null}
              </Suspense>
            </Canvas>
          </KeyboardControls>
        )}
      </div>
    </QueryClientProvider>
  );
}

export default App;
