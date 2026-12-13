import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Grid3x3, RotateCcw, RefreshCw } from "lucide-react";

interface ThreeViewportProps {
  glbBytes: Uint8Array | null;
  sceneKey: string;
  selectedPart: string | null;
}

export function ThreeViewport({ glbBytes, sceneKey, selectedPart }: ThreeViewportProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const lastKeyRef = useRef<string>("");
  const defaultCamRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 }>({
    pos: new THREE.Vector3(5, 4, 5),
    target: new THREE.Vector3(0, 0, 0),
  });

  // Init WebGL stage once
  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#fbfcfd");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.001,
      2000
    );
    camera.position.set(5, 4, 5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.82;

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.35);
    keyLight.position.set(8, 14, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#dbeafe", 0.55);
    fillLight.position.set(-10, 6, -8);
    scene.add(fillLight);

    const rimLight = new THREE.HemisphereLight("#ffffff", "#e2e8f0", 0.42);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(10, 20, "#cbd5e1", "#e8edf3");
    gridRef.current = grid;
    scene.add(grid);

    const modelGroup = new THREE.Group();
    modelGroupRef.current = modelGroup;
    scene.add(modelGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.autoRotateSpeed = 1.1;
    controlsRef.current = controls;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync autoRotate toggle
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Sync wireframe & selected part emphasis
  useEffect(() => {
    const group = modelGroupRef.current;
    if (!group) return;
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const matchesPart =
        !selectedPart ||
        obj.name === selectedPart ||
        obj.parent?.name === selectedPart ||
        obj.name.startsWith(`${selectedPart}_`);

      for (const m of mats) {
        if ("wireframe" in m) {
          (m as THREE.MeshStandardMaterial).wireframe = wireframe;
        }
        if ("transparent" in m && "opacity" in m) {
          const std = m as THREE.MeshStandardMaterial;
          if (!std.userData.baseOpacity) {
            std.userData.baseOpacity = std.opacity;
            std.userData.baseTransparent = std.transparent;
          }
          if (selectedPart && !matchesPart) {
            std.transparent = true;
            std.opacity = Math.min(std.userData.baseOpacity, 0.28);
          } else {
            std.transparent = std.userData.baseTransparent;
            std.opacity = std.userData.baseOpacity;
          }
          std.needsUpdate = true;
        }
      }
    });
  }, [wireframe, selectedPart, glbBytes]);

  // Load real Sculta GLB bytes into Three.js
  useEffect(() => {
    const group = modelGroupRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const grid = gridRef.current;
    if (!glbBytes || !group || !camera || !controls) return;

    let cancelled = false;
    const loader = new GLTFLoader();
    const copy = new Uint8Array(glbBytes.byteLength);
    copy.set(glbBytes);

    loader.parse(
      copy.buffer,
      "",
      (gltf) => {
        if (cancelled) return;

        // Dispose previous geometry & materials
        while (group.children.length > 0) {
          const child = group.children[0];
          group.remove(child);
          child.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry?.dispose();
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) m.dispose();
            }
          });
        }

        const root = gltf.scene;
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if ("wireframe" in m) {
                (m as THREE.MeshStandardMaterial).wireframe = wireframe;
              }
            }
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);

        // Normalize scale to ~3.2 studio units resting cleanly on Y = 0
        const normScale = 3.2 / maxDim;
        root.scale.setScalar(normScale);
        root.position.set(
          -center.x * normScale,
          -box.min.y * normScale,
          -center.z * normScale
        );

        group.add(root);

        if (grid) {
          grid.position.y = -0.002;
        }

        const targetY = (size.y * normScale) * 0.44;
        const target = new THREE.Vector3(0, targetY, 0);
        const aspect = camera.aspect || 1.2;
        const dist = aspect < 1.15 ? 6.4 : 5.4;
        const camPos = new THREE.Vector3(dist * 0.78, targetY + dist * 0.56, dist * 0.88);
        defaultCamRef.current = { pos: camPos, target };

        if (lastKeyRef.current !== sceneKey) {
          camera.position.copy(camPos);
          controls.target.copy(target);
          camera.near = 0.02;
          camera.far = 200;
          camera.updateProjectionMatrix();
          controls.update();
          lastKeyRef.current = sceneKey;
        }
      },
      (err) => {
        console.error("GLTFLoader parse failed:", err);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [glbBytes, sceneKey, wireframe]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.copy(defaultCamRef.current.pos);
    controlsRef.current.target.copy(defaultCamRef.current.target);
    controlsRef.current.update();
  };

  return (
    <div className="relative h-full w-full">
      <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimalist floating viewport controls (top-right only, zero telemetry clutter) */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        <button
          type="button"
          className="qp-btn"
          aria-label="切换线框模式"
          onClick={() => setWireframe((v) => !v)}
          style={
            wireframe
              ? { borderColor: "var(--brand-cobalt)", color: "var(--brand-cobalt)" }
              : undefined
          }
        >
          <Grid3x3 size={13} strokeWidth={1.8} />
          <span>线框</span>
        </button>
        <button
          type="button"
          className="qp-btn"
          aria-label="切换自动旋转"
          onClick={() => setAutoRotate((v) => !v)}
          style={
            autoRotate
              ? { borderColor: "var(--brand-cobalt)", color: "var(--brand-cobalt)" }
              : undefined
          }
        >
          <RefreshCw size={13} strokeWidth={1.8} />
          <span>旋转</span>
        </button>
        <button
          type="button"
          className="qp-btn"
          aria-label="重置三维视角"
          onClick={handleResetCamera}
        >
          <RotateCcw size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
