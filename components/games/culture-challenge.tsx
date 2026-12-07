'use client';
/* This figure plots measured trial summaries, not generated spike trains. */
/* oxlint-disable jsx-a11y/prefer-tag-over-role */
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Explain } from './shared';
import ResearchMedia from './research-media';
type Trial = {
  id: string;
  pre: { fraction: number };
  stim: { fraction: number };
  post?: { fraction: number };
};
type CultureData = { layouts: { id: string; trials: Trial[] }[] };
const descriptions = [
  'One bridge between neighboring islands',
  'Three bridges between neighboring islands',
  'One continuous culture',
];
export default function CultureChallenge() {
  const [data, setData] = useState<CultureData | null>(null),
    [error, setError] = useState(''),
    [layout, setLayout] = useState(0),
    [guess, setGuess] = useState<number | null>(null),
    [trial, setTrial] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    fetch('/data/games/cultures.json', { signal: c.signal })
      .then((r) => {
        if (!r.ok) throw Error('Experimental measurements could not load.');
        return r.json();
      })
      .then((v) => setData(v as CultureData))
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => c.abort();
  }, []);
  const trials = data?.layouts[layout].trials ?? [],
    selected = trials[trial];
  const median = (a: number[]) => {
    const b = [...a].sort((a, b) => a - b);
    return b.length % 2
      ? b[Math.floor(b.length / 2)]
      : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
  };
  const before = median(trials.map((t) => t.pre.fraction)),
    after = median(trials.map((t) => t.stim.fraction));
  return (
    <section className="game-details">
      <h2>What changes when real neurons grow in separate groups?</h2>
      <p>
        In the sandbox, you choose every connection. In{' '}
        <a href="https://doi.org/10.1126/sciadv.ade1755">
          Yamamoto and colleagues’ experiment
        </a>
        , cortical neurons grew on a printed pattern on glass. Four “islands”
        held groups of cells; narrow{' '}
        <Explain
          title="A bridge is a path for neuronal branches"
          text="The researchers printed a growth-supporting coating in squares joined by narrow tracks. Neurites—the cells’ growing branches—could extend along those tracks between islands. One bridge means one growth track between neighboring islands, not one neuron, one axon or one synapse. The full cell-to-cell wiring is not specified by the pattern."
          source="https://doi.org/10.1126/sciadv.ade1755"
        >
          bridges
        </Explain>{' '}
        let branches grow between them. Other cultures had three bridges per
        neighboring pair, or one continuous area with no gaps.
      </p>
      <p>
        The researchers stimulated selected cells with light at irregular times
        and recorded{' '}
        <Explain
          title="Reading activity through calcium fluorescence"
          text="A fluorescent calcium indicator brightens as calcium changes inside a neuron. The authors used these recordings to infer activity and detect collective events. Calcium fluorescence is slower than a voltage spike; this plot uses the authors’ processed event summaries, not electrical recordings."
          source="https://doi.org/10.1126/sciadv.ade1755"
        >
          calcium fluorescence
        </Explain>
        . During a collective burst, how much of the culture joined in? For
        example, 40 of 100 recorded cells participating would mean 40%.
      </p>
      <p className="game-small">
        These are recorded experiments, separate from your circuit above. The
        buttons select groups of cultures grown with different layouts; they
        don’t rewire the same dish or run another simulation.
      </p>
      <div className="game-toolbar">
        {['One bridge', 'Three bridges', 'Merged'].map((name, i) => (
          <Button
            variant="outline"
            key={name}
            aria-pressed={layout === i}
            onClick={() => {
              setLayout(i);
              setGuess(null);
              setTrial(0);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="game-two">
        <div>
          <svg
            viewBox="0 0 440 275"
            className="game-scene culture-layout"
            role="img"
            aria-label={`${descriptions[layout]}. Each island holds many neurons; bridges are printed tracks for their branches. Cell drawings are illustrative, not recorded positions.`}
          >
            {layout === 2 ? (
              <>
                <rect
                  x="80"
                  y="50"
                  width="280"
                  height="170"
                  rx="4"
                  fill="var(--secondary)"
                  stroke="var(--foreground)"
                />
                <text x="220" y="24" textAnchor="middle">
                  One continuous growth area
                </text>
                {Array.from({ length: 24 }, (_, i) => (
                  <CellSketch
                    key={i}
                    x={104 + (i % 6) * 45}
                    y={72 + Math.floor(i / 6) * 41}
                  />
                ))}
                <text x="220" y="252" textAnchor="middle">
                  No separating gaps or bridges
                </text>
              </>
            ) : (
              <>
                {Array.from({ length: layout === 0 ? 1 : 3 }, (_, i) => (
                  <path
                    key={i}
                    d={`M180 ${80 + (i - (layout === 0 ? 0 : 1)) * 8}H260 M180 ${190 + (i - (layout === 0 ? 0 : 1)) * 8}H260 M${130 + (i - (layout === 0 ? 0 : 1)) * 8} 110V160 M${310 + (i - (layout === 0 ? 0 : 1)) * 8} 110V160`}
                    stroke="var(--primary)"
                    strokeWidth="3"
                  />
                ))}
                {[0, 1, 2, 3].map((i) => (
                  <g
                    key={i}
                    transform={`translate(${80 + (i % 2) * 180}, ${50 + Math.floor(i / 2) * 110})`}
                  >
                    <rect
                      width="100"
                      height="60"
                      rx="4"
                      fill="var(--secondary)"
                      stroke="var(--foreground)"
                    />
                    {Array.from({ length: 6 }, (_, j) => (
                      <CellSketch
                        key={j}
                        x={18 + (j % 3) * 32}
                        y={16 + Math.floor(j / 3) * 28}
                      />
                    ))}
                  </g>
                ))}
                <text x="16" y="24">
                  Island = a group of neurons
                </text>
                <path
                  d="M130 30V46 M220 205V230"
                  stroke="var(--muted-foreground)"
                />
                <text x="220" y="252" textAnchor="middle">
                  {layout === 0 ? '1 growth track' : '3 growth tracks'} between
                  neighbors
                </text>
              </>
            )}
          </svg>
          <p className="game-small">
            Layout schematic; cell counts and positions are illustrative.{' '}
            <Explain
              title="Calcium-derived burst participation"
              text="The authors detected population events from calcium-imaging data, then measured the fraction of recorded cells participating. Each point here is one culture’s median event participation in that condition. This is not a voltage trace or a count of individual action potentials."
              source="https://doi.org/10.1126/sciadv.ade1755"
            >
              Burst participation
            </Explain>{' '}
            measures how much of the recorded population joins an event.
          </p>
          <p>
            With this layout, will bursts involve{' '}
            <strong>fewer cells, more cells, or about the same fraction</strong>{' '}
            during stimulation?
          </p>
          <div className="game-toolbar">
            {['Fewer cells', 'About the same', 'More cells'].map((g, i) => (
              <Button
                key={g}
                variant="outline"
                disabled={!data}
                aria-pressed={guess === i}
                onClick={() => setGuess(i)}
              >
                {g}
              </Button>
            ))}
          </div>
        </div>
        <div>
          {error && <p role="alert">{error}</p>}
          {guess === null ? (
            <p>
              Make a prediction to reveal the measured results. Every line will
              connect the same culture before and during stimulation.
            </p>
          ) : (
            <>
              <svg
                viewBox="0 0 420 255"
                className="game-trace"
                role="img"
                aria-label={`Measured participation before ${Math.round(before * 100)} percent, during ${Math.round(after * 100)} percent; medians across ${trials.length} cultures`}
              >
                {[0, 0.5, 1].map((v) => (
                  <g key={v}>
                    <path
                      d={`M50 ${205 - v * 175}H390`}
                      stroke="var(--border)"
                    />
                    <text x="40" y={210 - v * 175} textAnchor="end">
                      {v * 100}%
                    </text>
                  </g>
                ))}
                {trials.map((r, i) => (
                  <g
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect culture ${r.id}`}
                    onClick={() => setTrial(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setTrial(i);
                      }
                    }}
                  >
                    <path
                      d={`M100 ${205 - r.pre.fraction * 175}L335 ${205 - r.stim.fraction * 175}`}
                      stroke={
                        trial === i
                          ? 'var(--primary)'
                          : 'var(--muted-foreground)'
                      }
                      strokeWidth={trial === i ? 3 : 1}
                      opacity={trial === i ? 1 : 0.4}
                    />
                    <circle
                      cx="100"
                      cy={205 - r.pre.fraction * 175}
                      r="5"
                      fill="var(--primary)"
                    />
                    <circle
                      cx="335"
                      cy={205 - r.stim.fraction * 175}
                      r="5"
                      fill="var(--ink-warm)"
                    />
                  </g>
                ))}
                <text x="100" y="235" textAnchor="middle">
                  Before
                </text>
                <text x="335" y="235" textAnchor="middle">
                  During light
                </text>
              </svg>
              <p className="game-small" role="status">
                {after < before - 0.05
                  ? 'Typical bursts involved fewer cells.'
                  : after > before + 0.05
                    ? 'Typical bursts involved more cells.'
                    : 'The median changed little in this group.'}{' '}
                Across {trials.length} cultures:{' '}
                <strong>
                  {Math.round(before * 100)}% → {Math.round(after * 100)}%
                </strong>
                . These are descriptive medians, not a significance test.
              </p>
              {selected && (
                <p className="game-small">
                  Selected culture {selected.id}:{' '}
                  {Math.round(selected.pre.fraction * 100)}% →{' '}
                  {Math.round(selected.stim.fraction * 100)}%. Click a line to
                  inspect another.
                </p>
              )}
              <p className="game-small">
                Each endpoint is that culture’s median participation across
                detected bursts. A lower value means smaller group events; it
                does not by itself mean that every cell fired less often.
              </p>
            </>
          )}
        </div>
      </div>
      <p className="game-small">
        Yamamoto et al. (2023),{' '}
        <a href="https://doi.org/10.1126/sciadv.ade1755">paper</a> ·{' '}
        <a href="/data/games/cultures.json" download>
          Download plotted measurements
        </a>{' '}
        ·{' '}
        <a href="https://doi.gin.g-node.org/10.12751/g-node.t77b3p/">
          Original data, CC BY-NC 4.0
        </a>
        . From the authors’ processed “Median Fraction” per trial. The sandbox
        above is not fitted to these cultures.
      </p>
      <details className="game-details">
        <summary>
          What did the experiment control—and what does the sandbox leave out?
        </summary>
        <p>
          The printed coating constrained where neurons and their branches could
          grow. It changed how groups could communicate without prescribing
          every synapse. Light stimulation was the intervention; calcium imaging
          provided the activity readout. The plot pairs each culture’s
          measurements before and during stimulation, then lets you compare the
          different growth layouts.
        </p>
        <p>
          The sandbox above lets you specify each connection and uses chosen
          electrical parameters. It does not grow cells, infer their wiring, or
          generate calcium fluorescence. Matching a culture’s burst size alone
          would not establish that those model parameters or connections match
          its biology.
        </p>
      </details>
      <ResearchMedia game="garden" />
    </section>
  );
}

function CellSketch({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      stroke="var(--primary)"
      fill="var(--primary)"
    >
      <path
        d="M0 0L-10 -7M-7 -5L-7 -11M0 0L8 -7M0 0L10 8M6 5L13 4"
        fill="none"
        strokeWidth="1"
      />
      <circle r="3" />
    </g>
  );
}
