import {
  AmbientLight, CanvasTexture, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry,
  Scene, SRGBColorSpace, WebGLRenderer, type BufferGeometry, type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Key = { label: string; name: string; shortcut: string; top: string; text: string };

function lettering(width: number, height: number) {
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const texture = new CanvasTexture(surface);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return { ctx: surface.getContext("2d")!, texture };
}

export function createKeyboard(canvas: HTMLCanvasElement, controls: HTMLElement, keys: Key[]) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 3.4, -3.4, 0.1, 40);
  camera.position.z = 15;
  const body = new Group();
  scene.add(body, new AmbientLight(0xffffff, 1.45));
  const lamp = new DirectionalLight(0xfff8ef, 2.25);
  lamp.position.set(-4, 7, 11);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.normalBias = 0.012;
  lamp.shadow.bias = -0.0003;
  const rim = new DirectionalLight(0xddeaff, 1.45);
  rim.position.set(5, -4, 2);
  scene.add(lamp, rim);

  function add(parent: Group, geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = material instanceof MeshStandardMaterial;
    parent.add(mesh);
    return mesh;
  }

  const finish = (color: string, metalness = 0.28) =>
    new MeshStandardMaterial({ color, metalness, roughness: 0.48 });
  const aluminum = finish("#a8aaac", 0.54);
  const graphite = finish("#292a32");
  const well = finish("#101116", 0);
  const orange = finish("#ff6634");
  add(body, new RoundedBoxGeometry(6.62, 5.28, 0.52, 4, 0.23), graphite, 0, 0, -0.22);
  add(body, new RoundedBoxGeometry(6.61, 5.27, 0.12, 3, 0.06), orange, 0, 0, -0.09);
  add(body, new RoundedBoxGeometry(6.66, 5.32, 0.41, 5, 0.19), aluminum, 0, 0, 0.14);
  add(body, new RoundedBoxGeometry(6.16, 4.16, 0.15, 3, 0.07), well, 0, -0.35, 0.31);
  add(body, new RoundedBoxGeometry(3.6, 0.52, 0.29, 3, 0.065), graphite, 0, 2.17, 0.475);

  const screen = lettering(768, 96);
  add(body, new PlaneGeometry(3.48, 0.435), new MeshBasicMaterial({ map: screen.texture }), 0, 2.17, 0.625);
  const dial = new CylinderGeometry(0.28, 0.29, 0.26, 48);
  add(body, dial, graphite, 2.64, 2.17, 0.49).rotation.x = Math.PI / 2;
  add(body, new CylinderGeometry(0.24, 0.24, 0.035, 48), aluminum, 2.64, 2.17, 0.63).rotation.x = Math.PI / 2;
  add(body, new RoundedBoxGeometry(0.034, 0.13, 0.015), orange, 2.64, 2.33, 0.651);
  const light = new CylinderGeometry(0.055, 0.055, 0.035, 16);
  for (const [index, color] of ["#ff6433", "#ffd694", "#7cebbe"].entries()) {
    add(body, light, new MeshBasicMaterial({ color }), -2.8 + index * 0.22, 2.17, 0.36).rotation.x = Math.PI / 2;
  }

  // Narrow the top of each molded keycap while keeping its footprint and rounded edges.
  const cap = new RoundedBoxGeometry(0.92, 0.92, 0.54, 4, 0.105);
  const positions = cap.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const taper = 1 - (positions.getZ(i) + 0.27) * 0.24;
    positions.setXY(i, positions.getX(i) * taper, positions.getY(i) * taper);
  }
  cap.computeVertexNormals();
  const face = new PlaneGeometry(0.74, 0.74);
  const caps = keys.map((key, index) => {
    const group = new Group();
    group.position.set(index % 6 - 2.5, 1.15 - Math.floor(index / 6), 0.64);
    body.add(group);
    const plastic = finish(key.top, 0.02);
    add(group, cap, plastic, 0, 0, 0);
    const { ctx, texture } = lettering(256, 256);
    ctx.fillStyle = key.text;
    ctx.font = "bold 62px monospace";
    ctx.fillText(key.shortcut, 20, 71);
    ctx.textAlign = "center";
    ctx.font = "bold 92px Arial, sans-serif";
    ctx.fillText(key.label, 128, 179, 208);
    const print = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
    add(group, face, print, 0, 0, 0.274);
    return { group, plastic, print, held: false, releaseAt: 0 };
  });

  let frame = 0;
  let compact = false;
  let intro = 0;
  let mouseX = 0;
  let mouseY = 0;
  let reduced = false;
  const buttons = Array.from(controls.querySelectorAll("button"));
  function draw(now: number) {
    frame = 0;
    const pitch = (compact ? -0.24 : -0.48) - intro * (compact ? 0.31 : 0.16) + mouseY * 0.2;
    const yaw = (compact ? -0.05 : -0.18) + intro * (compact ? 0.42 : 0.62) + mouseX * 0.4;
    const roll = (compact ? 0.035 : 0.16) - intro * (compact ? 0.11 : 0.27);
    const ease = reduced ? 1 : 0.19;
    body.rotation.x += (pitch - body.rotation.x) * ease;
    body.rotation.y += (yaw - body.rotation.y) * ease;
    body.rotation.z += (roll - body.rotation.z) * ease;
    let moving = Math.abs(pitch - body.rotation.x) + Math.abs(yaw - body.rotation.y) + Math.abs(roll - body.rotation.z) > 0.001;
    for (const { group, held, releaseAt } of caps) {
      const target = held || now < releaseAt ? 0.41 : 0.64;
      if (!held && now < releaseAt) moving = true;
      group.position.z += (target - group.position.z) * (reduced ? 1 : 0.46);
      if (Math.abs(target - group.position.z) > 0.001) moving = true;
    }
    renderer.render(scene, camera);
    // WebGL clears the drawing buffer after the frame is presented.
    const copy = document.querySelector<HTMLCanvasElement>(".theme-copy [data-ready] canvas");
    if (copy) {
      if (copy.width !== canvas.width) copy.width = canvas.width;
      if (copy.height !== canvas.height) copy.height = canvas.height;
      const ctx = copy.getContext("2d");
      ctx?.clearRect(0, 0, copy.width, copy.height);
      ctx?.drawImage(canvas, 0, 0);
    }

    // Project the real HTML buttons onto the keys so touch, focus and clicks all line up.
    const m = body.matrixWorld.elements;
    const width = camera.right * 2;
    const height = camera.top * 2;
    controls.style.left = `${50 + 100 * (-0.35 * m[4] + 0.91 * m[8]) / width}%`;
    controls.style.top = `${50 - 100 * (-0.35 * m[5] + 0.91 * m[9]) / height}%`;
    controls.style.transform = `translate(-50%, -50%) matrix(${m[0]},${-m[1]},${-m[4]},${m[5]},0,0)`;
    if (moving) invalidate();
  }

  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    compact = clientWidth < 515;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.right = compact ? 3.66 : 4.16;
    camera.left = -camera.right;
    camera.top = camera.right * clientHeight / clientWidth;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    controls.style.width = `${300 / camera.right}%`;
    controls.style.height = `${200 / camera.top}%`;
    invalidate();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("themechange", invalidate);
  resize();

  return {
    pose(progress: number, x: number, y: number, still: boolean) {
      if (intro === progress && mouseX === x && mouseY === y && reduced === still) return;
      intro = progress;
      mouseX = x;
      mouseY = y;
      reduced = still;
      invalidate();
    },
    update(selected: number) {
      const { ctx, texture } = screen;
      ctx.fillStyle = "#13161b";
      ctx.fillRect(0, 0, 768, 96);
      ctx.fillStyle = "#f8f6ed";
      ctx.textAlign = "center";
      ctx.font = "bold 52px monospace";
      ctx.fillText(keys[selected].name, 384, 65, 720);
      texture.needsUpdate = true;
      caps.forEach((key, i) => {
        const { dimmed, down } = buttons[i].dataset;
        // Give quick taps enough frames for the cap to bottom out.
        if (down === "true" && !key.held && !reduced) key.releaseAt = performance.now() + 95;
        key.held = down === "true";
        key.plastic.color.set(keys[i].top).multiplyScalar(dimmed === "true" ? 0.34 : 1);
        key.plastic.emissive.set(i === selected ? keys[i].top : "#000000").multiplyScalar(0.23);
        key.print.opacity = dimmed === "true" ? 0.55 : 1;
      });
      invalidate();
    },
    dispose() {
      observer.disconnect();
      window.removeEventListener("themechange", invalidate);
      cancelAnimationFrame(frame);
      body.traverse((mesh) => {
        if (!(mesh instanceof Mesh)) return;
        mesh.geometry.dispose();
        mesh.material.map?.dispose();
        mesh.material.dispose();
      });
      lamp.shadow.dispose();
      renderer.dispose();
    },
  };
}
