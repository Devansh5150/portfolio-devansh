import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';

const Achievements = () => {
  useSEO({
    title: 'Achievements & Certifications | Devansh Datta',
    description:
      'Awards, certifications, and recognition earned by Devansh Datta — AI Innovation Award, hackathon finalist, poetry competition winner, and professional certifications in Python, ML, and Web Development.',
    keywords:
      'Devansh Datta achievements, AI Innovation Award, hackathon finalist, Python certification, Machine Learning certificate, IILM University',
    canonical: 'https://devanshdattafolio.vercel.app/achievements',
  });
  const achievements = [{
    title: "AI Innovation Award",
    description: "Recognition for developing an innovative AI-powered solution",
    date: "2024",
    category: "Innovation"
  }, {
    title: "Best Student Project",
    description: "Outstanding project in Computer Science Engineering",
    date: "2024",
    category: "Academic"
  }, {
    title: "Poetry Competition Winner",
    description: "First place in inter-college poetry competition",
    date: "2023",
    category: "Creative"
  }, {
    title: "Hackathon Finalist",
    description: "Top 10 finish in national level hackathon",
    date: "2023",
    category: "Technology"
  }];
  const certificates = [{
    name: "Python Programming Certification",
    issuer: "Coursera",
    year: "2024",
    level: "Advanced"
  }, {
    name: "Machine Learning Fundamentals",
    issuer: "edX",
    year: "2024",
    level: "Intermediate"
  }, {
    name: "Web Development Bootcamp",
    issuer: "FreeCodeCamp",
    year: "2023",
    level: "Advanced"
  }, {
    name: "UI/UX Design Certificate",
    issuer: "Google",
    year: "2023",
    level: "Beginner"
  }];
  return (
    <main className="scene-pink min-h-screen">
      <div className="shell py-16">
      <Link to="/" className="text-link">Back to portfolio</Link>
      <h1 className="display mt-12 text-4xl text-fg sm:text-6xl">Awards and certifications</h1>

      <h2 className="display mt-16 text-2xl text-fg sm:text-3xl">Awards</h2>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {achievements.map((achievement) => (
          <article key={achievement.title} className="card">
            <h3 className="text-xl font-bold text-fg">{achievement.title}</h3>
            <p className="mt-1 text-soft">{achievement.category}, {achievement.date}</p>
            <p className="mt-3 max-w-[60ch] leading-relaxed text-soft">{achievement.description}</p>
          </article>
        ))}
      </div>

      <h2 className="display mt-20 text-2xl text-fg sm:text-3xl">Certifications</h2>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {certificates.map((cert) => (
          <article key={cert.name} className="card">
            <h3 className="text-xl font-bold text-fg">{cert.name}</h3>
            <p className="mt-1 text-soft">{cert.issuer}, {cert.year}</p>
            <p className="mt-1 text-soft">{cert.level} level</p>
          </article>
        ))}
      </div>
      </div>
    </main>
  );
};

export default Achievements;
