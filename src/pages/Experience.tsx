import { Link } from 'react-router-dom';
import ExperienceEntry from '../components/ExperienceEntry';
import { experiences } from '../data/experience';
import { useSEO } from '../hooks/useSEO';

const Experience = () => {
  useSEO({
    title: 'Work Experience | Devansh Datta',
    description:
      'Software Development Experience of Devansh Datta including internship at Haryana State Higher Education Council (HSHEC) building government digital governance platforms.',
    keywords:
      'Devansh Datta work experience, HSHEC, Haryana State Higher Education Council, Software Development Intern, Full-Stack Developer, REST APIs, NEP Excellence Award Portal',
    canonical: 'https://devanshdattafolio.vercel.app/experience',
  });

  return (
    <main className="shell min-h-screen py-16">
      <Link to="/" className="text-link">Back to portfolio</Link>
      <h1 className="display mt-12 text-4xl text-fg sm:text-6xl">Work experience</h1>
      <div className="mt-14 space-y-14">
        {experiences.map((entry) => (
          <ExperienceEntry key={entry.company} entry={entry} />
        ))}
      </div>
    </main>
  );
};

export default Experience;
