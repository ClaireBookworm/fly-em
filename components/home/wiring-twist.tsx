/* Act I interactive: compact blind wiring challenge using the real MaleCNS heading extract. */
/* oxlint-disable react/react-compiler, jsx-a11y/prefer-tag-over-role */
'use client';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  makeWiringModels,
  movie,
  testModel,
  trainModel,
  type Decoder,
  type WiringData,
} from '@/lib/wiring-game';

const modelNames = [
  'Real fly connectome',
  'Scrambled weights',
  'Raw sensors (no network)',
];

export function WiringTwist() {
  const [data, setData] = useState<WiringData | null>(null);
  const [seed, setSeed] = useState(17);
  const [direction, setDirection] = useState(1);
  const [frame, setFrame] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [bypass, setBypass] = useState(true);
  const [decoders, setDecoders] = useState<Decoder[] | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [guess, setGuess] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [silencedResult, setSilencedResult] = useState<{
    frozen: number;
    retrained: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = new AbortController();
    fetch('/data/games/wiring.json', { signal: c.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('load failed'))))
      .then((v) => setData(v as WiringData))
      .catch(() => {});
    return () => c.abort();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setFrame((f) => {
        if (f >= 23) {
          setPlaying(false);
          return 23;
        }
        return f + 1;
      });
    }, 65);
    return () => clearInterval(t);
  }, [playing]);

  const models = useMemo(
    () => (data ? makeWiringModels(data, seed) : []),
    [data, seed],
  );
  const order = useMemo(() => (seed % 2 ? [1, 2, 0] : [2, 0, 1]), [seed]);
  const clip = useMemo(() => movie(90001 + seed * 17, direction), [seed, direction]);

  const runTraining = (nextBypass = bypass) => {
    if (!models.length) return;
    setBusy(true);
    setSilencedResult(null);
    setTimeout(() => {
      const ds = models.map((m) => trainModel(m, nextBypass, 1000 + seed));
      const sc = models.map((m, i) =>
        testModel(m, ds[i], nextBypass, 70000 + seed),
      );
      setDecoders(ds);
      setScores(sc);
      setBusy(false);
    }, 20);
  };

  const flySlot = order.indexOf(0);

  const silenceFlyNetwork = () => {
    if (!models[0] || !decoders?.[0]) return;
    const allMuted = models[0].matrix.map((_, i) => i);
    const deadModel = { ...models[0], muted: allMuted };
    const frozen = testModel(deadModel, decoders[0], bypass, 70000 + seed);
    const freshDecoder = trainModel(deadModel, bypass, 1000 + seed);
    const retrained = testModel(deadModel, freshDecoder, bypass, 70000 + seed);
    setSilencedResult({ frozen, retrained });
  };

  return (
    <div className="stage-card">
      <div className="stage-header">
        <span className="stage-tag">Experiment 1 · The blind test</span>
        <span className="stage-sub">
          96 training movies · 48 unseen test movies · fixed internal weights
        </span>
      </div>
      <div className="stage-body">
        <div className="twist-grid">
          <div>
            <svg
              className="twist-movie-svg"
              viewBox="0 0 560 152"
              role="img"
              aria-label={`Dot moving ${direction === 1 ? 'right' : 'left'} across 12 light sensors`}
            >
              <line x1="36" x2="524" y1="62" y2="62" stroke="var(--border)" />
              {clip.positions.slice(0, frame + 1).map((x, i) => (
                <circle
                  key={i}
                  cx={36 + 488 * x}
                  cy="54"
                  r={i === frame ? 11 : 2.8}
                  fill="var(--primary)"
                  opacity={i === frame ? 1 : 0.2}
                />
              ))}
              {clip.pixels[frame].map((v, i) => (
                <rect
                  key={i}
                  x={36 + i * 41}
                  y="96"
                  width="32"
                  height="22"
                  rx="3"
                  fill="var(--primary)"
                  opacity={0.08 + 0.92 * v}
                />
              ))}
              <text
                x="36"
                y="138"
                fontSize="12"
                fill="var(--muted-foreground)"
                fontFamily="Inter, sans-serif"
              >
                12 light sensors · frame {frame + 1}/24 ·{' '}
                {direction === 1 ? 'moving right →' : '← moving left'}
              </text>
            </svg>

            <div className="twist-controls">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDirection(-1);
                  setFrame(0);
                  setPlaying(true);
                }}
              >
                ← Watch leftward dot
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDirection(1);
                  setFrame(0);
                  setPlaying(true);
                }}
              >
                Watch rightward dot →
              </Button>
              <Button
                size="sm"
                disabled={!data || busy}
                onClick={() => {
                  setRevealed(false);
                  setGuess(null);
                  runTraining(bypass);
                }}
              >
                {busy
                  ? 'Training…'
                  : decoders
                    ? 'Retrain all three'
                    : 'Train all three models'}
              </Button>
            </div>

            <div className="twist-models">
              {order.map((mi, i) => {
                const isFly = revealed && mi === 0;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!decoders}
                    className={`twist-model-card ${guess === i ? 'is-picked' : ''} ${isFly ? 'is-fly' : ''}`}
                    onClick={() => {
                      setGuess(i);
                      setRevealed(true);
                    }}
                  >
                    <strong>Model {'ABC'[i]}</strong>
                    <span className="twist-model-score">
                      {decoders ? `${scores[mi]}/48` : '—'}
                    </span>
                    <span className="twist-model-label">
                      {revealed
                        ? modelNames[mi]
                        : decoders
                          ? 'Click to guess fly brain'
                          : 'Not trained yet'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="twist-reveal">
            {!decoders ? (
              <>
                <h4>Can you spot the real fly brain?</h4>
                <p>
                  Three systems are waiting on the left. One routes the sensor
                  stream through 32 neurons wired from a real{' '}
                  <em>Drosophila</em> heading circuit. Another shuffles those
                  exact same weights at random. The third skips neurons
                  altogether and feeds the pixels straight to a linear decoder.
                </p>
                <p>
                  Only the final linear readout is trained. Press{' '}
                  <strong>Train all three models</strong> and see if test
                  accuracy tells you which box holds the fly.
                </p>
              </>
            ) : !revealed ? (
              <>
                <h4>All three passed. Which one is the fly?</h4>
                <p>
                  Every system just scored near perfection on 48 movies it had
                  never seen before. Look at the scores on the left and{' '}
                  <strong>click Model A, B, or C</strong> to commit your guess
                  before opening the boxes.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRevealed(true)}
                >
                  Open boxes without guessing
                </Button>
              </>
            ) : (
              <>
                <h4>
                  Model {'ABC'[flySlot]} was the fly — and it tied with noise.
                </h4>
                <p>
                  {guess === flySlot
                    ? `Nice guess — Model ${'ABC'[flySlot]} uses the real MaleCNS extract. `
                    : guess !== null
                      ? `You picked ${'ABC'[guess]}, while Model ${'ABC'[flySlot]} had the real MaleCNS extract. `
                      : ''}
                  The scores could not separate fly anatomy, scrambled weights,
                  or raw pixels. Why? Because the trained decoder had a direct
                  shortcut to the sensor windows — and even without it, random
                  projections preserve motion order.
                </p>
                <div className="twist-ablation">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={silenceFlyNetwork}
                  >
                    Silence 32 fly neurons
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const next = !bypass;
                      setBypass(next);
                      runTraining(next);
                    }}
                  >
                    Shortcut: {bypass ? 'ON' : 'OFF'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSeed((s) => s + 1);
                      setDecoders(null);
                      setScores([]);
                      setRevealed(false);
                      setGuess(null);
                      setSilencedResult(null);
                    }}
                  >
                    Reshuffle
                  </Button>
                </div>
                {silencedResult && (
                  <div className="twist-ablation-result" role="status">
                    <strong>All 32 fly neurons zeroed out:</strong> with the
                    original readout frozen, Model {'ABC'[flySlot]} drops to{' '}
                    <strong>{silencedResult.frozen}/48</strong>. Retrain the
                    readout with all 32 neurons still dead:{' '}
                    <strong>{silencedResult.retrained}/48</strong>
                    {bypass
                      ? ' — the pixel shortcut solves the entire task with zero neurons. Toggle the shortcut OFF and silence them again.'
                      : ' — pure chance. Without the shortcut, the readout genuinely needed the network.'}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="stage-foot">
        <span>
          Inspired by connectome reservoir benchmarks &amp; Brunton et al.’s{' '}
          <em>Digital Sphinx</em>.
        </span>
        <a href="/games/wiring">Open full wiring lab with unit inspector →</a>
      </div>
    </div>
  );
}
