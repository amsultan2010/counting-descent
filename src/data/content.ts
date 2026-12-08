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
    body: 'Across "a lineage" and "Passed Down", Clint Smith examines how Black identity is shaped by histories the speaker never chose, showing that generational trauma lasts long after the original violence ends. Both poems sit in the tension between respect for family and resentment toward what ancestors leave behind, yet they place that inheritance in very different locations. In "a lineage", history shows up through external social markers: wartime service, segregated labor, and a shared patronymic. In "Passed Down", that same history becomes corporeal, written straight onto the speaker\'s skin and DNA. Taken together, the two poems argue that inherited oppression operates across both public institutions and human biology, forcing the speaker to decide how much of the past gets to define him now.',
  },
  {
    id: "shame",
    title: "Core Idea 1: Inherited Shame and Familial Burden",
    author: "Mohammad",
    body: 'Both poems deal with the quiet shame that comes from a painful family history, though "a lineage" treats that burden as an external weapon to push back against while "Passed Down" treats it as a physical inheritance from a parent that cannot be refused. In "a lineage", Smith builds recurring symbolism around the grandfather\'s gun, which "left his hand" yet never "left him", before closing on the line "i am trying to disentangle my name from my grandfather\'s gun". The physical verb "disentangle" matters because the speaker cannot simply walk away from this legacy; his patronymic literally knots his identity into his grandfather\'s trauma. "Passed Down" takes a sharper turn into situational irony when the speaker remembers being "ashamed of my mother for the heirloom of her cheeks". An heirloom usually carries pride and family wealth, so applying it to unwanted freckles turns an intimate gift from his mother into a source of childhood discomfort. Next to each other, the gun and the ironic heirloom show how generational shame traps the speaker between loving his family and recoiling from the history tied to them.',
  },
  {
    id: "allegory",
    title: "Core Idea 2: Political Allegory vs. Corporeal Colonialism",
    author: "Joud",
    body: 'Both poems use allegory to trace how systemic racism and empire survive across generations, except "a lineage" tracks that survival through civic betrayal and labor while "Passed Down" maps it onto the speaker\'s own body. In "a lineage", Smith puts two moments right next to each other through stark juxtaposition: the grandfather fights "a war for his country against a place he couldn\'t pronounce", then comes home and "cleaned carpets for white folks". That contrast works as a political allegory for a society that uses Black citizens in war while withholding basic dignity at home. Switching to the present tense when the speaker is "still told i am picking up after white folks" confirms that the same racial hierarchy is still intact. In "Passed Down", Smith turns anatomy itself into allegory through an extended colonial and biological metaphor, calling his freckles "A colony of inconsistent color" and "The remnants of colonialism in this double-helix of a body". Pairing civic betrayal in "a lineage" with genetic permanence in "Passed Down" shows that systemic oppression controls both how society treats an individual and how that individual confronts himself in the mirror.',
  },
  {
    id: "form",
    title: "Core Idea 3: Active Agency vs. Inescapable Permanence Through Form",
    author: "Elijah",
    body: 'Even though both poems follow an ongoing struggle with ancestry, their formal choices produce opposite emotional endings. In "a lineage", Smith strips out capital letters and punctuation and splits every line with wide internal caesuras. That fractured orthography looks like a tangled memory that refuses to stay neatly contained. Yet the anaphora of "i am trying" in the final lines ("i am trying to pick it up off the carpet and place it back where it belongs") brings active agency back into the poem, suggesting the speaker can confront his family\'s history and set it back down. "Passed Down" moves in the opposite direction through tightly controlled enjambed couplets whose sentences spill across stanza breaks, like "patches / of darkness" and "double-helix / of a body". Just as the syntax refuses to stop at the line break, colonial history bleeds across generations. A subtle temporal shift from present detachment ("Sometimes I forget") back to childhood ("When I was younger") leaves the speaker with quiet self-awareness toward a corporeal inheritance he can reexamine even when he cannot erase it.',
  },
  {
    id: "synthesis",
    title: "Closing Synthesis",
    author: "Sultan",
    body: 'Read together, "a lineage" and "Passed Down" prove that inheritance is never neutral in Counting Descent. Whether passed on through a grandfather\'s patronymic and firearm or written across a mother\'s cheeks and double-helix, the past keeps interrupting the present. Moving from the active effort to "disentangle" external history in "a lineage" to the quiet reckoning with "remnants of colonialism" in "Passed Down", Smith suggests that real self-knowledge means facing the histories embedded in both society and the self.',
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
