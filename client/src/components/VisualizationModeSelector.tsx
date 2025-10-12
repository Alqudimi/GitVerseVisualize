import { Stars, Network, Building2, Boxes } from "lucide-react";

export type VisualizationMode = "default" | "galaxy" | "network" | "city";

interface VisualizationModeSelectorProps {
  currentMode: VisualizationMode;
  onModeChange: (mode: VisualizationMode) => void;
}

const modes = [
  { id: "default" as const, name: "Default", icon: Boxes, description: "Standard 3D view" },
  { id: "galaxy" as const, name: "Galaxy", icon: Stars, description: "Cosmic visualization" },
  { id: "network" as const, name: "Network", icon: Network, description: "Connected graph" },
  { id: "city" as const, name: "City", icon: Building2, description: "Skyline metaphor" },
];

export default function VisualizationModeSelector({ 
  currentMode, 
  onModeChange 
}: VisualizationModeSelectorProps) {
  return (
    <div className="bg-black/40 backdrop-blur-md rounded-lg p-4 border border-white/20">
      <h3 className="text-white text-sm font-semibold mb-3">Visualization Style</h3>
      <div className="grid grid-cols-2 gap-2">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const isActive = currentMode === mode.id;
          
          return (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                flex items-center space-x-2 p-2 rounded-lg transition-all
                ${isActive 
                  ? 'bg-purple-600 text-white border border-purple-400' 
                  : 'bg-white/10 text-gray-300 hover:bg-white/20 border border-white/10'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span className="text-xs font-medium">{mode.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
