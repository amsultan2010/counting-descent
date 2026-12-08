export interface ChapterMeta {
  index: number;
  roman: string;
  id: string;
  label: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { index: 1, roman: "I", id: "chapter-hero", label: "Counting Descent" },
  { index: 2, roman: "II", id: "chapter-thesis", label: "Comparative Thesis" },
  { index: 3, roman: "III", id: "chapter-poems", label: "Primary Texts" },
  { index: 4, roman: "IV", id: "chapter-shame-lineage", label: "Symbolism & Diction" },
  { index: 5, roman: "V", id: "chapter-shame-passed", label: "Situational Irony" },
  { index: 6, roman: "VI", id: "chapter-allegory-lineage", label: "Political Allegory" },
  { index: 7, roman: "VII", id: "chapter-allegory-passed", label: "Biological Metaphor" },
  { index: 8, roman: "VIII", id: "chapter-form-lineage", label: "Caesura & Anaphora" },
  { index: 9, roman: "IX", id: "chapter-form-passed", label: "Enjambment & Shift" },
  { index: 10, roman: "X", id: "chapter-synthesis", label: "Closing Synthesis" },
];

export interface PoemSegment {
  text: string;
  highlightGroup?: 1 | 2 | 3;
  caesuraAfter?: boolean;
}

export interface LineageLine {
  segments: PoemSegment[];
}

export const A_LINEAGE_LINES: LineageLine[] = [
  {
    segments: [
      { text: "i was named after my father", caesuraAfter: true },
      { text: "who was named after his father" },
    ],
  },
  {
    segments: [
      { text: "who fought a war for his country", caesuraAfter: true },
      { text: "against a place he couldn't" },
    ],
  },
  {
    segments: [
      { text: "pronounce", caesuraAfter: true },
      { text: "he held a gun", caesuraAfter: true },
      { text: "he says he never used", caesuraAfter: true },
      { text: "the gun", highlightGroup: 1 },
    ],
  },
  {
    segments: [
      { text: "left his hand", highlightGroup: 1, caesuraAfter: true },
      { text: "but i don't think it ever left him", highlightGroup: 1, caesuraAfter: true },
      { text: "he came back" },
    ],
  },
  {
    segments: [
      { text: "and " },
      { text: "cleaned carpets for white folks", highlightGroup: 2, caesuraAfter: true },
      { text: "then moved his family into" },
    ],
  },
  {
    segments: [
      { text: "the same neighborhood as them", caesuraAfter: true },
      { text: "pops still remembers looking" },
    ],
  },
  {
    segments: [
      { text: "around", caesuraAfter: true },
      { text: "and seeing no one who looked like him", caesuraAfter: true },
      { text: "most days" },
    ],
  },
  {
    segments: [
      { text: "i look around and don't see anyone who looks", caesuraAfter: true },
      { text: "like me", caesuraAfter: true },
      { text: "most" },
    ],
  },
  {
    segments: [
      { text: "days i am still", caesuraAfter: true },
      { text: "told i am picking up after white folks", caesuraAfter: true },
      { text: "i am trying", highlightGroup: 3 },
    ],
  },
  {
    segments: [
      { text: "to disentangle my name from my grandfather's gun", highlightGroup: 3, caesuraAfter: true },
      { text: "i am trying" },
    ],
  },
  {
    segments: [
      { text: "to pick it up", caesuraAfter: true },
      { text: "off the carpet and place it", caesuraAfter: true },
      { text: "back where it belongs" },
    ],
  },
];

export interface PassedDownCouplet {
  lines: PoemSegment[][];
}

