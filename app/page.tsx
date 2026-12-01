import Chat from "@/components/Chat";

const projects = [
  { name: "CampusConnect", stack: "Spring Boot, React", note: "Full-stack campus platform, being rebuilt" },
  { name: "Found_U", stack: "Python, Telegram API", note: "Deployed anonymous matchmaking bot" },
  { name: "LLM Resume Evaluator", stack: "Python, Groq, Pydantic", note: "Parses resumes and scores them against a JD" },
  { name: "Movie Watchlist API", stack: "Spring Boot, JUnit", note: "Backend with external API integration" },
];

export default function Home() {
  return (
    <main className="page">
      <div className="intro">
        <h1>Sarvesh Dayal</h1>
        <p>Backend developer in the making: Java, Spring Boot, PostgreSQL, with React and Python alongside.</p>
        <p className="links">
          <a className="btn" href="/resume.pdf" download>Download resume</a>
          <a href="/resume.pdf" target="_blank" rel="noreferrer">View in browser</a>
          <a href="https://github.com/sarveshd399">GitHub</a>
          <a href="https://linkedin.com/in/contactsarvesh">LinkedIn</a>
        </p>
        <ul className="projects">
          {projects.map((p) => (
            <li key={p.name}><b>{p.name}</b><span>{p.stack}</span><em>{p.note}</em></li>
          ))}
        </ul>
      </div>
      <Chat />
    </main>
  );
}
