import { useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import Pipeline from './Pipeline';
import ParticleText from './ParticleText';
import RetrievalDemo from './demos/RetrievalDemo';
import DispatchDemo from './demos/DispatchDemo';
import MoodDemo from './demos/MoodDemo';
import { GITHUB_URL } from '../data/links';
import { primaryProjects, secondaryProjects, type Project } from '../data/projects';

const SCENES = ['scene-paper', 'scene-blue', 'scene-lime', 'scene-pink'];

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="selection relative">
    <div className="h-[30rem] sm:h-[34rem]">{children}</div>
  </div>
);

const DEMOS: Record<string, ReactNode> = {
  Tatvam: <Stage><RetrievalDemo /></Stage>,
  Torq: <Stage><DispatchDemo /></Stage>,
  Minto: (
    <div className="py-6 text-center text-white">
      <ParticleText>
        <p className="text-[length:min(58vw,38rem)] font-black leading-[0.8] tracking-[-0.06em]">
          <span data-line className="inline-block">48</span>
        </p>
      </ParticleText>
      <p className="serif mt-10 text-4xl text-fg sm:text-6xl">hours, start to finish</p>
    </div>
  ),
  'Mood-Based Spotify Player': <Stage><MoodDemo /></Stage>,
};

const splitTitle = (title: string) => {
  const [name, ...rest] = title.split(' - ');
  return { name, tagline: rest.join(' - ') };
};

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h3 className="text-lg font-bold text-fg">{title}</h3>
    <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-web">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);

const Projects = () => {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <>
      {primaryProjects.map((project, index) => {
        const { name, tagline } = splitTitle(project.title);
        return (
          <div key={project.title} className={SCENES[index % SCENES.length]}>
            <div className="shell py-20 lg:py-28">
              {index === 0 && (
                <div className="mb-20">
                  <h2 className="section-title">What I've built</h2>
                  <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-soft">
                    Go ahead, play with them. They're small simulations, not the real products. Each one ends with how the real system works, and the{' '}
                    <span className="border-2 border-fg bg-ml px-1.5 font-bold text-fg">red steps</span> are the AI/ML.
                  </p>
                </div>
              )}
              <article>
                <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
                  <div>
                    <h3 className="display text-6xl text-fg sm:text-8xl">{name}</h3>
                    {tagline && <p className="serif mt-3 text-3xl text-fg sm:text-4xl">{tagline}</p>}
                  </div>
                  <p className="text-lg font-semibold text-fg">
                    <span className="text-5xl font-black tracking-[-0.05em]">{project.stat.value}</span> {project.stat.label}
                  </p>
                </div>
                <div className="mt-10">{DEMOS[name]}</div>
                <div className="mt-12">
                  <Pipeline flow={project.architectureFlow} mlSteps={project.mlSteps} />
                </div>
                <div className="mt-12 flex flex-wrap gap-4">
                  {project.demo !== '#' && (
                    <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      Try the real {name}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className={`btn ${project.demo === '#' ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    Read the {name} case study
                  </button>
                </div>
              </article>
            </div>
          </div>
        );
      })}

      <div className="scene-paper">
        <div className="shell py-24">
          <h3 className="display text-4xl text-fg sm:text-5xl">Also built</h3>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {secondaryProjects.map((project) => (
              <article key={project.title} className="card">
                <h4 className="text-xl font-bold text-fg">{splitTitle(project.title).name}</h4>
                <p className="mt-2 max-w-[60ch] leading-relaxed text-soft">{project.description}</p>
                <p className="mt-2 max-w-[60ch] leading-relaxed text-fg">{project.impact}.</p>
                <p className="mt-2 text-sm text-soft">{project.tech.join(', ')}</p>
              </article>
            ))}
          </div>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-12">
            See my code on GitHub
          </a>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent data-lenis-prevent className="max-h-[90vh] max-w-3xl overflow-y-auto border-4 border-[#0a0a0a] bg-white p-6 text-fg sm:p-10">
            <DialogHeader className="text-left">
              <DialogTitle className="display text-3xl text-fg">{splitTitle(selected.title).name}</DialogTitle>
              <DialogDescription className="text-base text-soft">
                {selected.category}. {selected.team}, {selected.timeline}.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-8">
              <div>
                <h3 className="text-lg font-bold text-fg">The problem</h3>
                <p className="mt-3 leading-relaxed text-soft">{selected.problemStatement}</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-fg">What I built</h3>
                <p className="mt-3 leading-relaxed text-soft">{selected.detailedDescription}</p>
                <p className="mt-3 leading-relaxed text-soft">
                  <span className="font-semibold text-fg">My part: </span>
                  {selected.bullets.role}.
                </p>
                <p className="mt-3 leading-relaxed text-soft">
                  <span className="font-semibold text-fg">Built with: </span>
                  {selected.tech.join(', ')}.
                </p>
              </div>
              <List title="Architecture" items={selected.architectureDetails} />
              <List title="Features" items={selected.features} />
              <List title="Hard parts" items={selected.challenges} />
              <List title="Awards" items={selected.awards} />
              <div className="flex flex-wrap gap-3">
                {selected.demo !== '#' && (
                  <a href={selected.demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    Open live demo
                  </a>
                )}
                <a href={selected.github} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  See my code on GitHub
                </a>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
};

export default Projects;
