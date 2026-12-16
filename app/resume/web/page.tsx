import styles from "./page.module.css";

export const metadata = { title: "Ciejay Fortu · Résumé" };

const competencies = [
  ["Technical skills", ["Computer System Servicing", "Interaction Design", "Computer Networking", "Full-Stack Web Development", "Graphic Design", "Technical Documentation", "Database Management", "Media Literacy", "Microsoft Proficient"]],
  ["Programming languages", ["JavaScript", "Python", "HTML/CSS", "TypeScript", "Java", "C#"]],
  ["Frameworks & libraries", ["React", "Tailwind CSS", "Next.js", "Prisma"]],
  ["Development tools", ["Visual Studio", "XAMPP", "Android Studio", "VS Code", "GitHub"]],
  ["Database systems", ["MySQL", "PostgreSQL"]],
] as const;

export default function WebResume() {
  return (
    <article className={styles.resume}>
      <h1>Ciejay Fortu</h1>
      <h2>About me</h2>
      <p>
        Results-driven Information Technology student with hands-on experience in full-stack web development, desktop applications, database management, and system troubleshooting. Adept at developing innovative solutions such as computer vision integrations and point-of-sale systems. Demonstrates strong problem-solving skills, adaptability, and a commitment to continuous learning and professional growth.
      </p>

      <h2>Core competencies</h2>
      <div className={styles.skills}>
        {competencies.map(([title, items]) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
        ))}
      </div>

      <h2>Education</h2>
      <h3>Bachelor of Science in Information Technology (BSIT) <span>2023 - 2026</span></h3>
      <p>STI College Alabang</p>
      <h3>Information and Communication Technology (ICT) <span>2021 – 2023</span></h3>
      <p>Muntinlupa National High School</p>

      <h2>Relevant experience</h2>
      <h3>Freelance C# Developer <span>2025 - 2026</span></h3>
      <ul>
        <li>Developed a custom Pisonet tracker desktop application using C# Windows Forms to monitor usage and automate timekeeping.</li>
        <li>Designed the user interface and system logic to ensure accurate session tracking and reliable performance.</li>
      </ul>

      <h2>Technical projects</h2>
      <h3>SafeCheck–SignSpeak Capstone Project | Full-Stack Developer <span>2025 - 2026</span></h3>
      <ul>
        <li>Developed a system integrating computer vision for Filipino Sign Language recognition to enhance accessibility.</li>
        <li>Implemented an RFID-based student attendance monitoring system with real-time web-based data tracking and database management.</li>
      </ul>
      <h3>e-Borrow Web System | Frontend Developer <span>2024 - 2025</span></h3>
      <ul>
        <li>Created a responsive web-based equipment lending system using modern frontend frameworks.</li>
        <li>Designed the user interface layouts and presentation materials to effectively pitch the system&apos;s core functionality.</li>
      </ul>

      <h2>Additional information</h2>
      <ul>
        <li><strong>Languages:</strong> English, Filipino.</li>
        <li><strong>Certifications:</strong> Java Fundamentals (2024), Computer Systems Servicing NC II (2023).</li>
        <li><strong>Awards/Activities:</strong> CODEFEST 1<sup>st</sup> Runner up (Tagisan ng Talino at Sining) (2026)</li>
      </ul>
    </article>
  );
}
