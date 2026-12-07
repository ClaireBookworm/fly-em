/* Flagship interactive essay on `/` — weaves real MaleCNS anatomy, playable controls, and published fly physiology into one narrative arc. */
/* oxlint-disable react/react-compiler */
'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { SiteNav } from '@/components/site-nav';
import { HeroBrain } from '@/components/home/hero-brain';
import { WiringTwist } from '@/components/home/wiring-twist';
import { NeuronMicroLab } from '@/components/home/neuron-micro-lab';
import { FlyCircuitStage } from '@/components/home/fly-circuit-stage';
import { EmbodiedGap } from '@/components/home/embodied-gap';
import type { Atlas } from '@/lib/simulation';
import type { Recordings } from '@/lib/recordings';

export default function FlyEssay() {
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [recordings, setRecordings] = useState<Recordings | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch('/data/atlas.json', { signal: controller.signal }).then((r) =>
        r.ok ? r.json() : Promise.reject(new Error('atlas load failed')),
      ),
      fetch('/data/recordings.json', { signal: controller.signal }).then((r) =>
        r.ok ? r.json() : Promise.reject(new Error('recordings load failed')),
      ),
    ])
      .then(([a, r]) => {
        setAtlas(a as Atlas);
        setRecordings(r as Recordings);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="home-essay">
      <SiteNav active="story" progress />
      <main>
        <section className="hero-plate">
          <div className="hero-plate-inner">
            <div className="hero-copy">
              <span className="hero-kicker">
                Interactive Essay · Drosophila Connectomics
              </span>
              <h1>
                We mapped every wire in a fruit fly’s brain.{' '}
                <em>Why can’t we press Play?</em>
              </h1>
              <p className="hero-lead">
                Electron microscopy has traced 166,700 neurons and 124 million
                synaptic contacts across an adult male fruit fly’s central
                nervous system. Every connection is on disk. Yet a wiring
                diagram is still a silent blueprint.
              </p>
              <div className="hero-actions">
                <a className="hero-btn-primary" href="#act-1">
                  Start the experiment <ArrowDown size={15} />
                </a>
                <a className="hero-btn-ghost" href="/explore">
                  Open full Connectome Lab <ArrowRight size={15} />
                </a>
              </div>
              <div className="hero-facts">
                <div>
                  <strong>166,700</strong>
                  <span>neurons in MaleCNS v1.0</span>
                </div>
                <div>
                  <strong>124M</strong>
                  <span>mapped synaptic contacts</span>
                </div>
                <div>
                  <strong>3</strong>
                  <span>real circuits simulated live</span>
                </div>
              </div>
            </div>
            <HeroBrain atlas={atlas} />
          </div>
        </section>

        {/* ACT I */}
        <section className="essay-act" id="act-1">
          <div className="prose-col">
            <span className="act-num">Part I · The Illusion</span>
            <h2>A walking fly on a screen can hide almost anything.</h2>
            <p className="lede">
              Every few months, a viral clip shows a simulated fruit fly walking
              smoothly across a virtual arena, accompanied by glowing traces of
              neural activity. Watching the legs coordinate, it is tempting to
              assume we have finally uploaded a brain.
            </p>
            <p>
              Before trusting any simulation that looks alive, try a quick test.
              Below, a bright dot moves left or right across twelve light
              sensors. We wired up three tiny systems to classify which way it
              moved. One uses real connections pulled from a fruit fly’s
              navigation circuit. One shuffles those weights at random. One has
              no neural network at all.
            </p>
          </div>

          <WiringTwist />

          <div className="prose-col">
            <p>
              That trick happens in real research, too. In 2026, Brunton and
              colleagues built what they called a{' '}
              <a
                href="https://elifesciences.org/reviewed-preprints/111516"
                target="_blank"
                rel="noreferrer"
              >
                Digital Sphinx
              </a>
              : they plugged the 302-neuron wiring diagram of a microscopic worm
              (<em>C. elegans</em>) into the simulated body of a fruit fly, then
              trained a reinforcement-learning motor decoder to translate worm
              activity into fly leg torques. The fly walked convincingly.
            </p>
            <div className="prose-aside">
              <strong>The lesson of the Sphinx</strong>
              <p>
                A flexible learned readout can make mismatched wiring — or
                random noise — solve a task cleanly. High accuracy on a
                benchmark never proves that the biology inside did the work.
              </p>
            </div>
          </div>
        </section>

        {/* ACT II */}
        <section className="essay-act" id="act-2">
          <div className="prose-col">
            <span className="act-num">Part II · One Neuron</span>
            <h2>A wire tells you who touches whom. Not what they say.</h2>
            <p className="lede">
              Suppose we throw out trained shortcuts and try to simulate neurons
              from physical equations alone. Even at the scale of a single cell,
              the electron microscope runs out of answers fast.
            </p>
            <p>
              An anatomical trace shows branching dendrites and synaptic
              contacts. It cannot measure membrane capacitance, leak resistance,
              or which voltage-gated ion channels sit in the membrane. To make a
              cell compute in time, you have to choose a mathematical model and
              supply parameters.
            </p>
            <p>
              Compare the real living recording on the left with two classic
              models on the right. Try pulling the two weak pulses apart in the
              leaky integrate-and-fire (LIF) model, then switch to
              Hodgkin–Huxley and block the sodium channels.
            </p>
          </div>

          <NeuronMicroLab />

          <div className="prose-col">
            <p>
              Notice the tradeoff. LIF captures spike timing with a handful of
              numbers and a hard threshold rule, so it scales easily to
              thousands of cells — yet it has no sodium channels to block and no
              real action-potential waveform. Hodgkin–Huxley explains how a
              spike rises and recovers through ionic currents, but asks for
              channel densities and gating rates that vary wildly across cell
              types.
            </p>
            <p>
              Want to wire several of these cells into chains, feedback loops,
              and inhibitory brakes yourself? Try the{' '}
              <a href="/games/garden">Circuit Garden</a>, or read the full{' '}
              <a href="/learn">One Neuron walkthrough</a>.
            </p>
          </div>
        </section>

        {/* ACT III */}
        <section className="essay-act" id="act-3">
          <div className="prose-col">
            <span className="act-num">Part III · Real Fly Circuits</span>
            <h2>Now drop those equations onto actual fly anatomy.</h2>
            <p className="lede">
              What happens when we keep the real MaleCNS electron-microscopy
              wiring fixed and change only the neuron rules — or perturb the
              wiring itself?
            </p>
            <p>
              Below are three real circuits extracted directly from{' '}
              <a
                href="https://male-cns.janelia.org/"
                target="_blank"
                rel="noreferrer"
              >
                MaleCNS v1.0
              </a>
              : an emergency looming escape pathway (82 neurons), the ring
              attractor that tracks the fly’s heading (130 neurons), and a patch
              of the optic lobe that detects motion direction (84 neurons). Each
              runs live in your browser alongside published recordings from
              living flies.
            </p>
          </div>

          <FlyCircuitStage atlas={atlas} recordings={recordings} />

          <div className="prose-col">
            <p>
              Flip through the three circuits and two patterns jump out
              immediately. First, <strong>the neuron model changes the story</strong>
              : in the visual motion patch, living T4 cells compute with smooth,
              graded voltage shifts rather than spikes — forcing them into LIF
              turns a continuous directional signal into coarse ticks.
            </p>
            <p>
              Second, <strong>wiring still constrains what is possible</strong>.
              Rewiring the heading compass preserves every neuron’s exact number
              of inputs and outputs, yet scrambles the ring motifs that localize
              activity. Silencing inhibitory Δ7 cells removes the ring-wide
              brake. A connectome narrows the search space dramatically, even
              though it leaves physiology underdetermined.
            </p>
          </div>
        </section>

        {/* ACT IV */}
        <section className="essay-act" id="act-4">
          <div className="prose-col">
            <span className="act-num">Part IV · From Brain to Body</span>
            <h2>A fly is not a brain in a vat.</h2>
            <p className="lede">
              Even if we nailed every single synapse inside the central brain, a
              living insect is closed-loop physics. Light bends through 700
              ommatidia per eye; motor spikes hit slow power muscles that drive
              a resonant wing hinge at 200 beats per second; every step feeds
              proprioception right back into the nerve cord.
            </p>
            <p>
              Click through the five links below to see where electron
              microscopy already gives us hard ground truth — and where
              simulators still have to fill in the blanks.
            </p>
          </div>

          <EmbodiedGap />
        </section>

        {/* CLOSING */}
        <section className="closing-section">
          <div className="prose-col">
            <span className="act-num">Epilogue · What a Map Buys Us</span>
            <h2>A map is where the real experiments begin.</h2>
            <p>
              It is easy to look at the gaps above and feel cynical about
              connectomics. That would miss the point. Before whole-brain maps,
              neuroscientists had to guess which cells even talked to each
              other. Now, for an entire adult insect, the candidate circuit is
              sitting right on the table.
            </p>
            <p>
              Knowing every cell type and contact turns vague theories into
              sharp, falsifiable tests: pick a small circuit, match the real
              sensory stimulus, fit membrane and receptor parameters on training
              trials, and predict what happens when you silence one exact neuron
              in a living fly. A wiring diagram does not let us press Play on a
              brain today — it gives us the blueprint to figure out how the
              machine actually runs.
            </p>
          </div>

          <div className="lab-index-grid" aria-label="Companion labs">
            <a href="/explore" className="lab-index-card">
              <div>
                <small>Full Workbench</small>
                <h3>Connectome Lab</h3>
                <p>
                  All 3 MaleCNS circuits, PCA state trajectories, edge dropout,
                  cell silencing, and raw JSON trace downloads.
                </p>
              </div>
              <span className="lab-index-cta">
                Open observatory <ArrowRight size={14} />
              </span>
            </a>

            <a href="/learn" className="lab-index-card">
              <div>
                <small>Deep Dive</small>
                <h3>One Neuron</h3>
                <p>
                  Scrollable 3D E-PG arbor, draggable RC membrane equations,
                  Hodgkin–Huxley channel gates, and Allen sweep comparisons.
                </p>
              </div>
              <span className="lab-index-cta">
                Read chapter <ArrowRight size={14} />
              </span>
            </a>

            <a href="/games/garden" className="lab-index-card">
              <div>
                <small>Interactive Sandbox</small>
                <h3>Circuit Garden</h3>
                <p>
                  Build excitatory and inhibitory LIF networks from scratch,
                  test synaptic fatigue, and compare with neurons in a dish.
                </p>
              </div>
              <span className="lab-index-cta">
                Build a circuit <ArrowRight size={14} />
              </span>
            </a>

            <a href="/embodied" className="lab-index-card">
              <div>
                <small>Sensorimotor Explorer</small>
                <h3>Embodied Fly</h3>
                <p>
                  Clickable FlyVis compound-eye columns, Hürkey’s 5-motor-neuron
                  wing rhythm, and the Digital Sphinx breakdown.
                </p>
              </div>
              <span className="lab-index-cta">
                Inspect replays <ArrowRight size={14} />
              </span>
            </a>
          </div>

          <footer className="essay-colophon">
            <span>
              <strong>fly/em</strong> · MaleCNS v1.0 anatomy · Allen Cell Types
              · Turner-Evans · Groschner · Dombrovski · Hürkey · NeuroMechFly /
              FlyVis
            </span>
            <span>
              <a href="/explore#methods">Full data provenance &amp; equations</a>{' '}
              · <a href="/lab">Single-neuron equation notebook</a>
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}
