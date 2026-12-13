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
  { index: 4, roman: "IV", id: "chapter-core-1", label: "Core Idea I" },
  { index: 5, roman: "V", id: "chapter-core-2", label: "Core Idea II" },
  { index: 6, roman: "VI", id: "chapter-core-3", label: "Core Idea III" },
  { index: 7, roman: "VII", id: "chapter-synthesis", label: "Closing Synthesis" },
];

export interface PoemSegment {
  text: string;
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
      { text: "the gun" },
    ],
  },
  {
    segments: [
      { text: "left his hand", caesuraAfter: true },
      { text: "but i don't think it ever left him", caesuraAfter: true },
      { text: "he came back" },
    ],
  },
  {
    segments: [
      { text: "and cleaned carpets for white folks", caesuraAfter: true },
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
      { text: "i look around", caesuraAfter: true },
      { text: "and don't see anyone who looks like me", caesuraAfter: true },
      { text: "most" },
    ],
  },
  {
    segments: [
      { text: "days", caesuraAfter: true },
      { text: "i am still told i am picking up after white folks", caesuraAfter: true },
      { text: "i am trying" },
    ],
  },
  {
    segments: [
      { text: "to disentangle my name from my grandfather's gun", caesuraAfter: true },
      { text: "i am trying" },
    ],
  },
  {
    segments: [
      { text: "to pick it up off the carpet", caesuraAfter: true },
      { text: "and place it back where it belongs" },
    ],
  },
];

export interface PassedDownCouplet {
  lines: [string, string];
}

export const PASSED_DOWN_COUPLETS: PassedDownCouplet[] = [
  {
    lines: [
      "Sometimes I forget there are freckles",
      "on my face. It\u2019s the sort of thing where",
    ],
  },
  {
    lines: [
      "I\u2019m not always proud of my skin",
      "for being light enough to illuminate the patches",
    ],
  },
  {
    lines: [
      "of darkness that emerge from beneath it.",
      "A colony of inconsistent color",
    ],
  },
  {
    lines: [
      "spread out across this countenance. The remnants",
      "of colonialism in this double-helix",
    ],
  },
  {
    lines: [
      "of a body. When I was younger I was ashamed",
      "of my mother for the heirloom",
    ],
  },
  {
    lines: [
      "of her cheeks, always wondering why she",
      "couldn\u2019t just keep them to herself.",
    ],
  },
];

export type EvidenceTopicId = "thesis" | "shame" | "allegory" | "form" | "synthesis";

export interface TechniqueItem {
  number: number;
  name: string;
  quote: string;
  effect: string;
}

export interface ComparativeSpreadData {
  id: string;
  chapterIndex: 4 | 5 | 6;
  roman: "IV" | "V" | "VI";
  scrollKey: "s4" | "s5" | "s6";
  evidenceTopic: EvidenceTopicId;
  eyebrow: string;
  title: string;
  topicSentence: string;
  lineageTechniques: [TechniqueItem, TechniqueItem, TechniqueItem];
  passedDownTechniques: [TechniqueItem, TechniqueItem, TechniqueItem];
  takeaway: string;
}

