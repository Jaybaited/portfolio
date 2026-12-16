"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AmbientLight, BoxGeometry, DirectionalLight, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SRGBColorSpace, Texture, WebGLRenderer,
} from "three";

export function Sheet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const surface = canvas.current!;
    const image = page.current!;
    const context = surface.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return;

    const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    const print = new Texture(image);
    print.colorSpace = SRGBColorSpace;

    // A thin A4 sheet with a gentle bow and one lifted corner.
    const paper = new BoxGeometry(2.1, 2.97, 0.009, 36, 48);
    const vertices = paper.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i);
      const y = vertices.getY(i);
      const corner = Math.max(0, x - y - 1.86);
      vertices.setZ(i, vertices.getZ(i) + 0.045 * x * x + 0.25 * corner * corner);
    }
    paper.computeVertexNormals();
    const sheet = new Mesh(paper, new MeshStandardMaterial({ map: print, roughness: 0.96 }));
    sheet.castShadow = true;

    const lamp = new DirectionalLight(0xfffaf3, 1.02);
    lamp.position.set(-2, 3, 9);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.radius = 14;
    const ground = new Mesh(new PlaneGeometry(10, 10), new ShadowMaterial({ opacity: 0.18 }));
    ground.position.z = -0.92;
    ground.receiveShadow = true;
    scene.add(sheet, ground, new AmbientLight(0xffffff, 2.32), lamp);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rest = { x: reduced.matches ? 0 : -0.08, y: reduced.matches ? 0 : -0.18 };
    let target = rest;
    let frame = 0;
    let disposed = false;
    let loaded = false;
    sheet.rotation.set(rest.x, rest.y, reduced.matches ? 0 : -0.045);

    function draw() {
      frame = 0;
      if (!loaded) return;
      const ease = reduced.matches ? 1 : 0.15;
      sheet.rotation.x += (target.x - sheet.rotation.x) * ease;
      sheet.rotation.y += (target.y - sheet.rotation.y) * ease;
      renderer.render(scene, camera);
      if (Math.abs(target.x - sheet.rotation.x) + Math.abs(target.y - sheet.rotation.y) > 0.001) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const { clientWidth: width, clientHeight: height } = surface;
      if (!width || !height) return;
      // Supersample the fine print even on standard-density screens.
      renderer.setPixelRatio(Math.min(2, Math.max(1, 1800 / Math.max(width, height))));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = Math.max(1.74, 1.26 / camera.aspect) / Math.tan(Math.PI / 12);
      camera.updateProjectionMatrix();
      schedule();
    }
    function tilt(event: PointerEvent) {
      if (reduced.matches && !event.buttons) return;
      const rect = surface.getBoundingClientRect();
      target = {
        x: (0.5 - (event.clientY - rect.top) / rect.height) * 0.56,
        y: ((event.clientX - rect.left) / rect.width - 0.5) * 0.88,
      };
      schedule();
    }
    function reset() {
      target = rest;
      schedule();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    surface.addEventListener("pointermove", tilt);
    surface.addEventListener("pointerleave", reset);
    surface.addEventListener("pointercancel", reset);
    image.decode().then(() => {
      if (disposed) return;
      print.needsUpdate = true;
      loaded = true;
      resize();
      setReady(true);
    }).catch(() => { /* The original PDF and web mode remain available. */ });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      surface.removeEventListener("pointermove", tilt);
      surface.removeEventListener("pointerleave", reset);
      surface.removeEventListener("pointercancel", reset);
      paper.dispose();
      print.dispose();
      sheet.material.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      lamp.shadow.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <div className="relative flex min-h-60 flex-1 justify-center">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(var(--muted)_0.8px,transparent_0.8px)] [background-size:18px_18px]" />
        <Image
          ref={page}
          src="/resume.webp"
          alt="Ciejay Fortu’s résumé. Select Web mode for the full text."
          width={1698}
          height={2400}
          loading="eager"
          unoptimized
          className={ready ? "sr-only" : "absolute inset-0 m-auto size-[83%] object-contain drop-shadow-xl"}
        />
        <canvas ref={canvas} aria-hidden className="absolute h-full w-full max-w-[100dvh] touch-none cursor-move" />
      </div>
      <p className="px-3 py-5 text-center text-sm text-muted">
        {ready && <>Move or drag to tilt <span className="px-2 text-accent">·</span></>}
        Select Web mode to read
      </p>
    </>
  );
}
