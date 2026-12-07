/* Act III interactive: live 3-circuit MaleCNS fly connectome switcher with visual stimulus & real recordings. */
/* oxlint-disable react/react-compiler, jsx-a11y/prefer-tag-over-role */
'use client';
import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { AtlasView } from '@/components/atlas-view';
import { TracePlot } from '@/components/science-plots';
import { useTheme, themeColor } from '@/lib/theme';
import type { Recordings } from '@/lib/recordings';
import {
  defaults,
  prepareEdges,
  type Atlas,
  type CircuitKey,
  type ModelKey,
  type Result,
  type Settings,
  type Wiring,
} from '@/lib/simulation';

const circuitInfo: Record<
  CircuitKey,
  {
    name: string;
    cells: string;
    color: string;
    silenceType: string;
    silenceLabel: string;
    stimulusTitle: string;
    stimulusDesc: string;
    takeaway: string;
  }
> = {
  escape: {
    name: 'Looming escape',
    cells: '82 cells · LC4, LPLC2 → Giant Fiber',
    color: '#edae7c',
    silenceType: 'LC4',
    silenceLabel: 'Silence LC4',
    stimulusTitle: 'Approaching dark object (100–450 ms)',
    stimulusDesc:
      'Expanding shadow ramps LC4 and LPLC2 inputs onto the Giant Fiber descending neuron.',
    takeaway:
      'In default LIF the Giant Fiber fires repeatedly; in classic Hodgkin–Huxley the same drive stays subthreshold unless boosted.',
  },
  heading: {
    name: 'Internal compass',
    cells: '130 cells · E-PG, P-EN1/2, Δ7',
    color: '#bee780',
    silenceType: 'Delta7',
    silenceLabel: 'Silence Δ7',
    stimulusTitle: 'Heading cue shifts at 260 ms, vanishes at 380 ms',
    stimulusDesc:
      'A localized landmark cue drives E-PG ring columns, jumps, then turns dark.',
    takeaway:
      'Compare recorded fly wiring against degree-preserving rewiring — or silence inhibitory Δ7 cells to watch activity spread.',
  },
  motion: {
    name: 'Visual motion',
    cells: '84 cells · Medulla → T4a / T5a',
    color: '#80d1ce',
    silenceType: 'Mi1',
    silenceLabel: 'Silence Mi1',
    stimulusTitle: 'Sweeping contrast bar across optic patch',
    stimulusDesc:
      'A traveling pulse moves across medulla input columns toward direction-selective T4a/T5a cells.',
    takeaway:
      'Real T4 neurons communicate with smooth graded voltages (compare with Groschner et al. below). Forcing them to spike with LIF throws away that graded signal.',
  },
};

