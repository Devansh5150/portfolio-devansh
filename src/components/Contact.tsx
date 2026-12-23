import { GITHUB_URL } from '../data/links';
import { confetti } from '../lib/confetti';

interface ContactProps {
  chaos: boolean;
  onChaos: (chaos: boolean) => void;
}

const EMAIL = 'work.devansh.datta@gmail.com';

const profiles = [
  { title: 'Main website', value: 'devanshdatta.in', link: 'https://www.devanshdatta.in' },
  { title: 'Phone', value: '9871993246', link: 'tel:9871993246' },
  { title: 'LinkedIn', value: 'devansh-datta06', link: 'https://www.linkedin.com/in/devansh-datta06' },
  { title: 'GitHub', value: 'Devansh5150', link: GITHUB_URL },
  { title: 'Instagram', value: '@devansh.datta', link: 'https://www.instagram.com/devansh.datta/' },
  { title: 'YouTube', value: '@devanshdatta', link: 'https://www.youtube.com/@devanshdatta' },
];

const Contact = ({ chaos, onChaos }: ContactProps) => (
  <div className="scene-yellow">
    <div className="shell py-24">
      <h2 className="max-w-[26ch] text-4xl font-medium leading-tight tracking-tight text-fg sm:text-6xl sm:leading-tight">
        Because when you build this much, people stop asking if you can.{' '}
        <strong className="glow mt-6 block font-extrabold">They ask what you are building next.</strong>
      </h2>
      <p className="serif mt-8 text-3xl text-fg">currently building NED, a personal AI operating system</p>
      <p className="mt-7 max-w-[60ch] text-lg leading-relaxed text-soft">
        Have an AI product idea, a hackathon that needs a tech lead, or a research collaboration in
        mind? Email me and I'll usually reply within 24 hours. If it's urgent, call or message me on
        LinkedIn.
      </p>
      <a href={`mailto:${EMAIL}`} className="btn btn-primary mt-9 max-w-full break-all">
        {EMAIL}
      </a>
      <button
        type="button"
        aria-pressed={chaos}
        onClick={(event) => {
          if (!chaos) confetti(event.clientX || window.innerWidth / 2, event.clientY || window.innerHeight / 2, 140);
          onChaos(!chaos);
        }}
        className="btn btn-secondary ml-0 mt-4 sm:ml-4"
      >
        {chaos ? 'Okay, put it back' : 'Do not press this'}
      </button>
      <dl className="mt-14 flex flex-wrap gap-x-12 gap-y-6">
        {profiles.map((profile) => (
          <div key={profile.title}>
            <dt className="text-soft">{profile.title}</dt>
            <dd className="mt-1">
              <a
                href={profile.link}
                className="text-link"
                {...(profile.link.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
              >
                {profile.value}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  </div>
);

export default Contact;
