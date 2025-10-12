import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Github, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface GitHubInputProps {
  onSubmit: (username: string) => void;
  comparisonMode?: boolean;
  existingUsernames?: string[];
}

export default function GitHubInput({ onSubmit, comparisonMode = false, existingUsernames = [] }: GitHubInputProps) {
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const extractUsername = (input: string): string => {
    const trimmed = input.trim();
    
    // Check if it's a GitHub URL
    const urlPatterns = [
      /(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/i,
      /^([a-zA-Z0-9_-]+)$/
    ];
    
    for (const pattern of urlPatterns) {
      const match = trimmed.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    return trimmed;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    setIsLoading(true);
    const extractedUsername = extractUsername(username);
    
    // Simulate a brief loading state for better UX
    setTimeout(() => {
      onSubmit(extractedUsername);
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="w-8 h-8 text-purple-400" />
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            GitHub Universe
          </h1>
          <Sparkles className="w-8 h-8 text-blue-400" />
        </div>
        <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto">
          {comparisonMode ? (
            <>Compare GitHub profiles side-by-side. {existingUsernames.length > 0 && `Now comparing: ${existingUsernames[0]}`}</>
          ) : (
            <>Explore GitHub profiles in a stunning 3D visualization. 
            Enter any GitHub username to see their repositories and contributions come to life.</>
          )}
        </p>
      </div>

      {/* Input Card */}
      <Card className="w-full max-w-md bg-black/40 backdrop-blur-md border border-white/20">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2 text-white">
            <Github className="w-6 h-6" />
            <span>Enter GitHub Username</span>
          </CardTitle>
          <CardDescription className="text-gray-400">
            Visualize any public GitHub profile in 3D
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="username or https://github.com/username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-400"
                disabled={isLoading}
              />
            </div>
            <Button
              type="submit"
              disabled={!username.trim() || isLoading}
              className={cn(
                "w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Loading...</span>
                </div>
              ) : (
                "Explore in 3D"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Example usernames */}
      <div className="text-center space-y-2">
        <p className="text-gray-400 text-sm">Try some popular profiles:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {["octocat", "torvalds", "gaearon", "sindresorhus"].map((user) => (
            <button
              key={user}
              onClick={() => setUsername(user)}
              className="px-3 py-1 text-sm bg-white/10 hover:bg-white/20 text-white rounded-full border border-white/20 transition-colors"
              disabled={isLoading}
            >
              {user}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
