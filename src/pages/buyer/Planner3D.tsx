import React, { useState, Suspense, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, PivotControls } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronLeft, Plus, Settings, Sun, Moon, Send, X, Layers, Box as BoxIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { cn } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';

// --- DATA & TYPE DEFINITIONS ---
type MaterialType = 'Natural Beech Wood' | 'Oak Veneer' | 'Velvet Fabric' | 'Premium Marble';
type FurnitureType = 'Wardrobe' | 'Bed' | 'Nightstand' | 'Dining Table' | 'Sofa' | 'TV Unit' | 'Desk';

interface FurnitureItem {
  id: string;
  type: FurnitureType;
  position: [number, number, number];
  width: number;
  height: number;
  depth: number;
  material: MaterialType;
}

const MATERIALS: Record<MaterialType, any> = {
  'Natural Beech Wood': { color: '#E6C287', roughness: 0.3, metalness: 0.0, clearcoat: 0.1 },
  'Oak Veneer': { color: '#885D36', roughness: 0.5, metalness: 0.0 },
  'Velvet Fabric': { color: '#2C3E50', roughness: 0.9, metalness: 0.1, clearcoat: 0.0 },
  'Premium Marble': { color: '#F9F9F9', roughness: 0.05, metalness: 0.1, clearcoat: 1.0 },
};

const DEFAULT_DIMENSIONS: Record<FurnitureType, [number, number, number]> = {
  'Wardrobe': [1.2, 2.2, 0.6],
  'Bed': [1.6, 0.5, 2.0],
  'Nightstand': [0.5, 0.5, 0.4],
  'Dining Table': [1.8, 0.75, 0.9],
  'Sofa': [2.2, 0.8, 0.9],
  'TV Unit': [1.8, 0.4, 0.45],
  'Desk': [1.2, 0.75, 0.6],
};

// --- 3D COMPONENTS ---

