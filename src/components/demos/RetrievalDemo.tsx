import { useMemo, useState } from 'react';

/** Short paraphrases from the Bhagavad Gita, with the themes each one speaks to. */
const PASSAGES = [
  { ref: '2.47', text: 'Your claim is on the work, never on its results.', themes: 'work job result results exam marks fail failure failing success outcome effort reward worry career' },
  { ref: '2.14', text: 'Heat and cold, pleasure and pain come and go. Bear them.', themes: 'pain hurt sad sadness change breakup suffering temporary hard times pleasure endure' },
  { ref: '2.20', text: 'The self is never born and never dies.', themes: 'death die dying loss grief lost soul eternal life afraid fear' },
  { ref: '2.63', text: 'From anger comes confusion, and from confusion, forgetting.', themes: 'anger angry rage temper fight control emotion confusion hate' },
  { ref: '3.35', text: 'Better your own path done badly than another’s done well.', themes: 'compare comparison others path purpose career jealous envy different myself parents choose' },
  { ref: '6.5', text: 'Lift yourself by yourself. You are your own friend and your own enemy.', themes: 'alone lonely myself friend enemy motivation lazy self doubt confidence help stuck' },
  { ref: '6.35', text: 'The mind is restless, but practice and letting go will hold it.', themes: 'focus distracted distraction mind restless anxious anxiety overthinking thinking calm practice habit stress sleep' },
];

const EXAMPLES = ['I keep overthinking', 'What if I fail?', 'Everyone is ahead of me'];
const SYNONYMS: Record<string, string> = { ahead: 'compare', everyone: 'others', better: 'compare', failed: 'fail', scared: 'fear', overthink: 'overthinking', comparing: 'compare' };

const words = (text: string) =>
  (text.toLowerCase().match(/[a-z]+/g) ?? []).flatMap((w) => (SYNONYMS[w] ? [w, SYNONYMS[w]] : [w]));

const documents = PASSAGES.map((p) => new Set(words(`${p.themes} ${p.text}`)));
const rarity = (word: string) => {
  const count = documents.filter((d) => d.has(word)).length;
  return count ? Math.log((PASSAGES.length + 1) / count) : 0;
};
const STOP = new Set('a an and are as at be but by do from i if in is it its me my never not of on one or than that the them to what will with you your'.split(' '));

const search = (query: string) => {
  const terms = [...new Set(words(query))].filter((w) => !STOP.has(w));
  const scores = documents.map((d) => terms.reduce((sum, w) => sum + (d.has(w) ? rarity(w) : 0), 0));
  const max = Math.max(...scores);
  return scores.map((s) => (max ? s / max : 0));
};

/** Tatvam: ask something and watch it retrieve a passage. A keyword-sized stand-in for the real RAG pipeline. */
const RetrievalDemo = () => {
  const [query, setQuery] = useState(EXAMPLES[0]);
  const scores = useMemo(() => search(query), [query]);
  const best = scores.indexOf(Math.max(...scores));
  const found = scores[best] > 0;
  const y = (i: number) => 24 + i * ((300 - 48) / (PASSAGES.length - 1));

  return (
    <div className="flex h-full flex-col">
      <label className="block border-b-4 border-fg px-4 pt-3 text-sm text-soft sm:px-6">
        Ask what's on your mind
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="serif block w-full bg-transparent pb-3 pt-1 text-3xl text-fg caret-ml outline-none sm:text-5xl"
        />
      </label>
      <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-6">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setQuery(example)}
            className="border-[3px] border-fg px-3 py-1.5 text-sm font-bold text-fg hover:bg-[#ffdf1f]"
          >
            {example}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 600 300" className="min-h-0 w-full flex-1 px-2" aria-hidden="true">
        {PASSAGES.map((p, i) => (
          <g key={p.ref} style={{ opacity: 0.22 + scores[i] * 0.78, transition: 'opacity .3s' }}>
            <path
              d={`M70 150 C 260 150, 280 ${y(i)}, 440 ${y(i)}`}
              fill="none"
              stroke={found && i === best ? 'var(--s-ml)' : 'var(--s-fg)'}
              style={{ strokeWidth: 1 + scores[i] * 7, transition: 'stroke-width .3s' }}
            />
            <rect x="440" y={y(i) - 9} width="18" height="18" fill={found && i === best ? 'var(--s-ml)' : 'var(--s-fg)'} />
            <text x="472" y={y(i) + 6} fontSize="17" fontWeight="700" fill="var(--s-fg)">Gita {p.ref}</text>
          </g>
        ))}
        <circle cx="70" cy="150" r="16" fill="var(--s-fg)" />
      </svg>
      <p className="min-h-[5.5rem] border-t-4 border-fg bg-[#ffdf1f] px-4 py-4 text-lg font-bold leading-snug text-fg sm:px-6 sm:text-xl" aria-live="polite">
        {found ? PASSAGES[best].text : 'Nothing close in these seven passages. Try a feeling, like anger or fear.'}
      </p>
    </div>
  );
};

export default RetrievalDemo;
