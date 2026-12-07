/* Act IV interactive: local NeuroMechFly observer replay beside the 5-link brain-to-body gap chain. */
'use client';
import { useState } from 'react';

const chainLinks = [
  {
    id: 'light',
    step: '01',
    title: 'Light → Optic lobe',
    tag: 'Photoreceptors & lamina',
    known:
      'Complete cell-type catalogs and synaptic wiring across the compound eye, lamina, and medulla.',
    missing:
      'Phototransduction kinetics, light adaptation, and graded dendritic nonlinearities that shape contrast before a single spike fires.',
  },
  {
    id: 'central',
    step: '02',
    title: 'Optic lobe → Central brain',
    tag: 'Feature routing & compass',
    known:
      'Exact cell-to-cell contact counts linking visual projection neurons (LC4, LPLC2) to descending cells and ring-attractor compass circuits.',
    missing:
      'Receptor identities, neuromodulator states (octopamine, dopamine), and gap junctions that shift gain when the fly is hungry or flying.',
  },
  {
    id: 'descending',
    step: '03',
    title: 'Brain → Nerve cord',
    tag: 'Descending commands',
    known:
      'Full MaleCNS bridge connecting brain descending neurons down into ventral nerve cord premotor circuits.',
    missing:
      'Conduction delays, local sensory feedback from legs and wings, and how parallel descending pathways combine during fast turns.',
  },
  {
    id: 'nmj',
    step: '04',
    title: 'Motor neuron → Muscle',
    tag: 'Neuromuscular junction',
    known:
      'Peripheral tracing and light microscopy have matched many central motor neurons to individual flight and leg muscles.',
    missing:
      'Transmitter release probabilities, facilitation, and excitation–contraction coupling — why flight motor neurons fire at ~10\u00A0Hz while wings beat at ~200\u00A0Hz.',
  },
  {
    id: 'mechanics',
    step: '05',
    title: 'Muscle → Joint → Movement',
    tag: 'Body physics & hinge',
    known:
      'High-speed kinematics and mechanical models of the thorax, wing hinge, and jointed legs.',
    missing:
      'Elastic cuticle stiffness, aerodynamic lift, and contact friction. A physics engine can look lifelike using torque actuators that never model a real muscle.',
  },
];

export function EmbodiedGap() {
  const [active, setActive] = useState(0);
  const current = chainLinks[active];

  return (
    <div className="stage-card">
      <div className="stage-header">
        <span className="stage-tag">
          Experiment 4 · Between a spike and a step
        </span>
        <span className="stage-sub">
          Click each link in the sensorimotor chain to see what anatomy supplies
        </span>
      </div>
      <div className="stage-body">
        <div className="embodied-preview-grid">
          <div className="observer-frame">
            <video
              src="/data/embodied/observer.mp4"
              autoPlay
              loop
              muted
              playsInline
              controls
              aria-label="Simulated NeuroMechFly arena showing one fly tracking another"
            />
            <div className="observer-caption">
              <span>
                NeuroMechFly arena: a focal fly tracks a second fly using FlyVis
                compound-eye optics and a MuJoCo walking body.
              </span>
            </div>
          </div>

          <div
            className="gap-chain-list"
            role="tablist"
            aria-label="Sensorimotor chain"
          >
            {chainLinks.map((link, i) => (
              <button
                key={link.id}
                type="button"
                role="tab"
                aria-selected={active === i}
                className={`gap-link-btn ${active === i ? 'is-active' : ''}`}
                onClick={() => setActive(i)}
              >
                <strong>
                  {link.step}. {link.title}
                </strong>
                <span>{link.tag}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="gap-detail-card">
          <strong style={{ fontSize: 15 }}>
            {current.step}. {current.title}
          </strong>
          <div className="gap-detail-grid">
            <div className="gap-detail-col">
              <small>What EM wiring gives us</small>
              <p>{current.known}</p>
            </div>
            <div className="gap-detail-col">
              <small>What still has to be measured</small>
              <p>{current.missing}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="stage-foot">
        <span>
          Inspect clickable FlyVis T4a cells and Hürkey’s 5-motor-neuron wing
          circuit next.
        </span>
        <a href="/embodied">Open full visual &amp; wing-motor explorer →</a>
      </div>
    </div>
  );
}