export const PASSED_DOWN_COUPLETS: PassedDownCouplet[] = [
  {
    lines: [
      [{ text: "Sometimes I forget there are freckles" }],
      [{ text: "on my face. It’s the sort of thing where" }],
    ],
  },
  {
    lines: [
      [{ text: "I’m not always proud of my skin" }],
      [{ text: "for being light enough to illuminate the patches" }],
    ],
  },
  {
    lines: [
      [{ text: "of darkness that emerge from beneath it." }],
      [{ text: "A colony of inconsistent color", highlightGroup: 1 }],
    ],
  },
  {
    lines: [
      [{ text: "spread out across this countenance. " }, { text: "The remnants", highlightGroup: 2 }],
      [{ text: "of colonialism in this double-helix", highlightGroup: 2 }],
    ],
  },
  {
    lines: [
      [
        { text: "of a body.", highlightGroup: 2 },
        { text: " When I was younger I was " },
        { text: "ashamed", highlightGroup: 3 },
      ],
      [{ text: "of my mother for the heirloom", highlightGroup: 3 }],
    ],
  },
  {
    lines: [
      [{ text: "of her cheeks", highlightGroup: 3 }, { text: ", always wondering why she" }],
      [{ text: "couldn’t just keep them to herself." }],
    ],
  },
];

export type EvidenceTopicId = "thesis" | "shame" | "allegory" | "form" | "synthesis";

export interface AnalysisSection {
  id: EvidenceTopicId;
  title: string;
  author: string;
  body: string;
}

export const EVIDENCE_SECTIONS: AnalysisSection[] = [
  {
    id: "thesis",
    title: "Overarching Comparative Thesis",
    author: "Sultan",
    body: 'Across "a lineage" and "Passed Down", Clint Smith interrogates how Black identity is forged by unchosen historical forces, demonstrating that generational trauma persists long after its originating violence subsides. Both poems inhabit the tension between familial reverence and resentment toward ancestral burdens, yet they anchor inheritance in sharply contrasting sites. In "a lineage", history manifests through external social markers of wartime service, racialized labor, and patronymic lineage, whereas "Passed Down" inscribes that same history onto the speaker\'s own skin and genetic code. Read comparatively, the two poems establish that inherited oppression operates concurrently across public institutions and human anatomy, compelling the speaker to negotiate how decisively the past authors his present selfhood.',
  },
  {
    id: "shame",
    title: "Core Idea 1: Inherited Shame and Familial Burden",
    author: "Mohammad",
    body: 'In both "a lineage" and "Passed Down", Smith examines the quiet shame arising from painful ancestral legacies, yet "a lineage" externalizes this burden as a physical weapon to resist while "Passed Down" internalizes it as an unrefusable maternal bequest. In "a lineage", Smith builds recurring symbolism around the grandfather\'s firearm, which "left his hand" yet never "left him", culminating in the declaration "i am trying to disentangle my name from my grandfather\'s gun". The tactile verb "disentangle" signals that the speaker cannot merely discard this history, as his own name and identity remain intricately knotted within cycles of racialized violence. Conversely, "Passed Down" pivots to incisive situational irony when the speaker confesses feeling "ashamed of my mother for the heirloom of her cheeks", subverting a noun traditionally associated with wealth and pride into a source of childhood alienation. Placed in dialogue, the recurring weapon and the ironic heirloom reveal how generational shame traps the speaker between devotion to family and recoil from the histories attached to them.',
  },
  {
    id: "allegory",
    title: "Core Idea 2: Political Allegory vs. Corporeal Colonialism",
    author: "Joud",
    body: 'Both poems mobilize allegory to trace the generational endurance of systemic racism and empire, though "a lineage" tracks that endurance through civic betrayal and segregated labor while "Passed Down" maps it onto the speaker\'s own biology. In "a lineage", Smith constructs stark structural juxtaposition between the grandfather fighting "a war for his country against a place he couldn\'t pronounce" and his homecoming, where he "cleaned carpets for white folks". This contrast operates as a political allegory exposing a society that exploits Black citizens as instruments of state violence while withholding domestic dignity, a hierarchy confirmed in the present tense when the speaker is "still told i am picking up after white folks". In "Passed Down", Smith transforms anatomy itself into allegory through an extended colonial and biological metaphor, designating his freckles "A colony of inconsistent color" and "The remnants of colonialism in this double-helix of a body". Pairing civic disillusionment in "a lineage" with genetic permanence in "Passed Down", Smith argues that systemic oppression dictates both how society positions an individual and how that individual confronts himself in the mirror.',
  },
  {
    id: "form",
    title: "Core Idea 3: Active Agency vs. Inescapable Permanence Through Form",
    author: "Elijah",
    body: 'Although both poems chronicle an ongoing negotiation with ancestry, their formal architectures generate opposing tonal resolutions, with "a lineage" striving toward active agency and "Passed Down" settling into reflective corporeal permanence. In "a lineage", Smith employs unpunctuated lowercase orthography fractured by wide internal caesuras across every line, visually enacting a splintered, tangled memory that resists neat containment. Yet the resolute anaphora of "i am trying" in the closing lines ("i am trying to pick it up off the carpet and place it back where it belongs") introduces kinetic agency, suggesting the speaker can consciously confront and reposition his family\'s burden. In contrast, "Passed Down" adopts tightly governed enjambed couplets whose syntax spills relentlessly across stanza breaks, notably "patches / of darkness" and "double-helix / of a body", formally mimicking how colonial history bleeds across generations. Moving through a subtle temporal shift from present detachment ("Sometimes I forget") to childhood vulnerability ("When I was younger"), "Passed Down" leaves the speaker not with an object he can set aside, but with quiet self-awareness toward an inheritance that can be reexamined even when it cannot be erased.',
  },
  {
    id: "synthesis",
    title: "Closing Synthesis",
    author: "Sultan",
    body: 'Read together, "a lineage" and "Passed Down" affirm that inheritance is never neutral within Counting Descent. Whether transmitted through a grandfather\'s patronymic and firearm or encoded across a mother\'s freckles and double-helix, the past continually interrupts the present. By tracing a trajectory from the outward effort to "disentangle" political history in "a lineage" to the intimate reckoning with "remnants of colonialism" in "Passed Down", Smith contends that authentic self-knowledge demands confronting the histories embedded in both society and the self.',
  },
];

