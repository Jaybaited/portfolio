import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./AppPreview.module.css";

const screens = [
  { title: "Sign in", detail: "Students and parents use the same sign-in screen. Each account opens a different dashboard." },
  { title: "Student home", detail: "Students can check their gate records, track attendance and pick up their next Filipino Sign Language lesson." },
  { title: "FSL learning", detail: "Practice signs with the camera, play a game, take an assessment or sign a message." },
  { title: "Parent home", detail: "Parents can check which children have arrived and see the latest gate scans for each child." },
  { title: "Notifications", detail: "Arrival, departure and correction alerts keep families up to date throughout the school day." },
];

function Login() {
  return <Image src="/projects/signspeak-login.jpg" width={1182} height={2560} sizes="(min-width: 768px) 360px, 80vw" alt="" />;
}

export function PhoneCover() {
  return <div className={styles.device}><div className={styles.screen}><Login /></div></div>;
}

// Use fictional records and initials in place of the school accounts in the references.
const students = ["Alex D.", "Sam D.", "Mika D."];
const alerts = [
  ["Arrived", "Sam D. entered the school.", "07:42 AM"],
  ["Correction", "The school office corrected an attendance record for Alex D.", "07:36 AM"],
  ["Arrived", "Alex D. entered the school.", "07:30 AM"],
  ["Left", "Mika D. left the school.", "Yesterday, 03:15 PM"],
  ["Left", "Sam D. left the school.", "Yesterday, 03:12 PM"],
  ["Left", "Alex D. left the school.", "Yesterday, 03:10 PM"],
];

function Dashboard({ parent = false }: { parent?: boolean }) {
  return (
    <>
      <div className={styles.greeting}>
        <span>Good afternoon!<strong>{parent ? "Jamie D." : students[0]}</strong>
          {parent ? "Keeping up with your 3 children" : "Ready to explore FSL today?"}</span>
        <b>{parent ? "JD" : "AD"}</b>
      </div>
      {parent ? (
        <>
          <div className={styles.red}><small>Today at school</small><strong>2 of 3</strong>children arrived</div>
          <div className={styles.red}><small>SafeCheck</small><h3>Gate attendance<br />at a glance</h3>See your children’s recorded arrivals and departures at the school gate.</div>
          <small>Your children</small>
          {students.map((student, i) => (
            <div key={student} className={styles.child}>
              <b>{student[0]}D</b>
              <span>{student}<br /><em>{["Grade 4", "Kindergarten", "Grade 7"][i]}</em></span>
              <span>IN<br />{["07:30", "07:42", "--:--"][i]}</span>
              <span>OUT<br />--:--</span>
            </div>
          ))}
        </>
      ) : (
        <>
          <div className={styles.pair}>
            <div><small>Today’s status</small><h3>Attendance</h3><em>At school</em><p>Time in　07:30</p><p>Time out　--:--</p></div>
            <div className={styles.red}><small>Attendance rate</small><strong>92%</strong>23 of 25 school days</div>
          </div>
          <div className={styles.period}>Weekly<span>Monthly</span>Yearly</div>
          <div className={styles.progress}><strong>85%</strong><small>FSL progress</small>22 of 26 letters learned<p>See my progress →</p></div>
          <div className={styles.totals}><span><b>23</b>Days with time in</span><span><b>2</b>No gate record</span></div>
          <h3>Quick access</h3>
          <div className={styles.shortcuts}><span>Practice</span><span>Games</span><span>Assessment</span></div>
          <div className={styles.lesson}><small>Daily lesson</small><h3>Learn Sign Language Now!</h3></div>
        </>
      )}
    </>
  );
}

const tabIcons = {
  Home: "M3 10 12 2l9 8v11h-6v-7H9v7H3Z",
  Attendance: "M3 5h18v16H3ZM3 10h18M7 3v4m10-4v4M8 15l3 3 5-5",
  "FSL Learning": "M5 14V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-2a1.7 1.7 0 0 1 3 2l-5 6Q5 25 5 14Z",
  Notifications: "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0M12 3V1",
  Profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z",
};

