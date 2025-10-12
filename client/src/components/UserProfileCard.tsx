import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, RoundedBox, Sphere } from "@react-three/drei";
import * as THREE from "three";

interface GitHubUser {
  login: string;
  name?: string;
  followers: number;
  following: number;
  public_repos: number;
}

interface UserProfileCardProps {
  user: GitHubUser;
  position: [number, number, number];
}

export default function UserProfileCard({ user, position }: UserProfileCardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const avatarRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    if (avatarRef.current) {
      avatarRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Background card */}
      <RoundedBox args={[8, 4, 0.3]} radius={0.2} smoothness={4}>
        <meshStandardMaterial
          color="#1a1a2e"
          metalness={0.5}
          roughness={0.3}
          transparent
          opacity={0.9}
        />
      </RoundedBox>

      {/* Avatar sphere (placeholder for user avatar) */}
      <group position={[-3, 0.8, 0.2]}>
        <Sphere ref={avatarRef} args={[0.8, 32, 32]}>
          <meshStandardMaterial
            color="#4f46e5"
            metalness={0.7}
            roughness={0.2}
            emissive="#4f46e5"
            emissiveIntensity={0.3}
          />
        </Sphere>
        {/* Avatar glow */}
        <pointLight position={[0, 0, 0]} intensity={0.8} color="#8b5cf6" distance={3} />
      </group>

      {/* Username */}
      <Text
        position={[0.5, 1.2, 0.2]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
        fontWeight={700}
      >
        {user.login}
      </Text>

      {/* Name */}
      {user.name && (
        <Text
          position={[0.5, 0.7, 0.2]}
          fontSize={0.2}
          color="#a0a0a0"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          {user.name}
        </Text>
      )}

      {/* Stats - Followers */}
      <group position={[-2, -0.5, 0.2]}>
        <Text
          position={[0, 0.3, 0]}
          fontSize={0.25}
          color="#06b6d4"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
          fontWeight={700}
        >
          {user.followers.toLocaleString()}
        </Text>
        <Text
          position={[0, 0, 0]}
          fontSize={0.12}
          color="#888888"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          Followers
        </Text>
      </group>

      {/* Stats - Following */}
      <group position={[0, -0.5, 0.2]}>
        <Text
          position={[0, 0.3, 0]}
          fontSize={0.25}
          color="#8b5cf6"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
          fontWeight={700}
        >
          {user.following.toLocaleString()}
        </Text>
        <Text
          position={[0, 0, 0]}
          fontSize={0.12}
          color="#888888"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          Following
        </Text>
      </group>

      {/* Stats - Public Repos */}
      <group position={[2, -0.5, 0.2]}>
        <Text
          position={[0, 0.3, 0]}
          fontSize={0.25}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
          fontWeight={700}
        >
          {user.public_repos.toLocaleString()}
        </Text>
        <Text
          position={[0, 0, 0]}
          fontSize={0.12}
          color="#888888"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter.json"
        >
          Repositories
        </Text>
      </group>

      {/* Decorative particles around the card */}
      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 4.5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        return (
          <mesh key={i} position={[x, y, 0.5]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial
              color="#8b5cf6"
              emissive="#8b5cf6"
              emissiveIntensity={0.5}
            />
          </mesh>
        );
      })}
    </group>
  );
}
