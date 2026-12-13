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
        name: "Anadiplosis & Patronymic Framing",
        quote: '"i was named after my father who was named after his father"',
        effect:
          "Chaining three generations into one clause strips individual autonomy from the opening line, setting a solemn, fateful tone where lineage precedes choice.",
      },
      {
        number: 2,
        name: "Recurring Motif & Antithesis",
        quote: '"the gun left his hand / but i don\'t think it ever left him"',
        effect:
          "Contrasting physical release with psychological permanence turns the rifle into a motif of intergenerational trauma, creating a haunted, lingering atmosphere.",
      },
      {
        number: 3,
        name: "Kinetic Verb Diction",
        quote: '"i am trying to disentangle my name from my grandfather\'s gun"',
        effect:
          'The tactile verb "disentangle" implies a painful knot between kinship and violence, evoking a strained tone that exposes how difficult it is to separate love from inherited trauma.',
      },
    ],
    passedDownTechniques: [
      {
        number: 4,
        name: "Ironic, Subversive Diction",
        quote: '"ashamed of my mother for the heirloom / of her cheeks"',
        effect:
          'Inverting "heirloom" from cherished treasure into childhood embarrassment creates a poignant, bitter-sweet tone revealing how racialized beauty standards corrupt maternal affection.',
      },
      {
        number: 5,
        name: "Confessional Diction",
        quote: '"I\'m not always proud of my skin" / "When I was younger I was ashamed"',
        effect:
          "Stark, unguarded admissions strip away rhetorical distance, cultivating an intimate, vulnerable atmosphere that draws the reader into internalized colorism.",
      },
      {
        number: 6,
        name: "Indirect Interrogative Syntax",
        quote: '"always wondering why she / couldn\'t just keep them to herself"',
        effect:
          "Closing on unresolved childhood longing conveys quiet resignation, underscoring that a maternal genetic trait cannot be handed back.",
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
        name: "Political Allegory & Stark Juxtaposition",
        quote:
          '"fought a war for his country against a place he couldn\'t pronounce" vs. "cleaned carpets for white folks"',
        effect:
          "Placing military sacrifice beside domestic servitude exposes national hypocrisy (expendable abroad, denied dignity at home), generating an indignant, critical tone.",
      },
      {
        number: 8,
        name: "Generational Parallelism",
        quote:
          '"seeing no one who looked like him" echoed by "don\'t see anyone who looks like me"',
        effect:
          "Mirroring identical syntax across two generations collapses historical distance, creating a weary, claustrophobic atmosphere that proves racial isolation persists unchanged.",
      },
      {
        number: 9,
        name: "Idiomatic Double Entendre & Temporal Shift",
        quote: '"most days i am still told i am picking up after white folks"',
        effect:
          'Shifting into present tense pivots "picking up" from literal carpet cleaning to contemporary social labor, confronting the reader with an ongoing racial hierarchy.',
      },
    ],
    passedDownTechniques: [
      {
        number: 10,
        name: "Extended Colonial Metaphor & Plosive Cacophony",
        quote:
          '"A colony of inconsistent color / spread out across this countenance. The remnants / of colonialism"',
        effect:
          "Repeated hard-c plosives create a jagged, cacophonous soundscape mirroring imperial violence, turning the speaker's face into contested political territory.",
      },
      {
        number: 11,
        name: "Scientific & Genetic Imagery",
        quote: '"The remnants of colonialism in this double-helix / of a body"',
        effect:
          "Fusing imperial history with molecular biology shifts the tone from casual reflection to sobering revelation, proving colonial history is encoded within human genetics.",
      },
      {
        number: 12,
        name: "Chiaroscuro (Light-and-Dark Visual Imagery)",
        quote:
          '"light enough to illuminate the patches / of darkness that emerge from beneath it"',
        effect:
          'The verb "illuminate" turns lighter complexion into an unwilling spotlight exposing darker marks rising from beneath, rendering colorism and mixed-race history visibly unavoidable.',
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
        name: "Orthographic Subversion & Asyndeton",
        quote:
          '"i was named..." through "...place it back where it belongs" (all lowercase, zero punctuation)',
        effect:
          'Removing sentence boundaries merges three generations into one breathless block of memory, creating urgent momentum while visually humbling the lowercase "i" beneath family history.',
      },
      {
        number: 14,
        name: "Medial Caesuras",
        quote: '"the gun left his hand but i don\'t think it ever left him"',
        effect:
          "Wide internal visual pauses force the reader to hesitate mid-line, enacting fractured memory and the unspoken emotional weight carried between father and son.",
      },
      {
        number: 15,
        name: "Anaphora & Active Resolution",
        quote:
          '"i am trying to disentangle..." / "i am trying to pick it up off the carpet and place it back where it belongs"',
        effect:
          'Repeating "i am trying" shifts the tone from haunted observation to resolute agency, suggesting the speaker can consciously confront and reposition the burden.',
      },
    ],
    passedDownTechniques: [
      {
        number: 16,
        name: "Inter-Stanzaic Enjambment",
        quote:
          '"patches / of darkness" \u00b7 "double-helix / of a body" \u00b7 "heirloom / of her cheeks"',
        effect:
          "Sentences overflowing neat two-line couplets create a fluid, inevitable cadence, mirroring how genetics and colonial history bleed unavoidably across generations.",
      },
      {
        number: 17,
        name: "Temporal Shift & Retrospective Framing",
        quote:
          '"Sometimes I forget" (present) shifting to "When I was younger I was ashamed" (past)',
        effect:
          "Moving from mature present-tense awareness back to childhood shame creates a calm, measured tone, signaling emotional growth without promising escape from the body.",
      },
      {
        number: 18,
        name: "Register Shift (Colloquial vs. Elevated Diction)",
        quote:
          '"Sometimes I forget" / "It\'s the sort of thing" vs. "illuminate", "countenance", "colonialism"',
        effect:
          "Contrasting casual phrasing against formal Latinate diction startles the reader out of ordinary self-consciousness, revealing how massive historical forces inhabit mundane daily reflection.",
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
    body: 'Across "a lineage" (p. 24) and "Passed Down" (p. 36), Clint Smith examines how Black identity is shaped by unchosen historical inheritances. Both poems confront the tension between familial devotion and resentment toward racialized history, yet Smith locates that inheritance in opposing spheres. In "a lineage", history manifests externally through patronymic naming, military service, a grandfather\'s rifle, and segregated labor. In "Passed Down", that same history is inscribed internally upon the speaker\'s complexion, freckles, and DNA. Comparing both poems across familial shame, systemic hierarchy, and formal resolution reveals that historical trauma operates simultaneously in society and within the body, forcing the speaker to distinguish between burdens that can be actively repositioned and legacies that remain permanent.',
  },
  {
    id: "shame",
    title: "Core Idea I: Familial Devotion vs. Internalized Shame",
    author: "Mohammad",
    body: 'Both "a lineage" and "Passed Down" dramatize the conflict between familial intimacy and resentment toward an unchosen legacy, yet "a lineage" externalizes that burden as a martial object knotted into a family name, whereas "Passed Down" internalizes it as a maternal trait etched onto the speaker\'s skin. In "a lineage", Smith opens with anadiplosis and patronymic framing ("i was named after my father who was named after his father"), chaining three generations into a single clause to establish a solemn, fateful tone in which identity precedes individual choice. He then elevates the grandfather\'s rifle into a recurring motif through the antithesis "the gun left his hand / but i don\'t think it ever left him", contrasting physical release with psychological permanence to create a haunted, lingering atmosphere. Near the close, the kinetic verb diction of "disentangle" ("disentangle my name from my grandfather\'s gun") implies a tight, painful knot between kinship and violence, evoking a strained tone that forces the reader to recognize the difficulty of honoring a grandfather without absorbing his trauma. In "Passed Down", Smith shifts that conflict inward through ironic, subversive diction when the speaker admits being "ashamed of my mother for the heirloom / of her cheeks", inverting a noun associated with pride into childhood embarrassment and generating a poignant, bitter-sweet tone. Plain confessional diction ("I\'m not always proud of my skin", "When I was younger I was ashamed") strips away rhetorical distance to build an intimate, vulnerable atmosphere, while the wistful indirect interrogative syntax ("always wondering why she / couldn\'t just keep them to herself") leaves the reader with unresolved childhood longing for a genetic trait that cannot be returned.',
  },
  {
    id: "allegory",
    title: "Core Idea II: Institutional vs. Biological Persistence of Racial Hierarchy",
    author: "Joud",
    body: 'Both poems expose how systemic racism and colonialism endure across generations, yet "a lineage" traces that hierarchy through public institutions and labor, whereas "Passed Down" maps imperial violence directly onto the speaker\'s face and genetics. In "a lineage", Smith deploys political allegory and stark juxtaposition, placing the grandfather who "fought a war for his country against a place he couldn\'t pronounce" beside the man who "came back and cleaned carpets for white folks", exposing national hypocrisy in an indignant, critical tone. Generational parallelism ("pops still remembers looking around and seeing no one who looked like him" echoed by "most days i look around and don\'t see anyone who looks like me") collapses historical distance, producing a weary, claustrophobic atmosphere that proves racial isolation persists unchanged. Shifting into the present tense, the idiomatic double entendre "most days i am still told i am picking up after white folks" pivots from literal carpet cleaning to contemporary social labor, confronting the reader with an ongoing racial hierarchy. In "Passed Down", Smith turns the speaker\'s own face into contested political territory through an extended colonial metaphor reinforced by harsh plosive cacophony ("A colony of inconsistent color / spread out across this countenance. The remnants / of colonialism"), where repeated hard-c sounds echo the abrasiveness of empire. Pairing political history with scientific, genetic imagery ("in this double-helix / of a body") elevates the tone into sobering revelation, while chiaroscuro light-and-dark visual imagery ("light enough to illuminate the patches / of darkness that emerge from beneath it") turns lighter complexion into an unwilling spotlight exposing colorism and colonial history rising visibly through the skin.',
  },
  {
    id: "form",
    title: "Core Idea III: Active Confrontation vs. Quiet Permanence",
    author: "Elijah",
    body: 'Although both poems acknowledge that history intrudes upon the present, their formal architecture produces opposite resolutions: active confrontation in "a lineage" versus quiet, inescapable awareness in "Passed Down". In "a lineage", Smith uses orthographic subversion and asyndeton, writing entirely in lowercase with zero punctuation so three generations merge into one breathless block of memory, generating urgent momentum while visually humbling the lowercase "i" beneath generational weight. Across every line, wide medial caesuras ("the gun left his hand but i don\'t think it ever left him") force physical hesitation, enacting fractured memory and unspoken grief between father and son. However, the closing anaphora of "i am trying" ("i am trying to disentangle...", "i am trying to pick it up off the carpet and place it back where it belongs") shifts the tone from haunted observation to resolute agency, suggesting the speaker can consciously confront and reposition the burden. In "Passed Down", Smith constructs neat unrhymed couplets whose syntax overflows stanza boundaries through inter-stanzaic enjambment ("patches / of darkness", "double-helix / of a body", "heirloom / of her cheeks"), creating a fluid, inevitable cadence that mirrors history bleeding unavoidably across generations. A clear temporal shift from present awareness ("Sometimes I forget") to retrospective memory ("When I was younger I was ashamed") establishes a calm, measured tone, while an abrupt register shift contrasting colloquial openings ("It\'s the sort of thing") against elevated Latinate diction ("illuminate", "countenance", "colonialism") startles the reader into recognizing how massive historical forces inhabit mundane daily reflection.',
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
