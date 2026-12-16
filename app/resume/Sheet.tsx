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
  const [zoom, setZoom] = useState(100);
  const zoomTo = useRef<(percent: number) => void>(null);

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
    lamp.position.set(-2, 2.5, 9);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.radius = 18;
    const ground = new Mesh(new PlaneGeometry(10, 10), new ShadowMaterial({ opacity: 0.38 }));
    ground.position.z = -0.82;
    ground.receiveShadow = true;
    scene.add(sheet, ground, new AmbientLight(0xffffff, 2.32), lamp);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rest = { x: reduced.matches ? 0 : -0.08, y: reduced.matches ? 0 : -0.18 };
    const flat = { x: 0, y: 0 };
    const roll = reduced.matches ? 0 : -0.045;
    let target = rest;
    let viewHeight = 0;
    let requestedZoom = 100;
    const pointers = new Map<number, PointerEvent>();
    let frame = 0;
    let disposed = false;
    let loaded = false;
    sheet.rotation.set(rest.x, rest.y, roll);

    function draw() {
      frame = 0;
      if (!loaded) return;
      const ease = reduced.matches ? 1 : 0.15;
      sheet.rotation.x += (target.x - sheet.rotation.x) * ease;
      sheet.rotation.y += (target.y - sheet.rotation.y) * ease;
      const angle = camera.zoom > 1 ? 0 : roll;
      sheet.rotation.z += (angle - sheet.rotation.z) * ease;
      renderer.render(scene, camera);
      if (Math.abs(target.x - sheet.rotation.x) + Math.abs(target.y - sheet.rotation.y)
        + Math.abs(angle - sheet.rotation.z) > 0.001) schedule();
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
      viewHeight = 2 * Math.max(1.74, 1.26 / camera.aspect);
      camera.position.z = viewHeight / (2 * Math.tan(Math.PI / 12));
      camera.updateProjectionMatrix();
      pan(0, 0);
    }
    function pan(dx: number, dy: number) {
      const height = viewHeight / camera.zoom;
      const unit = height / Math.max(1, surface.clientHeight);
      const limitX = Math.max(0, 1.14 - height * camera.aspect / 2);
      const limitY = Math.max(0, 1.58 - height / 2);
      camera.position.x = Math.max(-limitX, Math.min(limitX, camera.position.x - dx * unit));
      camera.position.y = Math.max(-limitY, Math.min(limitY, camera.position.y + dy * unit));
      schedule();
    }

    function magnify(percent: number, x = 0, y = 0) {
      // Accumulate small trackpad movements before rounding the displayed percentage.
      requestedZoom = Math.min(350, Math.max(75, percent));
      const next = Math.round(requestedZoom);
      const ratio = next / 100 / camera.zoom;
      camera.zoom = next / 100;
      camera.updateProjectionMatrix();
      target = camera.zoom > 1 ? flat : rest;
      // Keep the point under the mouse or between the fingertips in place.
      pan(x * (1 - ratio), y * (1 - ratio));
      setZoom(next);
    }
    zoomTo.current = magnify;

    function wheel(event: WheelEvent) {
      if (!loaded || event.ctrlKey) return;
      event.preventDefault();
      const rect = surface.getBoundingClientRect();
      const delta = event.deltaMode === 0 ? event.deltaY : event.deltaY * 16;
      magnify(requestedZoom * Math.exp(-delta * 0.002),
        event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
    }
    function start(event: PointerEvent) {
      if (event.button !== 0) return;
      surface.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, event);
    }
    function move(event: PointerEvent) {
      const previous = pointers.get(event.pointerId);
      if (previous) pointers.set(event.pointerId, event);
      if (previous && pointers.size === 2) {
        const other = [...pointers.values()].find(p => p.pointerId !== event.pointerId)!;
        const distance = (p: PointerEvent) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
        const rect = surface.getBoundingClientRect();
        magnify(requestedZoom * distance(event) / Math.max(1, distance(previous)),
          (event.clientX + other.clientX - rect.width) / 2 - rect.left,
          (event.clientY + other.clientY - rect.height) / 2 - rect.top);
        return;
      }
      if (camera.zoom > 1) {
        if (previous) pan(event.clientX - previous.clientX, event.clientY - previous.clientY);
        return;
      }
      if (reduced.matches && !event.buttons) return;
      const rect = surface.getBoundingClientRect();
      target = {
        x: (0.5 - (event.clientY - rect.top) / rect.height) * 0.56,
        y: ((event.clientX - rect.left) / rect.width - 0.5) * 0.88,
      };
      schedule();
    }
    function end(event: PointerEvent) {
      pointers.delete(event.pointerId);
      if (camera.zoom <= 1) target = rest;
      schedule();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    const events = new AbortController();
    const { signal } = events;
    surface.addEventListener("wheel", wheel, { passive: false, signal });
    surface.addEventListener("pointerdown", start, { signal });
    surface.addEventListener("pointermove", move, { signal });
    surface.addEventListener("pointerup", end, { signal });
    surface.addEventListener("pointerleave", end, { signal });
    surface.addEventListener("pointercancel", end, { signal });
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
      events.abort();
      zoomTo.current = null;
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
      <div className="relative flex min-h-60 flex-1 justify-center [background:radial-gradient(ellipse_at_center,var(--line),transparent_75%)]">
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
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute h-full w-full max-w-[100dvh] drop-shadow-[0_8px_14px_#0003] ${ready ? "touch-none" : "pointer-events-none"} ${zoom > 100 ? "cursor-grab active:cursor-grabbing" : "cursor-move"}`}
        />
      </div>
      <div className="relative flex flex-col items-center gap-2 px-2 py-3 text-sm">
        {ready && (
          <div role="group" aria-label="Résumé zoom" className="flex items-center rounded-full border border-line bg-bg p-1 shadow-sm">
            <button type="button" aria-label="Zoom out" disabled={zoom <= 75} onClick={() => zoomTo.current?.(zoom - 25)}
              className="size-11 rounded-full text-xl hover:bg-faint disabled:cursor-default disabled:opacity-30">−</button>
            <button type="button" title="Reset zoom" aria-label={`Reset zoom, currently ${zoom}%`} onClick={() => zoomTo.current?.(100)}
              className="h-11 w-20 rounded-full font-mono text-sm tabular-nums hover:bg-faint">{zoom}%</button>
            <button type="button" aria-label="Zoom in" disabled={zoom >= 350} onClick={() => zoomTo.current?.(zoom + 25)}
              className="size-11 rounded-full text-xl hover:bg-faint disabled:cursor-default disabled:opacity-30">+</button>
          </div>
        )}
        <p className="text-center text-muted">
          {!ready ? "Select Web mode to read" : zoom > 100
            ? "Drag to pan · Select the percentage to reset"
            : "Move or drag to tilt · Scroll or pinch to zoom"}
        </p>
      </div>
    </>
  );
}
