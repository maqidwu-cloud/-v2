import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3, Euler, MathUtils, DoubleSide } from 'three';
import '../types';

interface SnowmanProps {
  position: [number, number, number];
  expansion: number;
}

const DispersingPart = ({ 
    children, 
    initialPos, 
    direction, 
    expansion, 
    rotationOffset = [0, 0, 0],
    scatterScale = 15 
}: any) => {
    // Use named Group import
    const ref = useRef<Group>(null);
    
    // 1. Stable pre-calculations
    const startPos = useMemo(() => new Vector3(...initialPos), [initialPos]);
    const dirVec = useMemo(() => new Vector3(...direction).normalize(), [direction]);
    
    // Calculate a fixed endpoint for each part based on its specific scatter scale
    const endPos = useMemo(() => {
        return startPos.clone().add(dirVec.clone().multiplyScalar(scatterScale));
    }, [startPos, dirVec, scatterScale]);

    const noise = useMemo(() => Math.random() * 100, []);
    const rotAxis = useMemo(() => new Vector3(
        Math.random() - 0.5, 
        Math.random() - 0.5, 
        Math.random() - 0.5
    ).normalize(), []);

    useFrame((state, delta) => {
        if (ref.current) {
            const time = state.clock.getElapsedTime();
            
            // 2. STABLE POSITIONING
            // Direct interpolation between start and end based on expansion level.
            // This eliminates jitter caused by delta-based lerping of a moving target.
            ref.current.position.lerpVectors(startPos, endPos, expansion);

            // 3. STABLE ROTATION
            if (expansion > 0.01) {
                // Apply chaotic rotation that scales with expansion
                const rotationSpeed = expansion * 2.0;
                ref.current.rotateOnAxis(rotAxis, delta * rotationSpeed);
            } else {
                // Idle breathing / Reset to target rotation when aggregated
                const breathe = Math.sin(time * 1.5 + noise) * 0.02;
                ref.current.position.y += breathe;
                
                const targetRot = new Euler(...rotationOffset);
                ref.current.rotation.x = MathUtils.lerp(ref.current.rotation.x, targetRot.x, delta * 5);
                ref.current.rotation.y = MathUtils.lerp(ref.current.rotation.y, targetRot.y, delta * 5);
                ref.current.rotation.z = MathUtils.lerp(ref.current.rotation.z, targetRot.z, delta * 5);
            }
        }
    });

    return <group ref={ref}>{children}</group>;
};

export const Snowman: React.FC<SnowmanProps> = ({ position, expansion }) => {
  return (
    <group position={position}>
       {/* 1. BODY - Moves down and back */}
       <DispersingPart initialPos={[0, 1.5, 0]} direction={[0, -1, -0.5]} expansion={expansion} scatterScale={12}>
            <mesh castShadow receiveShadow>
                <sphereGeometry args={[2.2, 64, 64]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} emissive="#eef4ff" emissiveIntensity={0.1} />
            </mesh>
       </DispersingPart>

       {/* 2. HEAD - Moves up and slightly forward */}
       <DispersingPart initialPos={[0, 4.0, 0]} direction={[0, 1, 0.4]} expansion={expansion} scatterScale={15}>
            <mesh castShadow receiveShadow>
                <sphereGeometry args={[1.5, 64, 64]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} emissive="#eef4ff" emissiveIntensity={0.1} />
            </mesh>
       </DispersingPart>

       {/* 3. HAT COMPONENTS */}
       {/* Beanie Body */}
       <DispersingPart initialPos={[0, 5.0, 0]} direction={[0.2, 1.8, -0.2]} expansion={expansion} rotationOffset={[-0.2, 0, 0]} scatterScale={20}>
           <mesh>
               <sphereGeometry args={[1.52, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
               <meshStandardMaterial color="#d00000" roughness={0.9} side={DoubleSide} />
           </mesh>
       </DispersingPart>
       {/* Beanie Rim */}
       <DispersingPart initialPos={[0, 4.8, 0]} direction={[-0.3, 1.2, 0.3]} expansion={expansion} rotationOffset={[Math.PI/2 - 0.2, 0, 0]} scatterScale={18}>
           <mesh>
                <torusGeometry args={[1.5, 0.25, 16, 32]} />
                <meshStandardMaterial color="#d00000" roughness={0.9} />
           </mesh>
       </DispersingPart>
       {/* Pom Pom */}
       <DispersingPart initialPos={[0, 6.2, 0.3]} direction={[0, 2.5, 0.5]} expansion={expansion} scatterScale={25}>
           <mesh>
               <sphereGeometry args={[0.35, 16, 16]} />
               <meshStandardMaterial color="#ffffff" roughness={1} emissive="#eee" emissiveIntensity={0.2} />
           </mesh>
       </DispersingPart>

       {/* 4. SCARF */}
       <DispersingPart initialPos={[0, 3.4, 0]} direction={[-0.5, -0.2, 0.8]} expansion={expansion} rotationOffset={[Math.PI/2, 0, 0]} scatterScale={14}>
            <mesh>
                <torusGeometry args={[1.2, 0.35, 16, 32]} />
                <meshStandardMaterial color="#d00000" roughness={0.8} />
            </mesh>
       </DispersingPart>
       <DispersingPart initialPos={[0.8, 2.6, 0.6]} direction={[1, -1, 1]} expansion={expansion} rotationOffset={[0, 0, -0.2]} scatterScale={16}>
            <mesh>
                <boxGeometry args={[0.4, 1.8, 0.15]} />
                <meshStandardMaterial color="#d00000" roughness={0.8} />
            </mesh>
       </DispersingPart>

       {/* 5. EYES */}
       <DispersingPart initialPos={[-0.5, 4.3, 1.3]} direction={[-1.2, 0.5, 1.5]} expansion={expansion} scatterScale={22}>
            <mesh castShadow><dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color="#000000" /></mesh>
       </DispersingPart>
       <DispersingPart initialPos={[0.5, 4.3, 1.3]} direction={[1.2, 0.5, 1.5]} expansion={expansion} scatterScale={22}>
            <mesh castShadow><dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color="#000000" /></mesh>
       </DispersingPart>

       {/* 6. NOSE */}
       <DispersingPart initialPos={[0, 3.9, 1.6]} direction={[0, -0.2, 2.5]} expansion={expansion} rotationOffset={[Math.PI/2, 0, 0]} scatterScale={20}>
             <mesh castShadow><cylinderGeometry args={[0.04, 0.08, 1.5, 8]} /><meshStandardMaterial color="#5d4037" /></mesh>
       </DispersingPart>

       {/* 7. ARMS */}
       <DispersingPart initialPos={[2.0, 2.5, 0]} direction={[2, 0.2, -0.5]} expansion={expansion} rotationOffset={[0, 0, -0.8]} scatterScale={18}>
             <mesh castShadow><cylinderGeometry args={[0.08, 0.12, 3.0, 8]} /><meshStandardMaterial color="#5d4037" /></mesh>
       </DispersingPart>
       <DispersingPart initialPos={[-2.0, 2.5, 0]} direction={[-2, 0.2, -0.5]} expansion={expansion} rotationOffset={[0, 0, 0.8]} scatterScale={18}>
             <mesh castShadow><cylinderGeometry args={[0.08, 0.12, 3.0, 8]} /><meshStandardMaterial color="#5d4037" /></mesh>
       </DispersingPart>
    </group>
  );
};