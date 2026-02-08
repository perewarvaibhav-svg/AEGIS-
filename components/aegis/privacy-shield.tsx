'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sphere } from '@react-three/drei'
import * as THREE from 'three'

function ShieldCore() {
    const meshRef = useRef<THREE.Mesh>(null)

    useFrame(({ clock }) => {
        if (!meshRef.current) return
        meshRef.current.rotation.y = clock.getElapsedTime() * 0.5
        meshRef.current.rotation.z = clock.getElapsedTime() * 0.2
    })

    return (
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
            <mesh ref={meshRef}>
                <octahedronGeometry args={[2, 0]} />
                <meshBasicMaterial
                    color="#10b981"
                    wireframe
                    transparent
                    opacity={0.3}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
            <Sphere args={[1.5, 64, 64]}>
                <MeshDistortMaterial
                    color="#10b981"
                    speed={4}
                    distort={0.4}
                    radius={1}
                    transparent
                    opacity={0.15}
                    blending={THREE.AdditiveBlending}
                />
            </Sphere>
        </Float>
    )
}

function ScanningRings() {
    const rings = useMemo(() => [
        { args: [2.2, 2.22, 64] as [number, number, number], speed: 0.5 },
        { args: [2.5, 2.51, 64] as [number, number, number], speed: -0.3 },
        { args: [2.8, 2.805, 64] as [number, number, number], speed: 0.2 },
    ], [])

    return (
        <group>
            {rings.map((ring, i) => (
                <Ring key={i} {...ring} />
            ))}
        </group>
    )
}

function Ring({ args, speed }: { args: [number, number, number], speed: number }) {
    const ref = useRef<THREE.Mesh>(null)
    useFrame(({ clock }) => {
        if (!ref.current) return
        ref.current.rotation.x = Math.PI / 2
        ref.current.rotation.z = clock.getElapsedTime() * speed
    })

    return (
        <mesh ref={ref}>
            <ringGeometry args={args} />
            <meshBasicMaterial
                color="#10b981"
                transparent
                opacity={0.2}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    )
}

export function PrivacyShield() {
    return (
        <div className="h-64 w-full relative group">
            <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-3xl group-hover:bg-primary/10 transition-colors duration-500" />
            <Canvas camera={{ position: [0, 0, 8], fov: 40 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <ShieldCore />
                <ScanningRings />
            </Canvas>
            <div className="absolute inset-x-0 bottom-4 text-center">
                <p className="text-[10px] font-mono text-primary/60 tracking-[0.3em] uppercase animate-pulse">
                    Encrypted Protocol Active
                </p>
            </div>
        </div>
    )
}