function AppScreen({ index }: { index: number }) {
  if (index === 0) return <Login />;
  if (index === 2) return <Image src="/projects/signspeak-learning.jpg" width={1182} height={2560} sizes="360px" loading="eager" alt="" />;
  const tabs = ["Home", "Attendance", index === 1 ? "FSL Learning" : "Notifications", "Profile"] as const;
  return (
    <div className={styles.mock}>
      <div className={styles.status}>12:29<span>▴　▰ 84%</span></div>
      {index === 4 ? (
        <>
          <h2>Notifications</h2>
          <p>6 alerts · 3 unread</p>
          {alerts.map(([type, message, time]) => (
            <div className={styles.alert} key={time}>
              <small>{type}</small><b>{message}</b><em>{time}</em>
            </div>
          ))}
        </>
      ) : <Dashboard parent={index === 3} />}
      <div className={styles.tabs}>
        {tabs.map(tab => (
          <span key={tab} data-active={tab === (index === 4 ? "Notifications" : "Home")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
              <path d={tabIcons[tab]} />
            </svg>
            {tab}
          </span>
        ))}
      </div>
    </div>
  );
}

type PreviewProps = {
  origin: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
};

export function AppPreview({ origin, onClose }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const [index, setIndex] = useState(0);
  const screen = screens[index];
  const move = (step: number) => setIndex(i => (i + step + screens.length) % screens.length);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const place = () => {
      const home = origin.current!.getBoundingClientRect();
      const center = stage.current!.getBoundingClientRect();
      const x = home.left - center.left + (home.width - center.width) / 2;
      const y = home.top - center.top + (home.height - center.height) / 2;
      flight.current!.style.setProperty("--home", `translate(${x}px, ${y}px) scale(${home.width / center.width})`);
    };
    place();
    // Resolve the starting pose before transitioning to the centered one.
    flight.current!.getBoundingClientRect();
    modal.dataset.raised = "true";
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [origin]);

  async function close() {
    const modal = dialog.current!;
    if (modal.dataset.raised !== "true") return;
    modal.dataset.raised = "false";
    await Promise.allSettled(flight.current!.getAnimations().map(a => a.finished));
    modal.close();
    onClose();
  }

  function tilt(event: React.PointerEvent) {
    const box = stage.current!.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1));
    stage.current!.style.setProperty("--tilt", `rotateX(${-y * 9}deg) rotateY(${x * 16}deg)`);
  }

  return (
    <dialog
      ref={dialog}
      aria-label="SignSpeak-SafeCheck Android preview"
      onCancel={event => { event.preventDefault(); void close(); }}
      onClick={event => { if (event.target === event.currentTarget) void close(); }}
      onKeyDown={event => {
        if (event.target instanceof HTMLInputElement) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      className={styles.preview}
    >
      <button type="button" onClick={close} className={styles.close} aria-label="Close">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <div ref={stage} className={styles.stage}>
        <div ref={flight} className={styles.flight}>
          <button
            type="button"
            className={styles.model}
            aria-label="Next app screen"
            onPointerMove={tilt}
            onPointerLeave={() => stage.current?.style.removeProperty("--tilt")}
            onPointerDown={event => {
              event.currentTarget.setPointerCapture(event.pointerId);
              start.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={event => {
              if (event.button !== 0) return;
              const dx = event.clientX - start.current.x;
              const dy = event.clientY - start.current.y;
              if (Math.abs(dx) > Math.max(32, Math.abs(dy))) move(dx > 0 ? -1 : 1);
              else if (Math.hypot(dx, dy) < 12) move(1);
            }}
            onClick={event => { if (event.detail === 0) move(1); }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={styles.rim} style={{ transform: `translateZ(-${i + 1}px)` }} />
            ))}
            <div className={styles.device} aria-hidden>
              <div className={styles.screen}>
                <div className={styles.viewport}>
                  <Login />
                  <div className={styles.track} style={{ transform: `translateX(-${index * 100}%)` }}>
                    {screens.map((s, i) => <div key={s.title}><AppScreen index={i} /></div>)}
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>
        <div className={styles.controls}>
          <button type="button" aria-label="Previous screen" onClick={() => move(-1)}>←</button>
          <div className="min-w-0 flex-1">
            <div aria-live="polite" aria-atomic="true" className="flex items-center justify-between gap-2 text-xs">
              <strong>{screen.title}</strong>
              <span className="font-mono opacity-75">{index + 1} / {screens.length}</span>
              <span className="sr-only">{screen.detail} Sample data.</span>
            </div>
            <input type="range" aria-label="App screen" aria-valuetext={screen.title} min={1} max={screens.length}
              value={index + 1} onChange={event => setIndex(event.target.valueAsNumber - 1)}
              className="block h-6 w-full cursor-pointer accent-[#ff8056]" />
          </div>
          <button type="button" aria-label="Next screen" onClick={() => move(1)}>→</button>
        </div>
      </div>
    </dialog>
  );
}
