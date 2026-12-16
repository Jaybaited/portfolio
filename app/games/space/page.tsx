"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./space.module.css";

// The launch zones and one collectible per destination come from the Roblox project.
const planets = [
  { name: "The Moon", start: 0, color: "#ffe394", pet: "Moon Cheese Rat" },
  { name: "Mars", start: 40, color: "#ff805f", pet: "Rusty Canyon Bug" },
  { name: "Biolume Jungle", start: 65, color: "#69f5bf", pet: "Kepler Vine Gremlin" },
  { name: "Shattered Crystal Moon", start: 85, color: "#93ccff", pet: "Floating Glass Gremlin" },
];

export default function SpaceDemo() {
  const [planet, setPlanet] = useState(planets[0]);
  const [stage, setStage] = useState<"launch" | "drill" | "return" | "home">("launch");
  const [shell, setShell] = useState(4);
  const [collection, setCollection] = useState<string[]>([]);
  const [missed, setMissed] = useState(false);
  const marker = useRef<HTMLSpanElement>(null);
  const launching = stage === "launch";
  const drilling = stage === "drill";
  const home = stage === "home";

  useEffect(() => {
    if (!marker.current) return;
    const cursor = marker.current;
    const start = performance.now();
    let frame = 0;
    const move = (now: number) => {
      const progress = ((now - start) / 1450) % 2;
      cursor.style.left = `${(1 - Math.abs(1 - progress)) * 100}%`;
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  function act() {
    const power = parseFloat(marker.current?.style.left || "0");
    switch (stage) {
      case "launch":
        setPlanet(planets.findLast((p) => power >= p.start) ?? planets[0]);
        setStage("drill");
        break;
      case "drill":
        setShell(shell - 1);
        if (shell === 1) setStage("return");
        break;
      case "return":
        if (power < 35 || power > 65) {
          setMissed(true);
          return;
        }
        setMissed(false);
        if (!collection.includes(planet.pet)) setCollection([...collection, planet.pet]);
        setStage("home");
        break;
      case "home":
        setShell(4);
        setStage("launch");
    }
  }

  const instructions = {
    launch: "Time your launch. The farther right you stop, the farther you fly.",
    drill: `Crack the shell. ${shell} ${shell === 1 ? "hit" : "hits"} left.`,
    return: missed ? "Missed the dome. Try landing in the green zone again." : "Stop in the green zone to land with your hatchling.",
    home: `${planet.pet} made it home! You've collected ${collection.length} of 4 creatures.`,
  };
  const actions = { launch: "Launch", drill: "Drill egg", return: "Land", home: "Fly again" };

  return (
    <main className={styles.space} style={{ "--tint": launching ? "#faba5c" : planet.color } as CSSProperties}>
      <div className={styles.sky} aria-hidden>
        <div className={styles.planet} />
        <div className={styles.moon} />
        <div className={styles.orbit} />
      </div>
      <div className={styles.scene}>
        <div className={styles.art} aria-hidden>
          {launching ? (
            <div className={styles.rocket}><i /><b /></div>
          ) : drilling ? (
            <div key={shell} className={styles.egg} />
          ) : (
            <div className={styles.pet}><i /><b /></div>
          )}
        </div>
        <div className={styles.panel}>
          <div aria-live="polite">
            <p className={styles.kicker}>Browser demo · {collection.length}/4 collected</p>
            <h1>{launching ? <>Fly to Space<br /><em>to Steal an Egg</em></> : drilling ? planet.name : planet.pet}</h1>
            <p className={styles.hint}>{instructions[stage]}</p>
          </div>
          {launching && (
            <ul className={styles.destinations}>
              {planets.map((p) => (
                <li key={p.name} style={{ color: p.color }}>
                  {p.name} {collection.includes(p.pet) && "✓"}
                </li>
              ))}
            </ul>
          )}
          {!home && (
            <div className={styles.meter} aria-hidden>
              {drilling ? (
                <div style={{ width: shell * 25 + "%", background: planet.color }} />
              ) : (
                <>
                  <div className={launching ? styles.zones : styles.landing} />
                  <span ref={marker} />
                </>
              )}
            </div>
          )}
          <button type="button" onClick={act} className={styles.action}>
            {actions[stage]} <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </main>
  );
}
