import SkillClassifier from './hero/SkillClassifier';
import { categories } from '../data/about';

const Skills = () => (
  <div className="scene-yellow">
    <div className="shell py-24">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <h2 className="section-title">Web or AI? Let a neural network decide.</h2>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-soft">
            This one is training in your browser right now, learning to separate my web skills from
            my AI/ML ones. Click the plot to add a point and watch it adjust.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <SkillClassifier />
        </div>
      </div>

      <h3 className="mt-24 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">Where I've used them</h3>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        {categories.map((category) => (
          <div key={category.name} className={`card ${category.isMl ? '!bg-[#ff5a3c]' : ''}`}>
            <h4 className="text-xl font-bold text-fg">{category.name}</h4>
            <dl className="mt-5 space-y-4">
              {category.skills.map((skill) => (
                <div key={skill.name}>
                  <dt className="font-semibold text-fg">{skill.name}</dt>
                  <dd className="text-fg">{skill.proof}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default Skills;
