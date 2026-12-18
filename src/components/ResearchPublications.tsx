const highlights = [
  'Explores the philosophical tension between algorithmic decision-making and human intuition',
  'Examines how generative AI challenges traditional notions of creativity and authorship',
  "Proposes a framework for understanding AI's role in augmenting, not replacing, human expression",
];

const ResearchPublications = () => (
  <div className="scene-pink">
    <div className="shell grid items-center gap-x-14 gap-y-10 py-28 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h2 className="font-semibold text-soft">Published book chapter</h2>
        <p className="serif mt-4 text-6xl text-fg sm:text-8xl">AI and the Soul</p>
      </div>
      <div className="lg:col-span-6">
        <p className="max-w-[65ch] text-lg leading-relaxed text-soft">
          Exploring the intersections of artificial intelligence, creativity, and consciousness.
        </p>
        <ul className="mt-5 max-w-[65ch] list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-fg">
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export default ResearchPublications;
