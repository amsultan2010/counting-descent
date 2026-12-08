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
  { index: 4, roman: "IV", id: "chapter-shame-lineage", label: 'Core Idea I · "a lineage"' },
  { index: 5, roman: "V", id: "chapter-shame-passed", label: 'Core Idea I · "Passed Down"' },
  { index: 6, roman: "VI", id: "chapter-allegory-lineage", label: 'Core Idea II · "a lineage"' },
  { index: 7, roman: "VII", id: "chapter-allegory-passed", label: 'Core Idea II · "Passed Down"' },
  { index: 8, roman: "VIII", id: "chapter-form-lineage", label: 'Core Idea III · "a lineage"' },
  { index: 9, roman: "IX", id: "chapter-form-passed", label: 'Core Idea III · "Passed Down"' },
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
    title: "Overarching Intro Thesis",
    author: "Sultan",
    body: 'Across "a lineage" and "Passed Down", Clint Smith explores how Black identity is shaped by histories the speaker never chose. Both poems focus on the tension between loving family and feeling weighed down by what past generations leave behind, yet they place that inheritance in two different spaces. In "a lineage", history shows up through outside markers like a shared name, war, a gun, and segregated labor. In "Passed Down", that same history is written directly into the speaker\'s skin, freckles, and DNA. Comparing both poems across every core idea shows that inherited trauma works both socially and physically, forcing the speaker to figure out what he can push back against and what stays with him permanently.',
  },
  {
    id: "shame",
    title: "Core Idea 1: Inherited Shame and Family Identity",
    author: "Mohammad",
    body: 'Both "a lineage" and "Passed Down" show the shame and tension of inheriting a painful family history, though "a lineage" treats it as an external burden to untangle while "Passed Down" treats it as a physical trait from a parent that cannot be rejected. In "a lineage", Smith opens with chain repetition of naming ("named after my father / who was named after his father"), immediately tying the speaker\'s identity to his grandfather\'s life. He then builds repeated symbolism around "the gun", noting that it "left his hand" but "never left him", turning the weapon into lasting generational trauma. By the end, the loaded verb "disentangle" ("disentangle my name from my grandfather\'s gun") shows that his identity is tightly knotted into inherited violence. In "Passed Down", Smith uses sharp situational irony when the speaker admits being "ashamed of my mother for the heirloom of her cheeks", flipping a word usually tied to pride into childhood embarrassment. That feeling deepens through blunt, confessional diction ("not always proud of my skin", "ashamed") and a wistful indirect question ("always wondering why she couldn\'t just keep them to herself"), showing a child\'s wish to give back a trait he cannot remove.',
  },
  {
    id: "allegory",
    title: "Core Idea 2: Systemic Racism and Colonialism in Society vs. Biology",
    author: "Joud",
    body: 'Both poems expose how systemic racism and colonialism survive across generations, but "a lineage" tracks that survival in public life and labor while "Passed Down" traces it inside the speaker\'s own body. In "a lineage", Smith uses sharp juxtaposition and political allegory, pairing the grandfather fighting "a war for his country" with coming home to "cleaned carpets for white folks", exposing a system that uses Black citizens abroad and denies them dignity at home. Smith then uses generational parallelism ("seeing no one who looked like him" echoed by "don\'t see anyone who looks like me") to prove that racial isolation never faded. Finally, the present-tense phrase "still told i am picking up after white folks" uses double meaning to shift from literal carpet cleaning to ongoing social labor today. In "Passed Down", Smith turns the body into evidence through an extended colonial metaphor ("A colony of inconsistent color", "The remnants of colonialism"), reinforced by biological imagery ("this double-helix of a body") that places history inside his genetics. He pairs this with light-and-dark visual contrast ("light enough to illuminate the patches of darkness that emerge from beneath it"), showing colorism and colonial history visibly rising through his skin.',
  },
  {
    id: "form",
    title: "Core Idea 3: Poetic Form and Tone (Active Agency vs. Quiet Permanence)",
    author: "Elijah",
    body: 'Even though both poems deal with history that lingers, their poetic forms create opposite endings: active effort in "a lineage" versus quiet, lasting reflection in "Passed Down". In "a lineage", Smith writes entirely in lowercase with zero punctuation, removing sentence boundaries so three generations blur together without closure. Across every line, wide internal gaps (caesuras) such as "the gun left his hand but i don\'t think it ever left him" visually mimic hesitation and tangled memory. Yet the anaphora of "i am trying" in the closing lines ("i am trying to pick it up off the carpet and place it back where it belongs") introduces active agency, showing the speaker pushing to confront and reposition the burden. In "Passed Down", Smith uses enjambed couplets where sentences spill across stanza breaks ("patches / of darkness", "double-helix / of a body"), mirroring how history bleeds unavoidably across generations. A clear time and tone shift from present ("Sometimes I forget") to past ("When I was younger") creates calm self-awareness, while contrasting casual phrasing ("Sometimes I forget") against heavy formal diction ("countenance", "colonialism") proves that massive history sits quietly inside everyday life.',
  },
  {
    id: "synthesis",
    title: "Closing Synthesis",
    author: "Sultan",
    body: 'Taken together, "a lineage" and "Passed Down" prove that inheritance is never neutral in Counting Descent. Comparing both poems across family shame, systemic oppression, and poetic form shows how history operates on two fronts at once: outside in society and inside the body. Moving from the active effort to "disentangle" a grandfather\'s gun to the quiet awareness of "remnants of colonialism" in his own DNA, Smith shows that owning your identity means confronting both the history around you and the history within you.',
  },
];

