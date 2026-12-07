export interface ChapterMeta {
  index: number;
  roman: string;
  id: string;
  label: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { index: 1, roman: "I", id: "chapter-hero", label: "Counting Descent" },
  { index: 2, roman: "II", id: "chapter-thesis", label: "Overarching Thesis" },
  { index: 3, roman: "III", id: "chapter-poems", label: "The Two Poems" },
  { index: 4, roman: "IV", id: "chapter-shame-lineage", label: "Inherited Shame: a lineage" },
  { index: 5, roman: "V", id: "chapter-shame-passed", label: "Inherited Shame: Passed Down" },
  { index: 6, roman: "VI", id: "chapter-allegory-lineage", label: "Political Betrayal" },
  { index: 7, roman: "VII", id: "chapter-allegory-passed", label: "Bodily Colonialism" },
  { index: 8, roman: "VIII", id: "chapter-form-lineage", label: "Form & Agency" },
  { index: 9, roman: "IX", id: "chapter-form-passed", label: "Form & Permanence" },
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

export interface AnalysisSection {
  title: string;
  author: string;
  body: string;
}

export const EVIDENCE_SECTIONS: AnalysisSection[] = [
  {
    title: "Overarching Intro Thesis",
    author: "Sultan",
    body: 'Across "a lineage" and "Passed Down", Clint Smith explores how Black identity is shaped by histories that the speaker never chose, showing how generational trauma lingers long after the original events have ended. Both poems center on the tension between honoring family and feeling burdened by what ancestors leave behind, yet they locate that inheritance in two different places. In "a lineage", history appears through external markers of war, labor, and a shared family name, while in "Passed Down", that same history is written directly into the speaker\'s skin and DNA. Comparing the two poems reveals that inherited trauma operates both socially and physically, forcing the speaker to negotiate how much of the past defines who he is today.',
  },
  {
    title: "Core Idea 1: Inherited Shame and the Weight of Family History",
    author: "Mohammad",
    body: 'In both "a lineage" and "Passed Down", Clint Smith explores the shame and disappointment that come from inheriting a painful family history, although "a lineage" frames this burden as an external object to fight against while "Passed Down" frames it as an inescapable gift from a parent. In "a lineage", Smith uses repeated symbolism around the grandfather\'s gun, which "left his hand" yet never "left him", culminating in the line "i am trying to disentangle my name from my grandfather\'s gun". The verb "disentangle" shows that the speaker cannot simply drop this legacy, since his own identity is knotted into his family\'s history of violence and racial struggle. In "Passed Down", Smith shifts to sharp irony when the speaker recalls being "ashamed of my mother for the heirloom of her cheeks", twisting a word usually reserved for wealth or pride into a source of childhood discomfort. Placed side by side, the repeated gun and the ironic heirloom show how generational shame traps the speaker between loving his family and resenting the history attached to them.',
  },
  {
    title: "Core Idea 2: Political Betrayal vs. Bodily Colonialism",
    author: "Joud",
    body: 'Both poems use allegory to expose how systemic racism and colonialism survive across generations, but "a lineage" tracks that survival through wartime betrayal and segregated labor while "Passed Down" traces it inside the speaker\'s own biology. In "a lineage", Smith juxtaposes the grandfather fighting "a war for his country against a place he couldn\'t pronounce" with his return home, where he "cleaned carpets for white folks", creating a political allegory for a society that uses Black citizens as instruments and leaves them with nothing in return. Even in the present, the speaker is "still told i am picking up after white folks", showing that the social hierarchy of his grandfather\'s era never disappeared. In "Passed Down", Smith turns the body itself into an allegory through an extended colonial metaphor, calling his freckles "A colony of inconsistent color" and "The remnants of colonialism in this double-helix of a body". By pairing political disillusionment in "a lineage" with genetic permanence in "Passed Down", Smith shows that systemic oppression shapes both how society treats a person and how that person sees themselves in the mirror.',
  },
  {
    title: "Core Idea 3: Active Agency vs. Inescapable Permanence Through Form",
    author: "Elijah",
    body: 'While both poems capture an ongoing struggle with lineage, their poetic forms create opposite emotional effects, with "a lineage" pushing toward active resistance and "Passed Down" settling into quieter, bodily permanence. In "a lineage", Smith writes entirely in lowercase without punctuation and inserts wide internal caesuras across every line, visually mimicking a fractured and tangled memory that refuses to stay neatly separated. However, the anaphora of "i am trying" in the closing lines ("i am trying to pick it up off the carpet and place it back where it belongs") introduces active agency, suggesting the speaker believes he can confront and reposition his family\'s burden. In "Passed Down", Smith uses tightly controlled enjambed couplets where phrases spill over stanza breaks, such as "patches / of darkness" and "double-helix / of a body", mirroring how colonial history bleeds unavoidably across generations. Opening with "Sometimes I forget" before shifting to "When I was younger", "Passed Down" leaves the speaker with a quieter self-awareness rather than a physical object he can set back down, proving that some inheritances can be reexamined even when they cannot be erased.',
  },
  {
    title: "Closing Synthesis",
    author: "Sultan",
    body: 'Taken together, "a lineage" and "Passed Down" demonstrate that inheritance is never neutral in Counting Descent. Whether carried through a grandfather\'s name and gun or etched across a mother\'s freckles and DNA, the past continuously interrupts the present. By moving from the external struggle to "disentangle" history in "a lineage" to the intimate acceptance of "remnants of colonialism" in "Passed Down", Smith suggests that understanding one\'s identity requires confronting the histories embedded in both society and the self.',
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
    coreIdea: "1. Inherited Shame & Family Burden",
    lineage:
      'Repeated Symbolism & Diction: "disentangle my name from my grandfather\'s gun"',
    passedDown:
      'Irony & Symbolism: "ashamed of my mother for the heirloom of her cheeks"',
    comparison:
      '"disentangle" conveys active entrapment in inherited violence, while "heirloom" ironically turns an intimate physical trait into unwanted legacy.',
  },
  {
    coreIdea: "2. Political vs. Physical Allegory",
    lineage:
      'Political Allegory & Juxtaposition: "fought a war for his country" vs. "cleaned carpets for white folks"',
    passedDown:
      'Extended Colonial & Biological Metaphor: "A colony of inconsistent color" / "remnants of colonialism in this double-helix"',
    comparison:
      '"a lineage" exposes external institutional betrayal and labor hierarchies; "Passed Down" internalizes colonialism into DNA, proving oppression operates both socially and physically.',
  },
  {
    coreIdea: "3. Agency vs. Permanence (Form)",
    lineage:
      'Lowercase, Wide Caesuras & Anaphora: "i am trying... place it back where it belongs"',
    passedDown:
      'Enjambed Couplets & Reflective Shift: "patches / of darkness", "Sometimes I forget" to "When I was younger"',
    comparison:
      '"a lineage" fractures syntax yet fights for agency to reposition the past; "Passed Down" lets history spill across couplets into quiet bodily permanence.',
  },
];

export const THESIS_WORDS: { word: string; tone?: "gold" | "orange" }[] = [
  { word: "Both" },
  { word: "poems" },
  { word: "confront" },
  { word: "histories" },
  { word: "the" },
  { word: "speaker" },
  { word: "never" },
  { word: "chose," },
  { word: "with" },
  { word: "one" },
  { word: "carried" },
  { word: "through" },
  { word: "external", tone: "gold" },
  { word: "lineage", tone: "gold" },
  { word: "(a" },
  { word: "name," },
  { word: "a" },
  { word: "war," },
  { word: "a" },
  { word: "gun)", tone: "orange" },
  { word: "and" },
  { word: "the" },
  { word: "other" },
  { word: "written" },
  { word: "into" },
  { word: "biology", tone: "gold" },
  { word: "itself", tone: "gold" },
  { word: "(skin," },
  { word: "freckles," },
  { word: "DNA).", tone: "orange" },
];
