# GitHub 3D Visualizer

## Overview

A 3D web application that visualizes GitHub user profiles and repositories using immersive 3D graphics. Users can enter a GitHub username or URL to see their coding activity represented through various 3D visualization modes including galaxy views, network graphs, city skylines, and contribution timelines. The application fetches data from the GitHub API and transforms it into interactive 3D scenes built with React Three Fiber.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Technology Stack**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with custom configuration for shader support
- React Three Fiber (@react-three/fiber) for declarative 3D scene management
- React Three Drei (@react-three/drei) for common 3D utilities and helpers
- GLSL shader support via vite-plugin-glsl for custom visual effects

**UI Framework**
- Radix UI primitives for accessible, unstyled component foundations
- Tailwind CSS for utility-first styling with custom design tokens
- shadcn/ui pattern for composable UI components
- Custom CSS variables for theming (defined via HSL color space)

**State Management**
- Zustand for lightweight global state (GitHub data store)
- TanStack Query (React Query) for server state management and caching
- React hooks for local component state

**3D Visualization Modes**
The application supports four distinct visualization styles:
1. **Default View**: Standard 3D repository cards with floating animations
2. **Galaxy View**: Spiral arrangement of repositories colored by programming language
3. **Network View**: Connected graph showing repository relationships
4. **City View**: Skyline metaphor where building heights represent repository stars

**Component Structure**
- `GitHubVisualizer`: Main orchestrator component managing 3D scene and data fetching
- Specialized visualization components (GalaxyView, NetworkView, CityView) for different rendering modes
- Reusable 3D primitives (RepositoryCard, ParticleField, CameraControls) for scene composition
- Data visualization components (ContributionGraph, LanguageBreakdown, CommitTimeline) for metrics

**Camera and Controls**
- Keyboard-based camera navigation (WASD, QE for movement, R for reset)
- OrbitControls for mouse-based camera manipulation
- Custom CameraControls component for smooth movement with velocity-based physics

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for API routing and middleware
- ESM module system for modern JavaScript features
- Custom logging middleware for API request tracking

**Development vs Production**
- Vite middleware integration in development for HMR and fast refresh
- Static file serving in production from built assets
- Environment-based configuration switching

**API Design**
- RESTful architecture with `/api` prefix for all endpoints
- Modular route registration system via `registerRoutes` function
- Storage abstraction layer for data persistence flexibility

**Storage Layer**
- Interface-based design (IStorage) for swappable implementations
- In-memory storage (MemStorage) as default for development
- Prepared for database integration via Drizzle ORM

### External Dependencies

**GitHub API Integration**
- Public GitHub REST API v3 for fetching user data, repositories, and events
- Rate limiting consideration (60 requests/hour unauthenticated)
- Error handling for 404 (user not found) and 403 (rate limit) responses
- Service layer pattern (`githubService`) for API abstraction

**Database Configuration**
- Drizzle ORM configured for PostgreSQL dialect
- Neon serverless PostgreSQL as the intended database provider
- Schema definition in shared directory for client-server type safety
- Migration support via drizzle-kit

**Third-Party Libraries**
- Three.js (via React Three Fiber) for WebGL rendering
- @react-three/postprocessing for visual effects pipeline
- date-fns for date manipulation in contribution graphs
- Zod for schema validation (via drizzle-zod)
- nanoid for unique ID generation

**Build and Development Tools**
- tsx for TypeScript execution in development
- esbuild for server-side bundling in production
- PostCSS with Tailwind for CSS processing
- @replit/vite-plugin-runtime-error-modal for enhanced error display