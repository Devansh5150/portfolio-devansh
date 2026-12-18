const Services = () => {
  const services = [
    {
      title: 'AI & ML Engineering',
      tagline: 'For teams that need intelligent features, not just experiments.',
      description: 'Build production-ready AI features including recommendation engines, computer vision systems, LLM-powered tools, and NLP pipelines.',
      deliverables: [
        'Custom recommendation engine (collaborative, content-based, or hybrid)',
        'Computer vision pipeline (emotion detection, image classification)',
        'LLM integration with RAG, prompt engineering, and guardrails',
        'Model optimization for production (quantization, inference speed)',
        'End-to-end deployment on AWS or GCP'
      ]
    },
    {
      title: 'Full-Stack Product Development',
      tagline: 'For founders who need an AI-native product built end-to-end.',
      description: 'Architecture, frontend, backend, database, APIs, deployment, from blank repo to live product.',
      deliverables: [
        'React/Next.js frontend with responsive, modern UI',
        'Node.js backend with REST APIs and database design',
        'React Native mobile apps',
        'Authentication, payments (Stripe/Razorpay), real-time features',
        'CI/CD pipeline setup and cloud deployment'
      ]
    },
    {
      title: 'Technical Strategy & Consulting',
      tagline: 'For non-technical founders or teams evaluating AI feasibility.',
      description: 'Assess your idea\'s technical viability, design the system architecture, and define the roadmap before a single line of code.',
      deliverables: [
        'Technical feasibility assessment',
        'System architecture design document',
        'Technology stack recommendations',
        'MVP scoping and timeline estimation',
        'Ongoing technical advisory'
      ]
    }
  ];

  return (
    <div className="scene-lime">
      <div className="shell py-24">
        <h2 className="section-title">How I can help</h2>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-soft">
          I work with startup founders, research teams, and institutions that need production-grade AI
          or full-stack products.
        </p>
        <div className="mt-12 border-b-4 border-fg">
          {services.map((service) => (
            <details key={service.title} className="group border-t-4 border-fg">
              <summary className="fold display py-6 text-3xl text-fg sm:text-6xl">{service.title}</summary>
              <div className="grid gap-x-14 gap-y-4 pb-10 lg:grid-cols-2">
                <div>
                  <p className="text-xl font-bold text-fg">{service.tagline}</p>
                  <p className="mt-3 max-w-[60ch] leading-relaxed text-soft">{service.description}</p>
                </div>
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-web">
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable}>{deliverable}</li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
        <a href="#contact" className="btn btn-primary mt-14">
          Start a project
        </a>
      </div>
    </div>
  );
};

export default Services;