function StimulusBadge({
  circuitKey,
  cursor,
  color,
}: {
  circuitKey: CircuitKey;
  cursor: number;
  color: string;
}) {
  if (circuitKey === 'escape') {
    const frac = Math.max(0, Math.min(1, (cursor - 100) / 350));
    const r = 4 + frac * 20;
    return (
      <svg
        className="stimulus-visual-svg"
        viewBox="0 0 88 58"
        role="img"
        aria-label="Looming disk stimulus"
      >
        <circle
          cx="44"
          cy="29"
          r={r}
          fill={color}
          fillOpacity={0.22 + frac * 0.65}
          stroke={color}
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  if (circuitKey === 'heading') {
    const cueOn = cursor >= 40 && cursor <= 380;
    const angle = cursor < 260 ? -0.9 : 1.1;
    const cx = 44 + Math.cos(angle) * 18;
    const cy = 29 + Math.sin(angle) * 18;
    return (
      <svg
        className="stimulus-visual-svg"
        viewBox="0 0 88 58"
        role="img"
        aria-label="Compass cue angle"
      >
        <circle
          cx="44"
          cy="29"
          r="18"
          fill="none"
          stroke="var(--border)"
          strokeWidth="2"
        />
        {cueOn && <circle cx={cx} cy={cy} r="5.5" fill={color} />}
        <text
          x="44"
          y="33"
          textAnchor="middle"
          fontSize="10"
          fill="var(--muted-foreground)"
          fontFamily="Inter, sans-serif"
        >
          {cueOn ? 'CUE' : 'DARK'}
        </text>
      </svg>
    );
  }
  const xPos = 10 + ((cursor % 600) / 600) * 60;
  return (
    <svg
      className="stimulus-visual-svg"
      viewBox="0 0 88 58"
      role="img"
      aria-label="Moving bar stimulus"
    >
      <rect
        x={xPos}
        y="8"
        width="10"
        height="42"
        rx="2"
        fill={color}
        fillOpacity="0.8"
      />
    </svg>
  );
}

export function FlyCircuitStage({
  atlas,
  recordings,
}: {
  atlas: Atlas | null;
  recordings: Recordings | null;
}) {
  const theme = useTheme();
  const [key, setKey] = useState<CircuitKey>('escape');
  const [model, setModel] = useState<ModelKey>('lif');
  const [wiring, setWiring] = useState<Wiring>('recorded');
  const [silenced, setSilenced] = useState(false);
  const [selected, setSelected] = useState(0);
  const [results, setResults] = useState<Partial<Record<ModelKey, Result>>>({});
  const [busy, setBusy] = useState(true);
  const [cursor, setCursor] = useState(600);
  const [playing, setPlaying] = useState(false);

  const info = circuitInfo[key];
  const color = themeColor(info.color, theme);
  const circuit = atlas?.circuits[key];

  const settings: Settings = useMemo(
    () => ({
      ...defaults,
      wiring,
      silencedType: silenced ? info.silenceType : 'none',
    }),
    [wiring, silenced, info.silenceType],
  );

  const edges = useMemo(
    () => (circuit ? prepareEdges(circuit, settings) : []),
    [circuit, settings],
  );

  useEffect(() => {
    if (!circuit) return;
    const idx = circuit.nodes.findIndex((n) =>
      key === 'escape'
        ? n.type === 'DNp01'
        : key === 'heading'
          ? n.type === 'EPG' && n.label.includes('_L5')
          : n.type === 'T4a',
    );
    setSelected(Math.max(0, idx));
  }, [key, circuit]);

  useEffect(() => {
    if (!circuit) return;
    setBusy(true);
    setPlaying(false);
    const worker = new Worker('/workers/circuit.js', { type: 'module' });
    const timer = setTimeout(
      () => worker.postMessage({ id: 1, circuit, key, settings }),
      120,
    );
    worker.onmessage = (e) => {
      if (!e.data.error) setResults(e.data.results);
      setBusy(false);
      setCursor(600);
    };
    return () => {
      clearTimeout(timer);
      worker.terminate();
    };
  }, [circuit, key, settings]);

  useEffect(() => {
    if (!playing || busy) return;
    const t = setInterval(() => setCursor((c) => Math.min(600, c + 4)), 40);
    return () => clearInterval(t);
  }, [playing, busy]);

  useEffect(() => {
    if (cursor >= 600) setPlaying(false);
  }, [cursor]);

  const result = results[model];
  const node = circuit?.nodes[selected];
  const rec = recordings?.[key];

  return (
    <div className="stage-card">
      <div className="stage-header">
        <span className="stage-tag">
          Experiment 3 · Real MaleCNS fly circuits
        </span>
        <span className="stage-sub">
          Same reconstructed anatomy — swap the equations or scramble the wires
        </span>
      </div>
      <div className="stage-body">
        <div className="fly-circuit-tabs" role="tablist" aria-label="Choose a fly circuit">
          {(['escape', 'heading', 'motion'] as CircuitKey[]).map((k) => {
            const c = circuitInfo[k];
            const accent = themeColor(c.color, theme);
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={key === k}
                className={`fly-circuit-tab ${key === k ? 'is-active' : ''}`}
                style={{ '--tab-accent': accent } as React.CSSProperties}
                onClick={() => {
                  setKey(k);
                  setWiring('recorded');
                  setSilenced(false);
                  setModel(k === 'motion' ? 'graded' : 'lif');
                }}
              >
                <strong>{c.name}</strong>
                <span>{c.cells}</span>
              </button>
            );
          })}
        </div>

        <div className="fly-stage-grid">
          <div className="fly-anatomy-box">
            <div className="stimulus-visual-bar">
              <StimulusBadge circuitKey={key} cursor={cursor} color={color} />
              <div className="stimulus-visual-copy">
                <strong>{info.stimulusTitle}</strong>
                <span>{info.stimulusDesc}</span>
              </div>
            </div>
            {atlas && circuit ? (
              <>
                <AtlasView
                  atlas={atlas}
                  circuit={circuit}
                  color={color}
                  selected={selected}
                  onSelect={setSelected}
                  result={busy ? undefined : result}
                  cursor={cursor}
                  graph={false}
                  edges={edges}
                />
                <div className="observer-caption">
                  <span>
                    Selected: <strong>{node?.label}</strong> ({node?.nt})
                  </span>
                  <span>
                    {result
                      ? model === 'graded'
                        ? 'Graded voltage mode'
                        : `${result.totalSpikes} spikes in 600 ms`
                      : 'Simulating…'}
                  </span>
                </div>
              </>
            ) : (
              <div className="simulation-loading" style={{ height: 360 }}>
                Loading 3D MaleCNS circuit…
              </div>
            )}
          </div>

          <div>
            <div className="fly-controls-bar">
              <div className="model-pill-row" role="tablist" aria-label="Neuron model">
                {(
                  [
                    ['lif', 'LIF'],
                    ['hh', 'Hodgkin–Huxley'],
                    ['graded', 'Graded'],
                  ] as [ModelKey, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={model === m}
                    className={model === m ? 'is-active' : undefined}
                    onClick={() => setModel(m)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button
                  variant={wiring === 'rewired' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() =>
                    setWiring((w) => (w === 'recorded' ? 'rewired' : 'recorded'))
                  }
                >
                  {wiring === 'rewired' ? 'Wiring: Rewired' : 'Rewire edges'}
                </Button>
                <Button
                  variant={silenced ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSilenced((s) => !s)}
                >
                  {silenced ? `${info.silenceType} silenced` : info.silenceLabel}
                </Button>
              </div>
            </div>

            {result ? (
              <div className={busy ? 'calculating' : ''}>
                <TracePlot
                  time={result.time}
                  lines={[
                    {
                      label: `${node?.type ?? 'Neuron'} · simulated (${model.toUpperCase()})`,
                      values: result.voltage[selected] ?? result.voltage[0],
                      color,
                    },
                  ]}
                  height={185}
                  cursor={cursor}
                  revealTo={cursor}
                />
              </div>
            ) : (
              <div className="simulation-loading" style={{ height: 185 }}>
                Integrating circuit equations…
              </div>
            )}

            <div className="transport" style={{ margin: '10px 0 12px' }}>
              <Button
                variant="outline"
                size="sm"
                disabled={busy || !result}
                aria-label={
                  busy
                    ? 'Simulating circuit'
                    : playing
                      ? 'Pause playback'
                      : 'Play playback'
                }
                onClick={() => {
                  if (cursor >= 600) {
                    setCursor(0);
                    setPlaying(true);
                  } else {
                    setPlaying((p) => !p);
                  }
                }}
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                <span>
                  {busy
                    ? 'Simulating…'
                    : playing
                      ? 'Pause'
                      : cursor >= 600
                        ? 'Replay'
                        : 'Play'}
                </span>
              </Button>
              <Slider
                aria-label="Circuit playback time"
                min={0}
                max={600}
                step={2}
                value={[cursor]}
                onValueChange={(v) => {
                  setPlaying(false);
                  setCursor(Array.isArray(v) ? v[0] : v);
                }}
              />
              <output>{cursor} ms</output>
            </div>

            <p className="stimulus-note" style={{ marginTop: 4 }}>
              {info.takeaway}
            </p>

            {rec && (
              <div className="fly-compare-box">
                <h5>Living fly measurement · {rec.citation}</h5>
                {key === 'escape' ? (
                  <p className="stimulus-note" style={{ margin: 0 }}>
                    In living flies (Dombrovski et al., 2023), Giant Fiber
                    responses depend on looming timing and subthreshold
                    integration across LC4 and LPLC2.{' '}
                    <a
                      href={rec.figurePage}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      Inspect original whole-cell figure ↗
                    </a>
                  </p>
                ) : (
                  <TracePlot
                    time={rec.time!}
                    timeUnit={rec.timeUnit}
                    unit={rec.unit}
                    height={140}
                    lines={rec.series!.slice(0, 2).map((s, i) => ({
                      ...s,
                      color: i ? '#d1a5de' : '#d9eccc',
                    }))}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="stage-foot">
        <span>
          Click any soma in the 3D brain to inspect its voltage trace.
        </span>
        <a href={`/explore?circuit=${key}`}>
          Open full Connectome Lab (PCA, dropout &amp; JSON export) →
        </a>
      </div>
    </div>
  );
}
