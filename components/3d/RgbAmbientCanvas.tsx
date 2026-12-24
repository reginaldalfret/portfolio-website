"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const RGB_PALETTE = [0x00e5ff, 0x3478ff, 0x9b5cff, 0xff35c8] as const;

interface ParticleMeta {
  baseX: number;
  baseY: number;
  baseZ: number;
  speedX: number;
  speedY: number;
  speedZ: number;
  ampX: number;
  ampY: number;
  ampZ: number;
  phase: number;
}

function createSoftParticleTexture(): THREE.CanvasTexture | null {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.28, "rgba(255, 255, 255, 0.72)");
  gradient.addColorStop(0.62, "rgba(255, 255, 255, 0.16)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function detectWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function isLightTheme(): boolean {
  return document.documentElement.classList.contains("light");
}

export function RgbAmbientCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches || !detectWebGLSupport()) {
      setCanRender(false);
      return;
    }

    setCanRender(true);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setCanRender(false);
      } else if (detectWebGLSupport()) {
        setCanRender(true);
      }
    };

    motionQuery.addEventListener("change", handleMotionChange);
    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (!canRender) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      setCanRender(false);
      return;
    }

    const getViewportSize = () => ({
      width: Math.max(container.clientWidth || window.innerWidth, 1),
      height: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    const initialSize = getViewportSize();
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 40 : 90;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(initialSize.width, initialSize.height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      initialSize.width / initialSize.height,
      0.1,
      100
    );
    camera.position.z = 16;

    const spreadX = isMobile ? 16 : 26;
    const spreadY = isMobile ? 18 : 16;
    const spreadZ = 14;

    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const meta: ParticleMeta[] = [];

    const paletteColors = RGB_PALETTE.map((hex) => new THREE.Color(hex));

    for (let i = 0; i < particleCount; i++) {
      const baseX = (Math.random() - 0.5) * spreadX;
      const baseY = (Math.random() - 0.5) * spreadY;
      const baseZ = (Math.random() - 0.5) * spreadZ;

      positions[i * 3] = baseX;
      positions[i * 3 + 1] = baseY;
      positions[i * 3 + 2] = baseZ;

      const color = paletteColors[i % paletteColors.length];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      meta.push({
        baseX,
        baseY,
        baseZ,
        speedX: 0.14 + Math.random() * 0.22,
        speedY: 0.12 + Math.random() * 0.2,
        speedZ: 0.1 + Math.random() * 0.16,
        ampX: 0.35 + Math.random() * 0.65,
        ampY: 0.35 + Math.random() * 0.75,
        ampZ: 0.25 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const geometry = new THREE.BufferGeometry();
    const positionAttr = new THREE.BufferAttribute(positions, 3);
    geometry.setAttribute("position", positionAttr);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleTexture = createSoftParticleTexture();
    const initialLight = isLightTheme();

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.55 : 0.72,
      map: particleTexture ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: initialLight ? 0.28 : 0.62,
      depthWrite: false,
      blending: initialLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const applyThemeStyle = () => {
      const light = isLightTheme();
      const targetOpacity = light ? 0.28 : 0.62;
      const targetBlending = light ? THREE.NormalBlending : THREE.AdditiveBlending;

      if (material.opacity !== targetOpacity || material.blending !== targetBlending) {
        material.opacity = targetOpacity;
        material.blending = targetBlending;
        material.needsUpdate = true;
      }
    };

    const themeObserver = new MutationObserver(applyThemeStyle);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const handlePointerMove = (event: MouseEvent) => {
      targetPointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      targetPointer.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    };

    if (hasFinePointer) {
      window.addEventListener("mousemove", handlePointerMove, { passive: true });
    }

    const handleResize = () => {
      if (!renderer) return;
      const { width, height } = getViewportSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
    };

    window.addEventListener("resize", handleResize, { passive: true });

    let rafId: number | null = null;
    let isDisposed = false;
    let lastTimestamp = performance.now();
    let elapsed = 0;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const renderFrame = (timestamp: number) => {
      if (isDisposed || !renderer || document.hidden) {
        rafId = null;
        return;
      }

      const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
      lastTimestamp = timestamp;
      elapsed += delta;

      // Soft mouse parallax interpolation
      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;

      const arr = positionAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const p = meta[i];
        arr[i * 3] = p.baseX + Math.sin(elapsed * p.speedX + p.phase) * p.ampX;
        arr[i * 3 + 1] = p.baseY + Math.cos(elapsed * p.speedY + p.phase * 1.1) * p.ampY;
        arr[i * 3 + 2] = p.baseZ + Math.sin(elapsed * p.speedZ + p.phase * 0.7) * p.ampZ;
      }
      positionAttr.needsUpdate = true;

      points.rotation.y = elapsed * 0.018 + currentPointer.x * 0.08;
      points.rotation.x = Math.sin(elapsed * 0.025) * 0.04 - currentPointer.y * 0.06;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (isDisposed || document.hidden || rafId !== null) return;
      lastTimestamp = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      if (hasFinePointer) {
        window.removeEventListener("mousemove", handlePointerMove);
      }

      geometry.dispose();
      material.dispose();
      particleTexture?.dispose();
      scene.clear();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer = null;
      }
    };
  }, [canRender]);

  if (!canRender) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

export default RgbAmbientCanvas;
