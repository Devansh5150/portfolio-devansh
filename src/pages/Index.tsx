import { useEffect, useState } from 'react';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import ExperienceSection from '../components/Experience';
import About from '../components/About';
import Services from '../components/Services';
import Leadership from '../components/Leadership';
import ResearchPublications from '../components/ResearchPublications';
import Hackathons from '../components/Hackathons';
import RapidCuts from '../components/RapidCuts';
import PixelCuts from '../components/PixelCuts';
import Robot from '../components/Robot';
import Contact from '../components/Contact';
import { useSEO } from '../hooks/useSEO';

const sections = [
  { id: 'home', label: 'Introduction', Content: Hero },
  { id: 'projects', label: 'Projects', Content: Projects },
  { id: 'skills', label: 'Skills', Content: Skills },
  { id: 'experience', label: 'Experience', Content: ExperienceSection },
  { id: 'about', label: 'About Devansh Datta', Content: About },
  { id: 'services', label: 'Services', Content: Services },
  { id: 'leadership', label: 'Leadership', Content: Leadership },
  { id: 'research', label: 'Published work', Content: ResearchPublications },
  { id: 'hackathons', label: 'Recognition', Content: Hackathons },
  { id: 'cuts', label: 'What Devansh has built', Content: RapidCuts },
];

const Index = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [chaos, setChaos] = useState(false);

  useSEO({
    title: 'Devansh Datta | AI/ML Engineer & Web Developer',
    description:
      'Portfolio of Devansh Datta — AI/ML engineer, full-stack developer, published author, and startup founder. Tech Lead at SkillSync, CEO of Torq. B.Tech CSE (AIML) at IILM University.',
    keywords:
      'Devansh Datta, AI Developer, Machine Learning, Full-Stack, LLM, Python, React, SkillSync, Torq, IILM',
    canonical: 'https://devanshdattafolio.vercel.app/',
  });

  useEffect(() => {
    // A section is active while it crosses a line 30% down the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActiveSection(current.target.id);
      },
      { rootMargin: '-30% 0px -70% 0px' },
    );
    document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navigation activeSection={activeSection} />
      <main className={`overflow-x-clip ${chaos ? 'chaos' : ''}`}>
        {sections.map(({ id, label, Content }) => (
          <section key={id} id={id} aria-label={label}>
            <Content />
          </section>
        ))}
        <section id="contact" aria-label="Contact">
          <Contact chaos={chaos} onChaos={setChaos} />
        </section>
      </main>
      <PixelCuts />
      <Robot section={activeSection} chaos={chaos} />
    </>
  );
};

export default Index;
