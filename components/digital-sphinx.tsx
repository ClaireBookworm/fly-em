/* Interactive breakdown of Brunton et al.'s Digital Sphinx closed-loop architecture with optional on-demand paper video. */
/* oxlint-disable jsx-a11y/prefer-tag-over-role */
'use client';
import { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Explain } from '@/components/games/shared';

const paper = 'https://elifesciences.org/reviewed-preprints/111516';
const movie =
  'https://prod--epp.elifesciences.org/api/files/111516/v1/content/supplements/713233_file02.mp4';

const parts = [
  {
    id: 'body',
    title: 'A fly walks smoothly',
    text: 'In Brunton et al.’s 2026 Digital Sphinx study, a simulated fruit fly coordinates all six legs across a physics arena. Watching the gait alone, it looks remarkably lifelike.',
  },
  {
    id: 'sensors',
    title: 'Rhythmic neural activity appears',
    text: 'Plot the network’s activations and rhythmic waves show up immediately. Those rhythms come partly from closed-loop mechanics: every physical step feeds rhythmic joint signals right back into the network.',
  },
  {
    id: 'worm',
    title: 'Open the hood: it is a worm connectome',
    text: 'The 302-neuron network inside is not a fly brain at all — it is the connectome of the nematode worm C. elegans, held completely fixed with random projections bringing in fly body feedback.',
  },
  {
    id: 'decoder',
    title: 'The trained decoder did the heavy lifting',
    text: 'A reinforcement-learning motor decoder was trained to translate worm motor-unit activity into 42 fly leg torque commands. Because that interface was free to learn, it bridged two completely different species.',
  },
  {
    id: 'next',
    title: 'What this teaches us about emulation',
    text: 'Lifelike movement never proves that the circuit inside matches biological control. To test whether specific wiring matters, you have to compare it against scrambled wiring and sensor-only baselines under the same readout budget.',
  },
];

const blockNotes: Record<string, string> = {
  body: 'MuJoCo simulates the 3D fly skeleton and ground contact. Leg joints receive 42 torque commands rather than individual muscle contractions.',
  sensors:
    'Joint angles and body orientation are read from the simulated body and fed back every step.',
  projection:
    'A fixed random linear matrix sends fly sensory feedback into worm sensory neurons — not a reconstructed sensory pathway.',
  worm: '302 continuous units wired from the C. elegans connectome. Weights stay frozen throughout training.',
  decoder:
    'Trained with reinforcement learning to turn worm motor-unit activity into coordinated fly leg torques. This is where task learning happens.',
};

