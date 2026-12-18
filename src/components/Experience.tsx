import ExperienceEntry from './ExperienceEntry';
import { experiences } from '../data/experience';
import { timeline } from '../data/about';

const ExperienceSection = () => (
  <div className="scene-paper">
    <div className="shell py-24">
      <h2 className="section-title">Experience</h2>
      <div className="mt-14 space-y-14">
        {experiences.map((entry) => (
          <ExperienceEntry key={entry.company} entry={entry} />
        ))}
      </div>
      <div className="mt-16 border-b-4 border-fg">
        {timeline.map((item) => (
          <details key={item.title} className="border-t-4 border-fg">
            <summary className="fold py-6 text-fg">
              <span className="grid flex-1 gap-x-14 lg:grid-cols-12">
                <span className="self-center font-semibold lg:col-span-3">{item.period}</span>
                <span className="display text-2xl sm:text-4xl lg:col-span-9">{item.title}</span>
              </span>
            </summary>
            <div className="grid gap-x-14 pb-10 lg:grid-cols-12">
              <div className="lg:col-span-9 lg:col-start-4">
                <p className="max-w-[65ch] text-lg leading-relaxed text-soft">{item.description}</p>
                <ul className="mt-5 max-w-[65ch] list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-web">
                  {item.achievements.map((achievement) => (
                    <li key={achievement}>{achievement}</li>
                  ))}
                </ul>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  </div>
);

export default ExperienceSection;
