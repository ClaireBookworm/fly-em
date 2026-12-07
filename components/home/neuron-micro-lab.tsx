/* Act II interactive: real Allen patch-clamp spike beside an interactive LIF / Hodgkin–Huxley micro-lab. */
/* oxlint-disable react/react-compiler, next/no-img-element */
'use client';
import { useEffect, useMemo, useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { TracePlot } from '@/components/science-plots';
import { useTheme, themeColor } from '@/lib/theme';
import {
  membraneDefaults,
  simulateMembrane,
} from '@/lib/membrane-experiment';
import { labDefaults, simulateLab } from '@/lib/neuron-lab';
import type { AllenRecording } from '@/components/story/recording-experiments';

export function NeuronMicroLab() {
  const theme = useTheme();
  const [allen, setAllen] = useState<AllenRecording | null>(null);
  const [mode, setMode] = useState<'lif' | 'hh'>('lif');
  const [gap, setGap] = useState(10);
  const [leak, setLeak] = useState(5);
  const [sodium, setSodium] = useState(120);
  const [current, setCurrent] = useState(10);

  useEffect(() => {
    const c = new AbortController();
    fetch('/data/learn/allen-cell.json', { signal: c.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('load failed'))))
      .then((v) => setAllen(v as AllenRecording))
      .catch(() => {});
    return () => c.abort();
  }, []);

  const realSweep = allen?.sweeps[0] ?? null;
  const realSlice = useMemo(() => {
    if (!realSweep) return null;
    // Focus on the clean 17–36 ms window around the 3 ms pulse and single action potential
    const idx = realSweep.timeMs
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => t >= 17 && t <= 36);
    if (!idx.length) {
      return { time: realSweep.timeMs, voltage: realSweep.voltageMv };
    }
    return {
      time: idx.map(({ t }) => t),
      voltage: idx.map(({ i }) => realSweep.voltageMv[i]),
    };
  }, [realSweep]);

  const lifRun = useMemo(() => {
    const run = simulateMembrane(
      { ...membraneDefaults, gap, leak },
      undefined,
      80,
      'lif',
    );
    // Insert clean display spikes at threshold crossings so event timing is unmistakable
    const display = run.voltage.slice();
    for (const st of run.spikes) {
      const k = Math.min(display.length - 1, Math.round(st / 0.1));
      display[k] = 20;
    }
    return { ...run, display };
  }, [gap, leak]);

  const hhRun = useMemo(
    () =>
      simulateLab(
        {
          ...labDefaults,
          stimulus: 'pulse',
          current,
          sodium,
        },
        'hh',
        false,
      ),
    [current, sodium],
  );

  const hhBaseline = useMemo(
    () =>
      simulateLab(
        {
          ...labDefaults,
          stimulus: 'pulse',
          current,
          sodium: 120,
        },
        'hh',
        false,
      ),
    [current],
  );

  const hhSlice = useMemo(() => {
    // 15–55 ms window (dt = 0.25 ms -> indices 60..220)
    return {
      time: hhRun.time.slice(60, 221),
      voltage: hhRun.voltage[0].slice(60, 221),
      baseline: hhBaseline.voltage[0].slice(60, 221),
      spikes: hhRun.spikes[0].length,
    };
  }, [hhRun, hhBaseline]);

  return (
    <div className="stage-card">
      <div className="stage-header">
        <span className="stage-tag">Experiment 2 · Real spike vs. model</span>
        <span className="stage-sub">
          Compare an intracellular recording with two ways of writing one cell
        </span>
      </div>
      <div className="stage-body">
        <div className="neuron-split">
          <div className="neuron-panel">
            <div className="neuron-panel-top">
              <h4>Living neuron (mouse cortex)</h4>
              <span className="stage-sub">Allen Cell Types · specimen 464212183</span>
            </div>
            {realSlice ? (
              <TracePlot
                time={realSlice.time}
                lines={[
                  {
                    label: 'Measured membrane voltage',
                    values: realSlice.voltage,
                    color: themeColor('#edae7c', theme),
                  },
                ]}
                height={195}
                yDomain={[-85, 45]}
              />
            ) : (
              <div className="simulation-loading" style={{ height: 195 }}>
                Loading Allen patch-clamp recording…
              </div>
            )}
            <div className="neuron-photo-strip">
              <img
                src="/images/learn/whole-cell-patch-clamp.jpg"
                alt="Glass patch-clamp pipette meeting a neuron under a microscope"
                loading="lazy"
              />
              <p>
                A 3 ms current pulse pushed this cell past threshold, producing
                a fast upstroke and slower recovery. An EM wiring diagram cannot
                measure this waveform.
              </p>
            </div>
          </div>

          <div className="neuron-panel">
            <div className="neuron-panel-top">
              <h4>Your simulated neuron</h4>
              <div className="model-pill-row" role="tablist" aria-label="Single neuron model">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'lif'}
                  className={mode === 'lif' ? 'is-active' : undefined}
                  onClick={() => setMode('lif')}
                >
                  LIF (threshold rule)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'hh'}
                  className={mode === 'hh' ? 'is-active' : undefined}
                  onClick={() => setMode('hh')}
                >
                  Hodgkin–Huxley (channels)
                </button>
              </div>
            </div>

            {mode === 'lif' ? (
              <>
                <TracePlot
                  time={lifRun.time}
                  lines={[
                    {
                      label: 'LIF membrane voltage (2 weak pulses)',
                      values: lifRun.display,
                      color: themeColor('#bee780', theme),
                    },
                  ]}
                  height={195}
                  yDomain={[-75, 30]}
                  reference={{ value: -50, label: 'Threshold −50 mV' }}
                />
                <div className="neuron-slider-row">
                  <div className="spike-verdict">
                    <span>
                      <strong>
                        {lifRun.spikes.length > 0
                          ? `${lifRun.spikes.length} spike triggered`
                          : 'Subthreshold — no spike'}
                      </strong>{' '}
                      {lifRun.spikes.length > 0
                        ? '— the second pulse arrived before charge leaked away.'
                        : '— bring the two pulses closer or reduce leak.'}
                    </span>
                  </div>
                  <div className="neuron-slider-item">
                    <label htmlFor="micro-gap">
                      <span>Gap between two weak pulses</span>
                      <output>{gap} ms</output>
                    </label>
                    <Slider
                      id="micro-gap"
                      aria-label="Gap between two weak pulses"
                      min={5}
                      max={40}
                      step={1}
                      value={[gap]}
                      onValueChange={(v) =>
                        setGap(Array.isArray(v) ? v[0] : v)
                      }
                    />
                  </div>
                  <div className="neuron-slider-item">
                    <label htmlFor="micro-leak">
                      <span>Membrane leak conductance</span>
                      <output>{leak} nS</output>
                    </label>
                    <Slider
                      id="micro-leak"
                      aria-label="Membrane leak conductance"
                      min={2}
                      max={12}
                      step={0.5}
                      value={[leak]}
                      onValueChange={(v) =>
                        setLeak(Array.isArray(v) ? v[0] : v)
                      }
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <TracePlot
                  time={hhSlice.time}
                  lines={[
                    ...(sodium !== 120
                      ? [
                          {
                            label: 'Unblocked HH (ḡNa = 120)',
                            values: hhSlice.baseline,
                            color: themeColor('#879d8f', theme),
                          },
                        ]
                      : []),
                    {
                      label: `Active HH (ḡNa = ${sodium})`,
                      values: hhSlice.voltage,
                      color: themeColor('#80d1ce', theme),
                    },
                  ]}
                  height={195}
                  yDomain={[-85, 55]}
                />
                <div className="neuron-slider-row">
                  <div className="spike-verdict">
                    <span>
                      <strong>
                        {hhSlice.spikes > 0
                          ? 'Full action potential emerged'
                          : 'No regenerative spike'}
                      </strong>{' '}
                      {sodium === 0
                        ? '— blocking Na⁺ channels eliminates the upstroke.'
                        : hhSlice.spikes > 0
                          ? '— Na⁺ rushes in, then K⁺ pulls voltage back down.'
                          : '— raise Na⁺ conductance or pulse strength.'}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSodium(sodium === 0 ? 120 : 0)}
                    >
                      {sodium === 0 ? 'Restore Na⁺' : 'Block Na⁺ (TTX)'}
                    </Button>
                  </div>
                  <div className="neuron-slider-item">
                    <label htmlFor="micro-na">
                      <span>Max sodium conductance (ḡNa)</span>
                      <output>{sodium} mS/cm²</output>
                    </label>
                    <Slider
                      id="micro-na"
                      aria-label="Max sodium conductance"
                      min={0}
                      max={160}
                      step={5}
                      value={[sodium]}
                      onValueChange={(v) =>
                        setSodium(Array.isArray(v) ? v[0] : v)
                      }
                    />
                  </div>
                  <div className="neuron-slider-item">
                    <label htmlFor="micro-current">
                      <span>Injected pulse density</span>
                      <output>{current} µA/cm²</output>
                    </label>
                    <Slider
                      id="micro-current"
                      aria-label="Injected pulse density"
                      min={2}
                      max={20}
                      step={0.5}
                      value={[current]}
                      onValueChange={(v) =>
                        setCurrent(Array.isArray(v) ? v[0] : v)
                      }
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="stage-foot">
        <span>
          LIF tracks timing with a threshold reset; Hodgkin–Huxley tracks three
          ion-channel gates so the spike shape emerges.
        </span>
        <a href="/learn">Read the full single-neuron chapter →</a>
      </div>
    </div>
  );
}