const ParametricMesh = ({ item, isSelected, onClick }: { item: FurnitureItem, isSelected: boolean, onClick: () => void }) => {
  const { type, width, height, depth, material } = item;
  const matProps = MATERIALS[material];

  const renderMesh = () => {
    switch (type) {
      case 'Wardrobe':
        return (
          <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
            <boxGeometry args={[width, height, depth]} />
            <meshPhysicalMaterial {...matProps} />
          </mesh>
        );
      case 'Bed':
        // Base, Mattress, Headboard
        return (
          <group>
            {/* Base */}
            <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
              <boxGeometry args={[width, 0.3, depth]} />
              <meshPhysicalMaterial {...MATERIALS['Oak Veneer']} />
            </mesh>
            {/* Mattress */}
            <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
              <boxGeometry args={[width * 0.95, 0.2, depth * 0.95]} />
              <meshPhysicalMaterial {...MATERIALS['Velvet Fabric']} color="#FFFFFF" />
            </mesh>
            {/* Headboard */}
            <mesh castShadow receiveShadow position={[0, height / 2, -depth / 2 + 0.1]}>
              <boxGeometry args={[width, height, 0.2]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
          </group>
        );
      case 'Dining Table':
      case 'Desk':
        const legW = 0.05;
        return (
          <group>
            {/* Top */}
            <mesh castShadow receiveShadow position={[0, height, 0]}>
              <boxGeometry args={[width, 0.05, depth]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
            {/* 4 Legs */}
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
              <mesh key={i} castShadow receiveShadow position={[(width/2 - legW)*x, height/2, (depth/2 - legW)*z]}>
                <cylinderGeometry args={[legW, legW, height, 8]} />
                <meshPhysicalMaterial {...MATERIALS['Oak Veneer']} />
              </mesh>
            ))}
          </group>
        );
      case 'Sofa':
        return (
          <group>
            {/* Seat */}
            <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
              <boxGeometry args={[width, 0.4, depth]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
            {/* Backrest */}
            <mesh castShadow receiveShadow position={[0, height/2, -depth/2 + 0.1]}>
              <boxGeometry args={[width, height, 0.2]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
            {/* Armrests */}
            <mesh castShadow receiveShadow position={[-width/2 + 0.1, 0.4, 0]}>
              <boxGeometry args={[0.2, 0.4, depth]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
            <mesh castShadow receiveShadow position={[width/2 - 0.1, 0.4, 0]}>
              <boxGeometry args={[0.2, 0.4, depth]} />
              <meshPhysicalMaterial {...matProps} />
            </mesh>
          </group>
        );
      default:
        // Generic Box for Nightstand, TV Unit
        return (
          <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
            <boxGeometry args={[width, height, depth]} />
            <meshPhysicalMaterial {...matProps} />
          </mesh>
        );
    }
  };

  return (
    <PivotControls
      visible={isSelected}
      activeAxes={[true, false, true]}
      depthTest={false}
      lineWidth={2}
      anchor={[0, 0, 0]}
      onDragEnd={() => {}}
    >
      <group position={item.position} onClick={(e) => { e.stopPropagation(); onClick(); }}>
        {renderMesh()}
        {isSelected && (
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
             <ringGeometry args={[Math.max(width, depth) / 2 + 0.1, Math.max(width, depth) / 2 + 0.15, 32]} />
             <meshBasicMaterial color="#C5A059" opacity={0.6} transparent />
          </mesh>
        )}
      </group>
    </PivotControls>
  );
};

// --- MAIN PAGE COMPONENT ---

export default function Planner3D() {
  const navigate = useNavigate();
  const [items, setItems] = useState<FurnitureItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roomSize, setRoomSize] = useState<{ l: number, w: number }>({ l: 5, w: 4 }); // meters
  const [lightMode, setLightMode] = useState<'day' | 'night'>('day');
  
  const selectedItem = items.find(i => i.id === selectedId);

  const handleAddItem = (type: FurnitureType) => {
    const [w, h, d] = DEFAULT_DIMENSIONS[type];
    const newItem: FurnitureItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      position: [0, 0, 0],
      width: w,
      height: h,
      depth: d,
      material: 'Natural Beech Wood',
    };
    setItems([...items, newItem]);
    setSelectedId(newItem.id);
  };

  const updateSelectedItem = (updates: Partial<FurnitureItem>) => {
    setItems(items.map(i => i.id === selectedId ? { ...i, ...updates } : i));
  };

  const handleDeleteItem = () => {
    setItems(items.filter(i => i.id !== selectedId));
    setSelectedId(null);
  };

  const handleSendToMerchant = () => {
    const payload = {
      roomDimensions: roomSize,
      items: items.map(i => ({
        type: i.type,
        dimensions: { width: i.width, height: i.height, depth: i.depth },
        material: i.material
      }))
    };
    alert(JSON.stringify(payload, null, 2));
    toast.success('Design sent to merchant successfully!');
  };

  return (
    <div className="flex flex-col md:flex-row-reverse h-[100dvh] w-full bg-[#FAF9F6] dark:bg-[#1C1816] overflow-hidden selection:bg-[#C5A059]/30 text-[#3E2723] dark:text-[#FAF9F6] font-sans">
      
      {/* 3D CANVAS AREA */}
      <div className="h-[60%] md:h-full md:flex-1 relative cursor-grab active:cursor-grabbing bg-gradient-to-b from-[#e3e8ec] to-[#FAF9F6] dark:from-[#0a0a0a] dark:to-[#1C1816]">
        {/* Top Floating Controls */}
        <div className="absolute top-6 left-6 z-10 flex gap-3 mix-blend-difference text-white">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center hover:bg-black/40 transition">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center bg-black/20 backdrop-blur-md rounded-full px-4 font-medium tracking-wide">
            DOSRA 3D Studio
          </div>
        </div>

        <div className="absolute top-6 right-6 z-10 flex gap-2">
          <button 
            onClick={() => setLightMode('day')}
            className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-all", lightMode === 'day' ? "bg-white text-[#C5A059] shadow-lg" : "bg-black/20 text-white hover:bg-black/40")}
          >
            <Sun className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setLightMode('night')}
            className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-all", lightMode === 'night' ? "bg-[#1C1816] text-[#C5A059] shadow-lg" : "bg-black/20 text-white hover:bg-black/40")}
          >
            <Moon className="w-5 h-5" />
          </button>
        </div>

        <Canvas shadows camera={{ position: [0, 4, 6], fov: 45 }} onPointerMissed={() => setSelectedId(null)}>
          <color attach="background" args={[lightMode === 'day' ? '#e3e8ec' : '#111214']} />
          <Suspense fallback={null}>
            {lightMode === 'day' ? (
              <>
                <ambientLight intensity={0.7} />
                <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow shadow-mapSize={2048} shadow-bias={-0.0001}>
                   <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10]} />
                </directionalLight>
                <Environment preset="city" />
              </>
            ) : (
              <>
                <ambientLight intensity={0.2} color="#FFF1E0" />
                <spotLight position={[0, 4, 0]} intensity={2} angle={1} penumbra={1} castShadow color="#FFD1A4" />
                <pointLight position={[2, 2, -2]} intensity={0.5} color="#A7C7E7" />
              </>
            )}

            {/* Floor Grid */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0,-0.01,0]}>
              <planeGeometry args={[roomSize.w, roomSize.l]} />
              <meshStandardMaterial color={lightMode === 'day' ? '#EAEAEA' : '#2A2A2A'} depthWrite={true} />
            </mesh>
            <gridHelper args={[Math.max(roomSize.w, roomSize.l), Math.max(roomSize.w, roomSize.l), '#C5A059', '#C5A059']} position={[0, 0, 0]} />

            {/* Furniture Items */}
            {items.map(item => (
              <ParametricMesh 
                key={item.id} 
                item={item} 
                isSelected={selectedId === item.id} 
                onClick={() => setSelectedId(item.id)} 
              />
            ))}

            <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.5} far={10} color="#000000" />
          </Suspense>
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2 - 0.05} maxDistance={20} />
        </Canvas>
      </div>

      {/* CONTROLS AREA (Left Panel / Bottom Sheet) */}
      <div className="h-[40%] md:h-full md:w-[400px] bg-white/90 dark:bg-[#1C1816]/90 backdrop-blur-2xl shadow-[10px_0_30px_rgba(0,0,0,0.05)] md:border-r border-t md:border-t-0 border-[#C5A059]/10 flex flex-col z-20">
        <div className="p-6 overflow-y-auto flex-1 no-scrollbar space-y-8">
          
          {selectedItem ? (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-[#3E2723] dark:text-[#FAF9F6]">
                  {selectedItem.type}
                </h2>
                <button onClick={() => setSelectedId(null)} className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-full hover:bg-neutral-200 transition">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Parametric Dimensions */}
              <div className="space-y-3 p-4 bg-[#FAF9F6] dark:bg-[#2A1F1A] rounded-2xl border border-[#C5A059]/10">
                <h4 className="font-bold text-sm text-[#C5A059] uppercase tracking-wider mb-2">Dimensions (Meters)</h4>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium"><span>Width</span><span>{selectedItem.width.toFixed(2)}m</span></div>
                  <input type="range" min="0.4" max="3.0" step="0.05" value={selectedItem.width} onChange={e => updateSelectedItem({ width: parseFloat(e.target.value) })} className="w-full accent-[#C5A059]" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium"><span>Height</span><span>{selectedItem.height.toFixed(2)}m</span></div>
                  <input type="range" min="0.2" max="2.6" step="0.05" value={selectedItem.height} onChange={e => updateSelectedItem({ height: parseFloat(e.target.value) })} className="w-full accent-[#C5A059]" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium"><span>Depth</span><span>{selectedItem.depth.toFixed(2)}m</span></div>
                  <input type="range" min="0.3" max="2.0" step="0.05" value={selectedItem.depth} onChange={e => updateSelectedItem({ depth: parseFloat(e.target.value) })} className="w-full accent-[#C5A059]" />
                </div>
              </div>

              {/* Premium Materials */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-[#C5A059] uppercase tracking-wider">Physical Finish</h4>
                <div className="grid grid-cols-2 gap-3">
                  {(Object.keys(MATERIALS) as MaterialType[]).map(mat => (
                    <button
                      key={mat}
                      onClick={() => updateSelectedItem({ material: mat })}
                      className={cn(
                        "p-3 rounded-xl border text-left flex flex-col gap-1 transition-all",
                        selectedItem.material === mat 
                          ? "border-[#C5A059] bg-[#C5A059]/5 shadow-sm ring-1 ring-[#C5A059]" 
                          : "border-neutral-200 dark:border-neutral-800 hover:border-[#C5A059]/50"
                      )}
                    >
                      <div className="w-full h-8 rounded-md shadow-inner" style={{ backgroundColor: MATERIALS[mat].color }} />
                      <span className="text-xs font-bold mt-1 text-[#3E2723] dark:text-[#FAF9F6]">{mat}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Button onClick={handleDeleteItem} variant="destructive" className="w-full mt-4 bg-red-500/10 text-red-500 hover:bg-red-500/20 font-bold border-none h-12 rounded-xl">
                Remove Item
              </Button>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-left-4">
              {/* Room Setup */}
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-4 text-[#3E2723] dark:text-[#FAF9F6]">Room Setup</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500">Length (Meters)</label>
                    <input type="number" value={roomSize.l} onChange={e => setRoomSize({ ...roomSize, l: parseFloat(e.target.value) || 1 })} className="w-full bg-[#FAF9F6] dark:bg-[#2A1F1A] border border-[#C5A059]/10 rounded-xl px-4 py-3 outline-none focus:border-[#C5A059] transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500">Width (Meters)</label>
                    <input type="number" value={roomSize.w} onChange={e => setRoomSize({ ...roomSize, w: parseFloat(e.target.value) || 1 })} className="w-full bg-[#FAF9F6] dark:bg-[#2A1F1A] border border-[#C5A059]/10 rounded-xl px-4 py-3 outline-none focus:border-[#C5A059] transition-colors" />
                  </div>
                </div>
              </div>

              {/* Catalog Additions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold tracking-tight text-[#3E2723] dark:text-[#FAF9F6]">Add Furniture</h2>
                </div>
                <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar -mx-6 px-6">
                  {(Object.keys(DEFAULT_DIMENSIONS) as FurnitureType[]).map(type => (
                    <button
                      key={type}
                      onClick={() => handleAddItem(type)}
                      className="min-w-[120px] p-4 bg-white dark:bg-[#2A1F1A] rounded-2xl border border-[#C5A059]/10 shadow-sm hover:border-[#C5A059] transition-all flex flex-col items-center justify-center gap-3 active:scale-95 group"
                    >
                      <div className="w-12 h-12 rounded-full bg-[#FAF9F6] dark:bg-[#1C1816] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus className="w-5 h-5 text-[#C5A059]" />
                      </div>
                      <span className="text-sm font-bold text-[#3E2723] dark:text-[#FAF9F6] text-center">{type}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Action Button Dock */}
        <div className="p-6 border-t border-[#C5A059]/10 bg-white/80 dark:bg-[#1C1816]/80 backdrop-blur-xl">
          <Button 
            onClick={handleSendToMerchant}
            disabled={items.length === 0}
            className="w-full h-14 bg-gradient-to-r from-[#C5A059] to-[#8D6A4E] hover:from-[#b5914a] hover:to-[#765740] text-white font-bold text-base rounded-[1.2rem] shadow-lg border-none flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            Send Custom Order
          </Button>
        </div>
      </div>

    </div>
  );
}
