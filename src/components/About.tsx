import { PHOTO_URL } from '../data/links';

const About = () => (
  <div className="scene-blue">
    <div className="shell py-24">
    <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-12">
      <img
        src={PHOTO_URL}
        alt="Devansh Datta"
        loading="lazy"
        className="aspect-square w-full max-w-sm border-4 border-fg object-cover shadow-[10px_10px_0_#0a0a0a] lg:col-span-4"
      />
      <div className="lg:col-span-8">
        <h2 className="section-title">About me</h2>
        <div className="mt-6 max-w-[65ch] space-y-4 text-lg leading-relaxed text-soft">
          <p>
            I'm a full-stack AI engineer. I've built an emergency roadside platform, an engine that
            maps ancient philosophy with LLMs, and a music player that reads your mood.
          </p>
          <p>
            I'm studying B.Tech CSE (AI/ML) at IILM University, Gurugram. I also write, and you can
            read more in my{' '}
            <a href="https://linktr.ee/devansh.datta" target="_blank" rel="noopener noreferrer" className="text-link">
              writing portfolio
            </a>
            .
          </p>
        </div>
      </div>
    </div>
    </div>
  </div>
);

export default About;
