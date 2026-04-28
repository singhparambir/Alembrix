// World coordinates — nodes live in a large virtual space (4000 x 2400)
// The camera zooms/pans through this space based on scroll progress
const neuralSteps = [
  {
    id: 'strategy',
    label: '01',
    title: 'Strategy Call',
    desc: 'We map your business goals, pain points and existing stack — building a shared picture of where intelligence fits.',
    wx: 600,
    wy: 700,
  },
  {
    id: 'mapping',
    label: '02',
    title: 'Mapping Workflow',
    desc: 'Every decision, handoff and bottleneck is traced end-to-end — the raw material for automation.',
    wx: 1600,
    wy: 1500,
  },
  {
    id: 'identify',
    label: '03',
    title: 'Identify & Integrate',
    desc: 'Pinpointing exactly where AI can automate, assist and augment — wired directly into your tools.',
    wx: 2800,
    wy: 600,
  },
  {
    id: 'accelerate',
    label: '04',
    title: 'Accelerate',
    desc: 'Production-deployed intelligence that compounds — faster decisions, fewer errors, measurable ROI from week one.',
    wx: 3600,
    wy: 1400,
  },
  {
    id: 'designed-for',
    label: '',
    title: '',
    desc: '',
    wx: 4200,
    wy: 2300,
    isEndpoint: true,
  },
];

export const WORLD_W = 4800;
export const WORLD_H = 2600;

export default neuralSteps;