export const COMPARATIVE_SPREADS: ComparativeSpreadData[] = [
  {
    id: "chapter-core-1",
    chapterIndex: 4,
    roman: "IV",
    scrollKey: "s4",
    evidenceTopic: "shame",
    eyebrow: "Core Idea I \u00b7 Similarity with Divergence \u00b7 Mohammad",
    title: "Familial Devotion vs. Internalized Shame",
    topicSentence:
      'Both poems dramatize the conflict between familial intimacy and resentment toward an unchosen legacy, yet "a lineage" externalizes that burden as a martial object knotted into a name, whereas "Passed Down" internalizes it as a maternal trait etched onto the speaker\'s skin.',
    lineageTechniques: [
      {
        number: 1,
        name: "Repetition",
        quote: '"i was named after my father who was named after his father"',
        effect:
          "Chaining three generations into one clause removes personal choice from the opening line, setting a solemn, fateful tone.",
      },
      {
        number: 2,
        name: "Symbolism",
        quote: '"the gun left his hand / but i don\'t think it ever left him"',
        effect:
          "Contrasting physical release with psychological permanence turns the rifle into lasting generational trauma, creating a haunted, lingering atmosphere.",
      },
      {
        number: 3,
        name: "Metaphor",
        quote: '"i am trying to disentangle my name from my grandfather\'s gun"',
        effect:
          "Depicting identity as physically knotted into inherited violence evokes a strained, conflicted tone showing love and trauma cannot be cleanly separated.",
      },
    ],
    passedDownTechniques: [
      {
        number: 4,
        name: "Irony",
        quote: '"ashamed of my mother for the heirloom / of her cheeks"',
        effect:
          'Flipping "heirloom" from cherished family pride into childhood embarrassment creates a poignant, bitter-sweet tone showing how racialized beauty standards corrupt maternal affection.',
      },
      {
        number: 5,
        name: "Emotive Diction",
        quote: '"I\'m not always proud of my skin" / "When I was younger I was ashamed"',
        effect:
          "Blunt, honest word choice strips away distance, cultivating an intimate, vulnerable atmosphere around internalized colorism.",
      },
      {
        number: 6,
        name: "Internal Monologue",
        quote: '"always wondering why she / couldn\'t just keep them to herself"',
        effect:
          "Closing on a quiet, unresolved private thought conveys childlike resignation over a maternal genetic trait that cannot be handed back.",
      },
    ],
    takeaway:
      "External martial trauma knotted into a paternal name vs. an intimate maternal trait inscribed onto the skin that cannot be refused.",
  },
  {
    id: "chapter-core-2",
    chapterIndex: 5,
    roman: "V",
    scrollKey: "s5",
    evidenceTopic: "allegory",
    eyebrow: "Core Idea II \u00b7 Similarity Across Spheres \u00b7 Joud",
    title: "Institutional vs. Biological Persistence of Racial Hierarchy",
    topicSentence:
      'Both poems expose how systemic racism and colonialism endure across generations, yet "a lineage" tracks that hierarchy through public institutions and labor, whereas "Passed Down" maps imperial violence directly onto the speaker\'s face and genetics.',
    lineageTechniques: [
      {
        number: 7,
        name: "Juxtaposition",
        quote:
          '"fought a war for his country against a place he couldn\'t pronounce" vs. "cleaned carpets for white folks"',
        effect:
          "Placing military sacrifice beside domestic servitude exposes national hypocrisy, generating an indignant, critical tone.",
      },
      {
        number: 8,
        name: "Parallelism",
        quote:
          '"seeing no one who looked like him" echoed by "don\'t see anyone who looks like me"',
        effect:
          "Repeating identical sentence structure across generations collapses historical distance, creating a weary, claustrophobic atmosphere proving racial isolation persists unchanged.",
      },
      {
        number: 9,
        name: "Idiom & Tense Shift",
        quote: '"most days i am still told i am picking up after white folks"',
        effect:
          'Shifting into present tense pivots "picking up after" from literal carpet cleaning to ongoing social labor, confronting the reader with an unresolved racial hierarchy.',
      },
    ],
    passedDownTechniques: [
      {
        number: 10,
        name: "Extended Metaphor",
        quote:
          '"A colony of inconsistent color / spread out across this countenance. The remnants / of colonialism"',
        effect:
          "Comparing his face and freckles to colonized territory (reinforced by harsh C-alliteration) turns the speaker's own body into political evidence of empire.",
      },
      {
        number: 11,
        name: "Scientific Imagery",
        quote: '"The remnants of colonialism in this double-helix / of a body"',
        effect:
          "Fusing imperial history with molecular biology shifts the tone from casual observation to sobering revelation, proving colonial history is encoded within human genetics.",
      },
      {
        number: 12,
        name: "Visual Imagery (Light & Dark Contrast)",
        quote:
          '"light enough to illuminate the patches / of darkness that emerge from beneath it"',
        effect:
          "Turning lighter complexion into an unwilling spotlight exposes colorism and mixed-race history visibly rising through his skin.",
      },
    ],
    takeaway:
      "Public institutional betrayal and ongoing labor hierarchy vs. colonial violence audibly and visibly encoded into complexion and DNA.",
  },
  {
    id: "chapter-core-3",
    chapterIndex: 6,
    roman: "VI",
    scrollKey: "s6",
    evidenceTopic: "form",
    eyebrow: "Core Idea III \u00b7 Divergence in Agency & Resolution \u00b7 Elijah",
    title: "Active Confrontation vs. Quiet Permanence",
    topicSentence:
      'Although both poems acknowledge that history intrudes upon the present, their formal architecture produces opposite resolutions: "a lineage" uses fractured syntax and insistent repetition to claim active agency, whereas "Passed Down" uses spilling couplets and reflective framing to settle into quiet, inescapable awareness.',
    lineageTechniques: [
      {
        number: 13,
        name: "Form & Punctuation",
        quote:
          '"i was named..." through "...place it back where it belongs" (all lowercase, zero punctuation)',
        effect:
          'Removing sentence boundaries merges three generations into one breathless block of memory while visually humbling the lowercase "i" beneath generational weight.',
      },
      {
        number: 14,
        name: "Caesura",
        quote: '"the gun   left his hand   but i don\'t think it ever left him"',
        effect:
          "Wide internal pauses force the reader to hesitate mid-line, visually enacting fractured memory and unspoken emotional weight between father and son.",
      },
      {
        number: 15,
        name: "Anaphora",
        quote:
          '"i am trying to disentangle..." / "i am trying to pick it up off the carpet and place it back where it belongs"',
        effect:
          'Repeating "i am trying" shifts the tone from haunted observation to resolute agency, suggesting the speaker can consciously confront and reposition the burden.',
      },
    ],
    passedDownTechniques: [
      {
        number: 16,
        name: "Enjambment",
        quote:
          '"patches / of darkness" \u00b7 "double-helix / of a body" \u00b7 "heirloom / of her cheeks"',
        effect:
          "Sentences overflowing neat two-line couplets create a fluid, inevitable cadence mirroring how genetics and colonial history bleed across generations.",
      },
      {
        number: 17,
        name: "Flashback & Tone Shift",
        quote:
          '"Sometimes I forget" (present) shifting to "When I was younger I was ashamed" (past)',
        effect:
          "Moving from mature present-tense awareness back to childhood shame establishes a calm, measured tone signaling emotional growth without escaping the body.",
      },
      {
        number: 18,
        name: "Colloquial vs. Formal Diction",
        quote:
          '"Sometimes I forget" / "It\'s the sort of thing" vs. "illuminate", "countenance", "colonialism"',
        effect:
          "Contrasting casual phrasing against formal vocabulary startles the reader out of ordinary self-consciousness, revealing how massive historical forces inhabit everyday reflection.",
      },
    ],
    takeaway:
      "Fractured syntax claiming active agency to set history down vs. spilling couplets settling into calm, inescapable bodily permanence.",
  },
];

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
    body: 'Across "a lineage" (p. 24) and "Passed Down" (p. 36), Clint Smith examines how Black identity is shaped by unchosen historical inheritances. Both poems confront the tension between familial devotion and resentment toward racialized history, yet Smith locates that inheritance in opposing spheres. In "a lineage", history manifests externally through family naming, military service, a grandfather\'s rifle, and segregated labor. In "Passed Down", that same history is inscribed internally upon the speaker\'s complexion, freckles, and DNA. Comparing both poems across familial shame, systemic hierarchy, and formal resolution reveals that historical trauma operates simultaneously in society and within the body, forcing the speaker to distinguish between burdens that can be actively repositioned and legacies that remain permanent.',
  },
  {
    id: "shame",
    title: "Core Idea I: Familial Devotion vs. Internalized Shame",
    author: "Mohammad",
    body: 'Both "a lineage" and "Passed Down" dramatize the conflict between familial intimacy and resentment toward an unchosen legacy, yet "a lineage" externalizes that burden as a martial object knotted into a family name, whereas "Passed Down" internalizes it as a maternal trait etched onto the speaker\'s skin. In "a lineage", Smith opens with repetition ("i was named after my father who was named after his father"), chaining three generations into one clause to remove personal choice from the opening line and set a solemn, fateful tone. He then uses symbolism around the grandfather\'s rifle ("the gun left his hand / but i don\'t think it ever left him"), contrasting physical release with psychological permanence to turn the weapon into lasting generational trauma and create a haunted, lingering atmosphere. Near the close, the metaphor of "disentangle" ("i am trying to disentangle my name from my grandfather\'s gun") depicts identity as physically knotted into inherited violence, evoking a strained, conflicted tone showing love and trauma cannot be cleanly separated. In "Passed Down", Smith shifts that conflict inward through irony when the speaker admits being "ashamed of my mother for the heirloom / of her cheeks", flipping "heirloom" from cherished family pride into childhood embarrassment and creating a poignant, bitter-sweet tone showing how racialized beauty standards corrupt maternal affection. Emotive diction ("I\'m not always proud of my skin", "When I was younger I was ashamed") strips away distance to cultivate an intimate, vulnerable atmosphere around internalized colorism, while internal monologue ("always wondering why she / couldn\'t just keep them to herself") closes on a quiet, unresolved private thought conveying childlike resignation over a maternal genetic trait that cannot be handed back.',
  },
  {
    id: "allegory",
    title: "Core Idea II: Institutional vs. Biological Persistence of Racial Hierarchy",
    author: "Joud",
    body: 'Both poems expose how systemic racism and colonialism endure across generations, yet "a lineage" traces that hierarchy through public institutions and labor, whereas "Passed Down" maps imperial violence directly onto the speaker\'s face and genetics. In "a lineage", Smith uses juxtaposition, placing the grandfather who "fought a war for his country against a place he couldn\'t pronounce" beside the man who "cleaned carpets for white folks", exposing national hypocrisy and generating an indignant, critical tone. Parallelism ("seeing no one who looked like him" echoed by "don\'t see anyone who looks like me") repeats identical sentence structure across generations to collapse historical distance, creating a weary, claustrophobic atmosphere proving racial isolation persists unchanged. Through an idiom and tense shift ("most days i am still told i am picking up after white folks"), shifting into present tense pivots "picking up after" from literal carpet cleaning to ongoing social labor, confronting the reader with an unresolved racial hierarchy. In "Passed Down", Smith develops an extended metaphor ("A colony of inconsistent color / spread out across this countenance. The remnants / of colonialism"), comparing his face and freckles to colonized territory (reinforced by harsh C-alliteration) to turn the speaker\'s own body into political evidence of empire. Pairing imperial history with scientific imagery ("The remnants of colonialism in this double-helix / of a body") shifts the tone from casual observation to sobering revelation, proving colonial history is encoded within human genetics, while visual imagery using light and dark contrast ("light enough to illuminate the patches / of darkness that emerge from beneath it") turns lighter complexion into an unwilling spotlight exposing colorism and mixed-race history visibly rising through his skin.',
  },
  {
    id: "form",
    title: "Core Idea III: Active Confrontation vs. Quiet Permanence",
    author: "Elijah",
    body: 'Although both poems acknowledge that history intrudes upon the present, their formal architecture produces opposite resolutions: active confrontation in "a lineage" versus quiet, inescapable awareness in "Passed Down". In "a lineage", Smith uses form and punctuation ("i was named..." through "...place it back where it belongs", written entirely in lowercase with zero punctuation) to remove sentence boundaries and merge three generations into one breathless block of memory while visually humbling the lowercase "i" beneath generational weight. Across every line, caesura ("the gun   left his hand   but i don\'t think it ever left him") introduces wide internal pauses that force the reader to hesitate mid-line, visually enacting fractured memory and unspoken emotional weight between father and son. However, closing anaphora ("i am trying to disentangle...", "i am trying to pick it up off the carpet and place it back where it belongs") repeats "i am trying" to shift the tone from haunted observation to resolute agency, suggesting the speaker can consciously confront and reposition the burden. In "Passed Down", Smith uses enjambment across neat two-line couplets ("patches / of darkness", "double-helix / of a body", "heirloom / of her cheeks"), creating a fluid, inevitable cadence mirroring how genetics and colonial history bleed across generations. A clear flashback and tone shift from present awareness ("Sometimes I forget") to past reflection ("When I was younger I was ashamed") establishes a calm, measured tone signaling emotional growth without escaping the body, while contrasting colloquial vs. formal diction ("Sometimes I forget" and "It\'s the sort of thing" against "illuminate", "countenance", and "colonialism") startles the reader out of ordinary self-consciousness, revealing how massive historical forces inhabit everyday reflection.',
  },
  {
    id: "synthesis",
    title: "Closing Synthesis",
    author: "Sultan",
    body: 'Taken together, "a lineage" and "Passed Down" demonstrate that inheritance is never neutral in Counting Descent. Comparing both poems across familial shame, institutional versus biological hierarchy, and active confrontation versus quiet permanence reveals history operating on two fronts simultaneously: externally through a grandfather\'s name and rifle, and internally through a mother\'s freckles and DNA. Moving from the active determination to "disentangle" a weapon from a family name to the sobering recognition of "remnants of colonialism" encoded in a "double-helix", Smith illustrates that reclaiming Black identity requires confronting both the history surrounding the speaker and the history inscribed within the body.',
  },
];

export interface MatrixRow {
  coreIdea: string;
  lineage: string[];
  passedDown: string[];
  synthesis: string;
}

export const COMPARATIVE_MATRIX: MatrixRow[] = COMPARATIVE_SPREADS.map((spread) => ({
  coreIdea: `${spread.roman}. ${spread.title}`,
  lineage: spread.lineageTechniques.map(
    (tech) => `${tech.number}. ${tech.name}: ${tech.quote}`
  ),
  passedDown: spread.passedDownTechniques.map(
    (tech) => `${tech.number}. ${tech.name}: ${tech.quote}`
  ),
  synthesis: spread.takeaway,
}));
