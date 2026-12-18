import type { experiences } from '../data/experience';

const ExperienceEntry = ({ entry }: { entry: (typeof experiences)[number] }) => (
  <article className="grid gap-x-14 gap-y-5 lg:grid-cols-12">
    <div className="text-soft lg:col-span-4">
      <p className="font-semibold text-fg">{entry.period}</p>
      <p className="mt-1">{entry.location}</p>
    </div>
    <div className="lg:col-span-8">
      <h3 className="text-2xl font-bold text-fg">{entry.role}</h3>
      <p className="mt-1 text-lg text-fg">{entry.company}</p>
      <p className="mt-4 max-w-[65ch] leading-relaxed text-soft">{entry.description}</p>
      <ul className="mt-5 max-w-[65ch] list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-web">
        {entry.responsibilities.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-soft">{entry.skills.join(', ')}</p>
    </div>
  </article>
);

export default ExperienceEntry;
