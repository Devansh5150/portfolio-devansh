const Leadership = () => {
  const leadershipRoles = [
    {
      title: 'President, Globe Club, IILM University',
      period: '2025 – Present',
      achievements: [
        'Led interdisciplinary initiatives across 5+ university societies',
        'Coordinated events with 100+ student participation',
        'Grew club membership by 40%'
      ]
    },
    {
      title: 'Core Team, Hackverse Hackathon, IILM',
      period: '2024',
      achievements: [
        'Managed logistics for 200+ participants',
        'Coordinated judging panels with industry sponsors',
        'Provided real-time mentorship during competition'
      ]
    },
    {
      title: 'Social Media Head, Aisyntech',
      period: '2025',
      achievements: [
        'Built cross-platform digital presence (Instagram, LinkedIn, Twitter)',
        'Designed AI/ML-focused content campaigns',
        'Established brand guidelines and content calendar'
      ]
    }
  ];

  return (
    <div className="scene-red">
      <div className="shell py-28">
      <p className="serif text-3xl text-white sm:text-5xl">and off the keyboard</p>
      <h2 className="display mt-2 text-[length:min(15vw,11rem)] text-white">President</h2>
      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        {leadershipRoles.map((role) => (
          <article key={role.title} className="card">
            <h3 className="text-xl font-bold text-fg">{role.title}</h3>
            <p className="mt-1 text-soft">{role.period}</p>
            <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed text-soft marker:text-web">
              {role.achievements.map((achievement) => (
                <li key={achievement}>{achievement}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      </div>
    </div>
  );
};

export default Leadership;
