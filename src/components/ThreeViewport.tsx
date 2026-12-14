import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Grid3x3, RotateCcw, RefreshCw, Moon, Sun } from "lucide-react";

interface ThreeViewportProps {
  glbBytes: Uint8Array | null;
  sceneKey: string;
  selectedPart: string | null;
}

function createGalleryEnvTexture(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#141312");

  const makePanel = (
    w: number,
    h: number,
    color: string,
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead warm champagne key softbox
  makePanel(18, 12, "#FFF4E4", [0, 9, 2], [Math.PI / 2, 0, 0]);
  // Molten copper left grazing strip
  makePanel(9, 14, "#EE8D59", [-10, 2, 4], [0, Math.PI / 2.2, 0]);
  // Cool architectural silver right fill strip
  makePanel(10, 13, "#CED9E8", [10, 2, 3], [0, -Math.PI / 2.2, 0]);
  // Subtle warm stone floor bounce
  makePanel(14, 14, "#5E3B28", [0, -8, 2], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function ThreeViewport({ glbBytes, sceneKey, selectedPart }: ThreeViewportProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [darkStage, setDarkStage] = useState(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const envsRef = useRef<{ light: THREE.Texture | null; dark: THREE.Texture | null }>({
    light: null,
    dark: null,
  });
  const lightsRef = useRef<{
    key: THREE.DirectionalLight | null;
    rim: THREE.PointLight | null;
    fill: THREE.DirectionalLight | null;
  }>({ key: null, rim: null, fill: null });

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
    scene.background = new THREE.Color("#141312");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      34,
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
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const lightEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const darkEnv = createGalleryEnvTexture(renderer);
    envsRef.current = { light: lightEnv, dark: darkEnv };
    scene.environment = darkEnv;
    scene.environmentIntensity = 1.05;

    const keyLight = new THREE.DirectionalLight("#FFF5E8", 2.2);
    keyLight.position.set(7, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#E87A48", 16, 22);
    rimLight.position.set(-5.5, 2.2, 4.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight("#D7E2F0", 1.0);
    fillLight.position.set(-8, 5, -7);
    scene.add(fillLight);

    lightsRef.current = { key: keyLight, rim: rimLight, fill: fillLight };

    const grid = new THREE.GridHelper(10, 20, "#cbd5e1", "#e8edf3");
    grid.visible = false;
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
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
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
      lightEnv.dispose();
      darkEnv.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync Dark Gallery vs White Studio backdrop & lighting
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const grid = gridRef.current;
    const { key, rim, fill } = lightsRef.current;
    if (!scene || !renderer) return;

    if (darkStage) {
      scene.background = new THREE.Color("#11100f");
      scene.environment = envsRef.current.dark;
      scene.environmentIntensity = 1.08;
      renderer.toneMappingExposure = 1.18;
      if (grid) grid.visible = false;
      if (key) key.intensity = 2.25;
      if (rim) rim.intensity = 16;
      if (fill) fill.intensity = 1.0;
    } else {
      scene.background = new THREE.Color("#efeae2");
      scene.environment = envsRef.current.light;
      scene.environmentIntensity = 0.92;
      renderer.toneMappingExposure = 1.05;
      if (grid) grid.visible = false;
      if (key) key.intensity = 1.65;
      if (rim) rim.intensity = 4;
      if (fill) fill.intensity = 0.85;
    }
  }, [darkStage]);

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
          if (std.userData.baseOpacity === undefined) {
            std.userData.baseOpacity = std.opacity;
            std.userData.baseTransparent = std.transparent;
          }
          if (selectedPart && !matchesPart) {
            std.transparent = true;
            std.opacity = Math.min(std.userData.baseOpacity, 0.24);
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

        const targetY = size.y * normScale * 0.48;
        const target = new THREE.Vector3(0, targetY, 0);
        const aspect = camera.aspect || 1.2;
        const dist = aspect < 1.15 ? 6.4 : 5.3;
        const camPos = new THREE.Vector3(dist * 0.72, targetY + dist * 0.44, dist * 0.90);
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

  const btnStyle = darkStage
    ? {
        background: "rgba(255, 255, 255, 0.08)",
        borderColor: "rgba(255, 255, 255, 0.14)",
        color: "#e2e8f0",
      }
    : undefined;

  return (
    <div className="relative h-full w-full">
      <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        <button
          type="button"
          className="qp-btn"
          aria-label="切换暗幕与暖纸背景"
          onClick={() => setDarkStage((v) => !v)}
          style={btnStyle}
        >
          {darkStage ? <Sun size={13} strokeWidth={1.8} /> : <Moon size={13} strokeWidth={1.8} />}
          <span>{darkStage ? "暖纸" : "暗幕"}</span>
        </button>
        <button
          type="button"
          className="qp-btn"
          aria-label="切换线框模式"
          onClick={() => setWireframe((v) => !v)}
          style={
            wireframe
              ? { borderColor: "#60a5fa", color: darkStage ? "#93c5fd" : "var(--brand-cobalt)", background: darkStage ? "rgba(37, 99, 235, 0.22)" : undefined }
              : btnStyle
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
              ? { borderColor: darkStage ? "rgba(232,122,72,0.55)" : "var(--brand-cobalt)", color: darkStage ? "#fdba74" : "var(--brand-cobalt)", background: darkStage ? "rgba(232,122,72,0.14)" : undefined }
              : btnStyle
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
          style={btnStyle}
        >
          <RotateCcw size={13} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
