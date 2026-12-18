import { Link } from 'react-router-dom';
import { useInView } from '../hooks/useInView';

const Hackathons = () => {
  const { ref, inView } = useInView<HTMLHeadingElement>();

  return (
    <div className="scene-paper">
      <div className="shell py-24">
        <h2 className="font-semibold text-soft">Recognition</h2>
        <h3 ref={ref} className="mt-6 max-w-[24ch] text-4xl font-extrabold leading-tight tracking-tight text-fg sm:text-6xl sm:leading-tight">
          <span className={`marker ${inView ? 'marker-on' : ''}`}>
            3rd place at the National Patent &amp; Copyright Conclave, 2025
          </span>
        </h3>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-soft">
          For an AI-based prototype, in a national competition across institutions.
        </p>
        <h3 className="mt-14 text-2xl font-bold text-fg sm:text-3xl">Special Recognition, CodeCraft 2026</h3>
        <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-soft">
          For innovative problem-solving and clean code architecture.
        </p>
        <Link to="/achievements" className="text-link mt-10 inline-block">
          See all awards and certifications
        </Link>
      </div>
    </div>
  );
};

export default Hackathons;