export interface MatrixRow {
  coreIdea: string;
  lineage: string;
  passedDown: string;
  comparison: string;
}

export const COMPARATIVE_MATRIX: MatrixRow[] = [
  {
    coreIdea: "1. Inherited Shame & Familial Burden",
    lineage:
      'Repeated Symbolism & Diction: "disentangle my name from my grandfather\'s gun"',
    passedDown:
      'Situational Irony & Symbolism: "ashamed of my mother for the heirloom of her cheeks"',
    comparison:
      'The tactile verb "disentangle" frames identity as actively knotted in inherited violence, whereas ironic "heirloom" recasts an intimate physical trait as unwanted colonial legacy.',
  },
  {
    coreIdea: "2. Political vs. Corporeal Allegory",
    lineage:
      'Political Allegory & Juxtaposition: "fought a war for his country" vs. "cleaned carpets for white folks"',
    passedDown:
      'Extended Colonial & Biological Metaphor: "A colony of inconsistent color" / "remnants of colonialism in this double-helix"',
    comparison:
      '"a lineage" indicts external civic betrayal and enduring labor hierarchies, while "Passed Down" relocates imperial conquest inside DNA, proving oppression operates both socially and anatomically.',
  },
  {
    coreIdea: "3. Agency vs. Permanence Through Form",
    lineage:
      'Lowercase Orthography, Caesura & Anaphora: "i am trying... place it back where it belongs"',
    passedDown:
      'Enjambed Couplets & Temporal Shift: "patches / of darkness", "Sometimes I forget" to "When I was younger"',
    comparison:
      'Fractured spacing paired with insistent anaphora asserts active agency to reposition the past in "a lineage", whereas bleeding couplets in "Passed Down" resolve in quiet bodily permanence.',
  },
];

export const THESIS_WORDS: { word: string; tone?: "gold" | "orange" }[] = [
  { word: "Across" },
  { word: "both" },
  { word: "poems," },
  { word: "Clint" },
  { word: "Smith" },
  { word: "interrogates" },
  { word: "unchosen" },
  { word: "Black" },
  { word: "histories," },
  { word: "locating" },
  { word: "generational" },
  { word: "trauma" },
  { word: "in" },
  { word: "external", tone: "gold" },
  { word: "lineage", tone: "gold" },
  { word: "(a" },
  { word: "name," },
  { word: "a" },
  { word: "war," },
  { word: "a" },
  { word: "gun)", tone: "orange" },
  { word: "and" },
  { word: "biological", tone: "gold" },
  { word: "permanence", tone: "gold" },
  { word: "(skin," },
  { word: "freckles," },
  { word: "DNA).", tone: "orange" },
];
