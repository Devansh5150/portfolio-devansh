interface PipelineProps {
  flow: string;
  mlSteps: string[];
}

/** Draws an "A (detail) → B → C" flow as connected blocks. The AI/ML blocks are red. */
const Pipeline = ({ flow, mlSteps }: PipelineProps) => {
  const steps = flow.split('→').map((step) => {
    const [name, detail] = step.trim().replace(/\)$/, '').split(/\s*\(/);
    return { name, detail, isMl: mlSteps.includes(name) };
  });

  return (
    <ol className="flex flex-col gap-6 lg:flex-row" aria-label="How the system fits together">
      {steps.map(({ name, detail, isMl }) => (
        <li
          key={name}
          className={`relative flex-1 border-[3px] border-[#0a0a0a] p-4 text-[#0a0a0a] before:absolute before:-top-[27px] before:left-6 before:h-6 before:w-1 before:bg-[#0a0a0a] first:before:hidden lg:before:-left-[27px] lg:before:top-1/2 lg:before:h-1 lg:before:w-6 ${isMl ? 'bg-[#ff5a3c]' : 'bg-white'}`}
        >
          <span className="block font-bold leading-snug">{name}</span>
          {detail && <span className="mt-1 block text-sm leading-snug">{detail}</span>}
          {isMl && <span className="sr-only">AI/ML step</span>}
        </li>
      ))}
    </ol>
  );
};

export default Pipeline;