export default function DigitalSphinx() {
  const [step, setStep] = useState(0);
  const [activeBlock, setActiveBlock] = useState<string>('decoder');
  const [showVideo, setShowVideo] = useState(false);
  const [failed, setFailed] = useState(false);

  const highlight =
    step === 0
      ? 'body'
      : step === 1
        ? 'sensors'
        : step === 2
          ? 'worm'
          : step === 3
            ? 'decoder'
            : activeBlock;

  return (
    <section className="sphinx-opening" id="sphinx">
      <h2>This fly walks. What actually makes it walk?</h2>
      <div className="sphinx-grid">
        <div className="sphinx-film">
          {showVideo && !failed ? (
            <video
              src={movie}
              controls
              autoPlay
              muted
              playsInline
              onError={() => setFailed(true)}
              aria-label="Original Digital Sphinx paper video showing simulated fly walking and worm-model activity"
            />
          ) : (
            <div className="sphinx-diagram-card">
              <div className="sphinx-diagram-head">
                <span>Digital Sphinx · closed-loop architecture</span>
                <span>Click any block to inspect</span>
              </div>
              <svg
                className="sphinx-diagram-svg"
                viewBox="0 0 560 310"
                role="img"
                aria-label="Closed-loop diagram of the Digital Sphinx: fly body sensors feed a random projection into a fixed 302-neuron worm connectome, whose output passes through a trained RL motor decoder back to 42 fly leg actuators."
              >
                <defs>
                  <marker
                    id="sphinx-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--line-strong)" />
                  </marker>
                </defs>

                {/* Loop arrows */}
                <path
                  d="M 192 78 H 228"
                  stroke="var(--line-strong)"
                  strokeWidth="1.8"
                  fill="none"
                  markerEnd="url(#sphinx-arrow)"
                />
                <path
                  d="M 332 78 H 368"
                  stroke="var(--line-strong)"
                  strokeWidth="1.8"
                  fill="none"
                  markerEnd="url(#sphinx-arrow)"
                />
                <path
                  d="M 454 116 V 188 H 370"
                  stroke="var(--ink-warm)"
                  strokeWidth="2"
                  fill="none"
                  markerEnd="url(#sphinx-arrow)"
                />
                <path
                  d="M 206 218 H 112 V 118"
                  stroke="var(--line-strong)"
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                  fill="none"
                  markerEnd="url(#sphinx-arrow)"
                />

                {[
                  {
                    id: 'sensors',
                    x: 28,
                    y: 42,
                    w: 162,
                    h: 72,
                    title: 'Fly body sensors',
                    sub: 'Joint angles & feedback',
                    badge: 'SIMULATED',
                  },
                  {
                    id: 'projection',
                    x: 230,
                    y: 42,
                    w: 100,
                    h: 72,
                    title: 'Random map',
                    sub: 'Fixed matrix',
                    badge: 'FIXED',
                  },
                  {
                    id: 'worm',
                    x: 370,
                    y: 42,
                    w: 168,
                    h: 72,
                    title: 'Worm connectome',
                    sub: '302 C. elegans units',
                    badge: 'FROZEN',
                  },
                  {
                    id: 'decoder',
                    x: 208,
                    y: 182,
                    w: 160,
                    h: 72,
                    title: 'RL motor decoder',
                    sub: 'Learns 42 leg torques',
                    badge: 'TRAINED',
                  },
                  {
                    id: 'body',
                    x: 28,
                    y: 182,
                    w: 146,
                    h: 72,
                    title: 'Fly body (MuJoCo)',
                    sub: 'Walking mechanics',
                    badge: 'PHYSICS',
                  },
                ].map((box) => {
                  const isActive = highlight === box.id;
                  const isTrained = box.id === 'decoder';
                  return (
                    <g
                      key={box.id}
                      role="button"
                      tabIndex={0}
                      className="sphinx-node"
                      onClick={() => {
                        setActiveBlock(box.id);
                        if (box.id === 'body') setStep(0);
                        else if (box.id === 'sensors') setStep(1);
                        else if (box.id === 'worm' || box.id === 'projection')
                          setStep(2);
                        else if (box.id === 'decoder') setStep(3);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveBlock(box.id);
                        }
                      }}
                    >
                      <rect
                        x={box.x}
                        y={box.y}
                        width={box.w}
                        height={box.h}
                        rx="7"
                        fill={
                          isActive
                            ? isTrained
                              ? 'var(--ink-warm)'
                              : 'var(--primary)'
                            : 'var(--card)'
                        }
                        stroke={
                          isActive
                            ? isTrained
                              ? 'var(--ink-warm)'
                              : 'var(--primary)'
                            : isTrained
                              ? 'var(--ink-warm)'
                              : 'var(--border)'
                        }
                        strokeWidth={isActive || isTrained ? 2 : 1.2}
                      />
                      <text
                        x={box.x + 11}
                        y={box.y + 18}
                        fontSize="9.5"
                        fontFamily="ui-monospace, monospace"
                        fill={
                          isActive
                            ? 'var(--primary-foreground)'
                            : isTrained
                              ? 'var(--ink-warm)'
                              : 'var(--muted-foreground)'
                        }
                      >
                        {box.badge}
                      </text>
                      <text
                        x={box.x + 11}
                        y={box.y + 39}
                        fontSize="13"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                        fill={
                          isActive
                            ? 'var(--primary-foreground)'
                            : 'var(--foreground)'
                        }
                      >
                        {box.title}
                      </text>
                      <text
                        x={box.x + 11}
                        y={box.y + 57}
                        fontSize="11.5"
                        fontFamily="Inter, sans-serif"
                        fill={
                          isActive
                            ? 'var(--primary-foreground)'
                            : 'var(--muted-foreground)'
                        }
                        opacity={isActive ? 0.9 : 1}
                      >
                        {box.sub}
                      </text>
                    </g>
                  );
                })}

                <text
                  x="280"
                  y="290"
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="Inter, sans-serif"
                  fill="var(--muted-foreground)"
                >
                  Closed loop: walking mechanics feed rhythmic sensory signals
                  back into the worm network
                </text>
              </svg>
              <div className="sphinx-diagram-note">
                {blockNotes[highlight] ?? blockNotes.decoder}
              </div>
            </div>
          )}

          <div className="embodied-controls">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFailed(false);
                setShowVideo((v) => !v);
              }}
            >
              <Play size={14} />
              {showVideo ? 'Show architecture diagram' : 'Stream eLife video'}
            </Button>
            <a href={paper} target="_blank" rel="noreferrer">
              Brunton et al., Digital Sphinx (eLife) <ArrowUpRight size={13} style={{ display: 'inline' }} />
            </a>
            {failed && (
              <span className="embodied-caption" style={{ margin: 0 }}>
                Stream blocked or offline —{' '}
                <a href={`${paper}#video1`} target="_blank" rel="noreferrer">
                  watch on eLife ↗
                </a>
              </span>
            )}
          </div>
        </div>

        <div className="sphinx-inspector">
          <ol className="sphinx-steps" aria-label="Open the simulation">
            {parts.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  aria-pressed={step === i}
                  onClick={() => setStep(i)}
                >
                  <span className="sphinx-step-num">0{i + 1}</span>
                  <span>{p.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="sphinx-card">
            <h3>{parts[step].title}</h3>
            <p>{parts[step].text}</p>
            <div className="sphinx-step-nav">
              <Button
                variant="outline"
                size="sm"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                ← Previous
              </Button>
              <span className="embodied-caption">
                Step {step + 1} of {parts.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={step === parts.length - 1}
                onClick={() =>
                  setStep((s) => Math.min(parts.length - 1, s + 1))
                }
              >
                Next →
              </Button>
            </div>
          </div>
          {step === 4 && (
            <a className="sphinx-next" href="/games/wiring">
              Test this yourself in the Wiring Test →
            </a>
          )}
        </div>
      </div>
      <details>
        <summary>Further context &amp; source code</summary>
        <p>
          A convincing gait can coexist with an implausible brain-to-body
          interface. The authors’{' '}
          <a
            href="https://github.com/Brunton-Lab/DigitalSphinx2026"
            target="_blank"
            rel="noreferrer"
          >
            code and checkpoints
          </a>{' '}
          are public. Next, inspect a tighter visual model and the{' '}
          <Explain
            title="Biological interfaces"
            text="A full sensorimotor model has to specify which sensors supply which cells, how motor neurons recruit specific muscles, and how those muscles move joints."
            source={paper}
          >
            interfaces between neurons, muscles, and joints
          </Explain>{' '}
          below.
        </p>
      </details>
    </section>
  );
}
