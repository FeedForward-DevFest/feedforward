/** Source-checked, manually written guides for the nine public editorial fixtures. */
export type FlowStep = { label: string; detail: string };
export type EditorialGuide = {
  question: string;
  explanation: string[];
  flowTitle: string;
  steps: [FlowStep, FlowStep, FlowStep, FlowStep];
  takeaway: string;
  caution: string;
};

export const editorialGuides: Record<string, EditorialGuide> = {
  'doc-attention': {
    question: 'How can a model translate without reading one word at a time?',
    explanation: [
      'A sentence is not just a row of independent words: the meaning of a word often depends on another word far away. The Transformer gives every token a way to weigh other tokens directly. Positional information is added so the model can still tell where each token appeared.',
      'In the encoder, self-attention mixes information across the input sentence. In the decoder, masked self-attention uses only earlier output tokens, while encoder–decoder attention consults the input representation. Several attention heads can learn different relationships in parallel.',
      'The important distinction is that attention is a learned weighting mechanism, not a factual explanation of why a model made a decision. The original paper evaluated this architecture on translation and reported both quality and training-parallelism gains over its comparison systems.',
    ],
    flowTitle: 'Transformer translation flow',
    steps: [
      { label: 'Input tokens + positions', detail: 'Represent the source words and their order.' },
      { label: 'Encoder attention', detail: 'Each input token gathers useful context from the others.' },
      { label: 'Decoder attention', detail: 'Prior output tokens attend to each other and to the encoder.' },
      { label: 'Next-token choice', detail: 'Predict the next translated token, then repeat.' },
    ],
    takeaway: 'Attention moves context between positions; the encoder and decoder use it for different jobs.',
    caution: 'This is a teaching sketch of the 2017 architecture, not a diagram of every later Transformer variant.',
  },
  'doc-gemma3': {
    question: 'How does an open model handle a long or visual prompt?',
    explanation: [
      'Gemma 3 is a family of open-weight models rather than one fixed-size system. The technical report describes text and, for supported sizes, visual inputs, with a long context window. An application still chooses a model size and runtime that fit its hardware.',
      'Input is converted into representations the model can process. Transformer layers alternate local and global attention: local layers focus on a shorter span, while global layers provide a path for broader context. The report says this design reduces the key–value cache memory pressure of long prompts.',
      'Training and post-training shape the final behavior, but a capable model can still produce wrong or unsupported answers. For learning tasks, source passages and citations should remain visible so the reader can verify a response.',
    ],
    flowTitle: 'Gemma 3 inference path',
    steps: [
      { label: 'Text or image prompt', detail: 'Prepare the supported input for the chosen model size.' },
      { label: 'Token representations', detail: 'Convert the prompt into model-readable pieces.' },
      { label: 'Local + global attention', detail: 'Combine nearby detail with access to wider context.' },
      { label: 'Generated response', detail: 'Produce output tokens and check claims against sources.' },
    ],
    takeaway: 'The architecture balances broad context with memory cost; model output still needs evidence checks.',
    caution: 'The 1B size is not the same as the vision-capable larger sizes; capabilities and performance depend on the chosen model.',
  },
  'doc-webb-carbon': {
    question: 'How can a picture reveal a planet’s atmospheric chemistry?',
    explanation: [
      'A giant exoplanet is faint beside its host star. Webb’s coronagraph blocks much of the starlight so the planet’s own infrared light can be measured. The team observed the HR 8799 planets at wavelengths that respond differently to atmospheric gases.',
      'Carbon dioxide absorbs light in a characteristic infrared region. Comparing measured brightness across wavelengths with atmospheric models gives evidence for CO₂ and other heavier elements. This is more than simply spotting a planet: the color pattern carries chemical information.',
      'The researchers interpret the enrichment as evidence consistent with core accretion, where a solid core builds up and then attracts gas. That formation story is an inference from the observed chemistry and models, not a direct movie of the planet forming.',
    ],
    flowTitle: 'From infrared image to chemistry',
    steps: [
      { label: 'Planet + bright star', detail: 'The star overwhelms a much fainter planetary signal.' },
      { label: 'Block star glare', detail: 'A coronagraph makes the planet measurable.' },
      { label: 'Compare infrared bands', detail: 'Gas absorption changes brightness by wavelength.' },
      { label: 'Model the atmosphere', detail: 'Match patterns to CO₂ and test formation clues.' },
    ],
    takeaway: 'Different infrared wavelengths turn a direct image into evidence about atmospheric molecules.',
    caution: 'Molecular and formation claims depend on comparisons with models and follow-up observations.',
  },
  'doc-webb-candidate': {
    question: 'How do astronomers find a dim planet next to a bright star?',
    explanation: [
      'TWA 7 is surrounded by a debris disk. A possible planet in that disk is extremely faint compared with the central star, so a direct image starts by suppressing the star’s light with Webb’s MIRI coronagraph.',
      'Image processing subtracts remaining starlight. The resulting infrared point source lies in a gap in the debris disk, at a location consistent with a planet shaping the disk. Its brightness and color are additional clues.',
      'The source is a strong candidate, not a fully confirmed planet. The original report discusses alternative explanations, including a small chance of a background galaxy, and calls for further observations.',
    ],
    flowTitle: 'High-contrast planet search',
    steps: [
      { label: 'Young star + disk', detail: 'Look for structure where a planet might orbit.' },
      { label: 'MIRI coronagraph', detail: 'Suppress the star’s overwhelming glare.' },
      { label: 'Subtract residual light', detail: 'Reveal a compact infrared source near the disk gap.' },
      { label: 'Check alternatives', detail: 'Compare position and color; seek confirmation.' },
    ],
    takeaway: 'Contrast control and careful subtraction make the faint candidate visible.',
    caution: 'TWA 7 b remains a candidate in the cited report; do not present it as confirmed.',
  },
  'doc-brown-dwarfs': {
    question: 'What can a brown dwarf’s light tell us about its atmosphere?',
    explanation: [
      'Brown dwarfs form like stars but do not sustain hydrogen fusion. They glow faintly from their own heat. SPHEREx measured 37 nearby examples across 102 colors, building a low-resolution spectrum for each object.',
      'Molecules absorb particular wavelengths, so dips and shapes in the spectrum reveal water, methane, carbon dioxide and carbon monoxide. Cloud layers also change the outgoing light. Comparing objects at different temperatures helps researchers study how their atmospheres evolve.',
      'The source notes that even brown dwarfs with similar temperatures can look different. A spectrum is therefore evidence to interpret with atmospheric models, not a simple one-to-one chemical barcode.',
    ],
    flowTitle: 'Brown-dwarf spectrum',
    steps: [
      { label: 'Warm brown dwarf', detail: 'Internal heat produces faint red and infrared light.' },
      { label: 'Atmosphere + clouds', detail: 'Molecules and clouds change the light that escapes.' },
      { label: '102-color survey', detail: 'SPHEREx measures brightness across many wavelengths.' },
      { label: 'Compare spectra', detail: 'Infer molecules and test atmospheric models.' },
    ],
    takeaway: 'Spectra show both chemistry and cloud effects, with object-to-object variation.',
    caution: 'Atmospheric interpretation is model-dependent; similar temperatures do not guarantee similar spectra.',
  },
  'doc-galactic-ice': {
    question: 'How can we map ice in a cloud of interstellar dust?',
    explanation: [
      'In giant molecular clouds, water and other molecules freeze onto tiny dust grains. The grains are mixed with gas in regions where stars and future planetary systems may form. SPHEREx surveys broad areas rather than inspecting only a few narrow targets.',
      'Different ices leave characteristic infrared absorption signatures. By measuring how light changes across wavelengths and sky positions, researchers map the distribution of water ice and other frozen compounds. The cited study mapped complexes hundreds of light-years wide.',
      'This connects a chemical inventory to star-forming environments. It does not show a particular ice grain becoming Earth’s ocean; it identifies reservoirs of material that could later be incorporated into planetary systems.',
    ],
    flowTitle: 'Mapping interstellar ice',
    steps: [
      { label: 'Molecular cloud', detail: 'Gas and dust shelter frozen molecules.' },
      { label: 'Ice-coated grains', detail: 'Water and other compounds leave infrared signatures.' },
      { label: 'SPHEREx sky spectra', detail: 'Measure signatures at many positions.' },
      { label: 'Regional ice map', detail: 'Compare where different frozen compounds appear.' },
    ],
    takeaway: 'A wide spectral survey turns invisible frozen chemistry into a spatial map.',
    caution: 'The map traces material in star-forming clouds; later delivery to specific planets is a separate question.',
  },
  'doc-spherex': {
    question: 'Why survey the whole sky in many infrared colors?',
    explanation: [
      'A targeted telescope observation studies one small region deeply. SPHEREx instead repeatedly surveys the entire sky in near-infrared light, collecting spectral information along with position. The mission is designed for several science questions at once.',
      'After observation, the science pipeline reduces the measurements and releases data products through IPAC’s archive. Researchers can use spectra to study galaxies and cosmic history, or look for absorption from interstellar ices.',
      'A survey is powerful because measurements are made systematically across many directions. Its tradeoff is that some detailed questions still need follow-up with a more targeted observatory.',
    ],
    flowTitle: 'All-sky survey pipeline',
    steps: [
      { label: 'Scan sky', detail: 'Observe many directions in near-infrared light.' },
      { label: 'Collect spectra', detail: 'Record brightness by wavelength and position.' },
      { label: 'Process + archive', detail: 'Reduce measurements into reusable data products.' },
      { label: 'Ask science questions', detail: 'Study galaxies, cosmic history and interstellar ice.' },
    ],
    takeaway: 'The same systematic spectral map supports multiple kinds of research.',
    caution: 'This is a mission-workflow sketch, not an instrument engineering schematic.',
  },
  'doc-higgs': {
    question: 'What does the Higgs boson reveal about mass?',
    explanation: [
      'The Higgs field is part of the Standard Model and fills space. Elementary particles interact with it by different amounts; in this framework, stronger interaction corresponds to greater mass. Photons do not acquire mass this way.',
      'The Higgs boson is an excitation of that field. It is too short-lived to see directly, so experiments create it in high-energy collisions and measure the particles it decays into. A statistical excess across many events revealed its signal.',
      'The discovery supports the field’s existence. The cited CERN explanation focuses on elementary particles; it does not present this mechanism as a complete answer to every open question about mass.',
    ],
    flowTitle: 'Evidence for the Higgs field',
    steps: [
      { label: 'Higgs field', detail: 'Elementary particles interact with an everywhere-present field.' },
      { label: 'Particle masses', detail: 'Different interaction strengths contribute different masses.' },
      { label: 'High-energy collision', detail: 'Occasionally produces a Higgs boson excitation.' },
      { label: 'Decay traces', detail: 'Detectors and statistics identify its products.' },
    ],
    takeaway: 'The particle is experimental evidence for the underlying field.',
    caution: 'This simplified flow concerns elementary-particle masses, not all mass in composite matter.',
  },
  'doc-ocean': {
    question: 'How does added carbon dioxide change ocean chemistry?',
    explanation: [
      'The ocean takes up some carbon dioxide from the atmosphere. Dissolved CO₂ participates in reactions that increase hydrogen-ion concentration, lowering pH. “Acidification” means a shift toward lower pH; seawater can still remain above neutral pH.',
      'Aragonite saturation is a related but different measure. It indicates how favorable the water is for forming and maintaining a calcium-carbonate mineral used by some marine organisms. Looking at pH and saturation together gives a fuller chemical picture.',
      'NOAA’s classroom module uses real maps and graphs to compare these measures. Local conditions vary, so a single global trend does not replace regional observations.',
    ],
    flowTitle: 'Ocean-carbon chemistry flow',
    steps: [
      { label: 'Atmospheric CO₂', detail: 'Some carbon dioxide enters surface seawater.' },
      { label: 'Dissolved carbon', detail: 'Chemical reactions increase hydrogen ions.' },
      { label: 'Lower pH', detail: 'The water shifts toward acidity.' },
      { label: 'Carbonate balance', detail: 'Aragonite saturation helps assess shell-building conditions.' },
    ],
    takeaway: 'pH and aragonite saturation answer related but distinct questions.',
    caution: 'A lower pH does not mean the ocean has become acidic in the everyday below-7 sense.',
  },
};