export interface MatrixRow {
  coreIdea: string;
  lineage: string[];
  passedDown: string[];
  comparison: string;
}

export const COMPARATIVE_MATRIX: MatrixRow[] = [
  {
    coreIdea: "1. Inherited Shame & Family Identity",
    lineage: [
      '1. Chain repetition of naming: "named after my father / who was named after his father"',
      '2. Repeated symbolism (gun): "the gun left his hand / but i don\'t think it ever left him"',
      '3. Loaded verb diction: "disentangle my name from my grandfather\'s gun"',
    ],
    passedDown: [
      '4. Situational irony: "ashamed of my mother for the heirloom of her cheeks"',
      '5. Confessional diction: "not always proud of my skin" / "ashamed"',
      '6. Wistful indirect question: "wondering why she couldn\'t just keep them to herself"',
    ],
    comparison:
      "External weapon knotted into a family name vs. an intimate physical trait from a parent that cannot be refused.",
  },
  {
    coreIdea: "2. Systemic Racism & Colonialism",
    lineage: [
      '7. Juxtaposition & political allegory: "fought a war for his country" vs. "cleaned carpets for white folks"',
      '8. Generational parallelism: "no one who looked like him" \u2192 "anyone who looks like me"',
      '9. Present-tense double meaning: "still told i am picking up after white folks"',
    ],
    passedDown: [
      '10. Extended colonial metaphor: "A colony of inconsistent color" / "remnants of colonialism"',
      '11. Biological / DNA imagery: "this double-helix of a body"',
      '12. Light/dark visual contrast: "light enough to illuminate the patches of darkness"',
    ],
    comparison:
      "Public betrayal and ongoing social hierarchy vs. colonial history encoded visibly into genetics and skin.",
  },
  {
    coreIdea: "3. Poetic Form & Tone",
    lineage: [
      "13. Lowercase & zero punctuation: unbroken block blurs generations together",
      "14. Wide internal gaps (caesuras): visual pauses mirror tangled, fractured memory",
      '15. Anaphora & active ending: "i am trying... place it back where it belongs"',
    ],
    passedDown: [
      '16. Enjambed couplets: "patches / of darkness", "double-helix / of a body"',
      '17. Time & tone shift: "Sometimes I forget" (now) \u2192 "When I was younger" (past)',
      '18. Casual vs. formal diction: "Sometimes I forget" vs. "countenance", "colonialism"',
    ],
    comparison:
      "Fractured form fighting for active control vs. spilling couplets settling into quiet bodily permanence.",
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
