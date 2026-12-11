// ORIGINAL demo content written for IELTS Mentor. Replace `script` with `audioSrc` (Supabase Storage URL) when recordings exist.
import type { Question, QuestionGroup } from "@/lib/exam/types";

export type ListeningPart = {
  id: string;
  title: string;
  context: string;
  /** Spoken lines. A "Speaker: " prefix is shown in the transcript but not read aloud. */
  script: string[];
  audioSrc?: string;
  groups: QuestionGroup[];
};

export type ListeningTest = { id: string; title: string; description: string; parts: ListeningPart[] };

const q = (number: number, answer: string, evidence: string, stem?: string): Question => ({ number, answer, evidence, stem });
const opt = (v: string, label: string) => ({ value: v, label });

const part1: ListeningPart = {
  id: "p1",
  title: "Part 1",
  context: "A telephone call to enrol on a pottery course at a community centre.",
  script: [
    "Receptionist: Good morning, Eastfield Community Centre. How can I help?",
    "Caller: Hello, I'd like to enrol on the pottery course that starts next month.",
    "Receptionist: Certainly. Can I take your family name?",
    "Caller: It's Marlowe. That's M-A-R-L-O-W-E.",
    "Receptionist: Thank you. And your address?",
    "Caller: Fourteen Alder Road. That's A-L-D-E-R.",
    "Receptionist: Lovely. May I ask why you've chosen pottery?",
    "Caller: Well, I spend all day at a computer, so I want something calm to do with my hands after work. I did try a little at school, but that was years ago, so I think the beginners' class would suit me best.",
    "Receptionist: That's the Thursday evening group. The course starts on the ninth of March and runs for eight weeks.",
    "Caller: Thursday is perfect. How much is it?",
    "Receptionist: Eighty-five pounds, including clay and firing. You can pay by bank transfer, at the desk, or online with a card.",
    "Caller: I'll pay online with my card, then.",
    "Receptionist: Fine. Please bring an apron; the centre provides the tools. On the first evening the tutor will give a short safety talk before you start making anything.",
    "Caller: Wonderful, thank you.",
  ],
  groups: [
    {
      id: "l1a", type: "form-completion", instructions: "Write ONE WORD AND/OR A NUMBER for each answer.",
      title: "Pottery course enrolment",
      lines: ["Family name: {1}", "Address: 14 {2} Road", "Course starts on: {3} March", "Class held on: {4} evenings", "Fee: £{5}", "Students should bring an {6}"],
      questions: [
        q(1, "Marlowe", "It's Marlowe. That's M-A-R-L-O-W-E."),
        q(2, "Alder", "Fourteen Alder Road."),
        q(3, "9|9th|ninth", "starts on the ninth of March"),
        q(4, "Thursday", "That's the Thursday evening group."),
        q(5, "85|eighty-five|eighty five", "Eighty-five pounds"),
        q(6, "apron", "Please bring an apron"),
      ],
    },
    {
      id: "l1b", type: "mcq", instructions: "Choose the correct letter, A, B or C.",
      questions: [
        { ...q(7, "B", "I want something calm to do with my hands after work.", "Why does the caller want to join the course?"), options: [opt("A", "to make gifts"), opt("B", "to relax after work"), opt("C", "to change career")] },
        { ...q(8, "A", "I think the beginners' class would suit me best.", "Which level of class will she join?"), options: [opt("A", "beginners"), opt("B", "improvers"), opt("C", "advanced")] },
        { ...q(9, "C", "I'll pay online with my card, then.", "How will she pay?"), options: [opt("A", "bank transfer"), opt("B", "cash at the desk"), opt("C", "card online")] },
        { ...q(10, "C", "the tutor will give a short safety talk", "What will happen at the first class?"), options: [opt("A", "a visit to the kiln room"), opt("B", "choosing a project"), opt("C", "a safety talk")] },
      ],
    },
  ],
};

const part2: ListeningPart = {
  id: "p2",
  title: "Part 2",
  context: "A guide to the map of Greenfield Country Park.",
  script: [
    "Welcome to Greenfield Country Park. I'll give you a quick tour of the map before you set off.",
    "You enter at the bottom of the map. Just beside the entrance, on the east side of the path, is the visitor centre, where you can pick up trail leaflets.",
    "Walk north and you reach the lake. On the lake's eastern shore you'll find the boat hire, open every day in summer.",
    "The picnic area is in the north-west corner, among the oak trees, and it's the quietest spot in the park.",
    "If you enjoy wildlife, the bird hide is at the very top of the map, on the north side of the lake. Early morning is the best time to visit.",
    "The children's playground is on the west side of the lake, so parents can keep an eye on things from nearby. The café, by the way, is in the north-east corner, not by the entrance.",
    "Now some rules. Dogs are welcome, but they must be kept on a lead at all times because of the ground-nesting birds.",
    "In winter the gates close at five pm, so please check the time on your way in.",
    "Our guided walks take place every Saturday morning and are free for everyone.",
    "If you visit often, a season ticket costs thirty pounds for the year.",
    "And if you have any problem, speak to a ranger. They wear green jackets and you can't miss them.",
  ],
  groups: [
    {
      id: "l2a", type: "plan-labelling", instructions: "Label the map. Choose the correct letter, A–F, for each place.",
      optionsTitle: "Places on the map",
      options: [opt("A", "North-west corner"), opt("B", "North of the lake"), opt("C", "North-east corner"), opt("D", "East shore of the lake"), opt("E", "West side of the lake"), opt("F", "Beside the entrance (east)")],
      diagram: {
        width: 600, height: 340, caption: "Map of Greenfield Country Park (north is at the top)",
        boxes: [
          { x: 200, y: 95, w: 200, h: 130, label: "Lake" },
          { x: 30, y: 30, w: 130, h: 70, letter: "A" },
          { x: 230, y: 20, w: 140, h: 55, letter: "B" },
          { x: 440, y: 30, w: 130, h: 70, letter: "C" },
          { x: 440, y: 130, w: 130, h: 70, letter: "D" },
          { x: 30, y: 140, w: 130, h: 70, letter: "E" },
          { x: 440, y: 245, w: 130, h: 60, letter: "F" },
          { x: 240, y: 290, w: 120, h: 40, label: "Main entrance" },
        ],
      },
      questions: [
        { ...q(11, "F", "Just beside the entrance, on the east side of the path, is the visitor centre."), stem: "Visitor centre" },
        { ...q(12, "D", "On the lake's eastern shore you'll find the boat hire."), stem: "Boat hire" },
        { ...q(13, "A", "The picnic area is in the north-west corner."), stem: "Picnic area" },
        { ...q(14, "B", "the bird hide is at the very top of the map, on the north side of the lake."), stem: "Bird hide" },
        { ...q(15, "E", "The children's playground is on the west side of the lake."), stem: "Playground" },
      ],
    },
    {
      id: "l2b", type: "sentence-completion", instructions: "Write ONE WORD AND/OR A NUMBER for each answer.",
      questions: [
        q(16, "lead|leash", "they must be kept on a lead at all times", "Dogs must be kept on a {16} at all times."),
        q(17, "5|5 pm|5pm|five|five pm", "the gates close at five pm", "In winter the gates close at {17} pm."),
        q(18, "Saturday", "every Saturday morning", "Guided walks are held every {18} morning."),
        q(19, "30|thirty", "a season ticket costs thirty pounds", "A season ticket costs £{19} for the year."),
        q(20, "ranger", "speak to a ranger", "Visitors with a problem should speak to a {20}, who wears a green jacket."),
      ],
    },
  ],
};

const part3: ListeningPart = {
  id: "p3",
  title: "Part 3",
  context: "Two students, Priya and Dan, plan a project about public transport.",
  script: [
    "Priya: So, for our transport project, we need to decide how to collect the data.",
    "Dan: I think an online questionnaire is the obvious start. It's cheap and quick, though a lot of people simply won't reply.",
    "Priya: True. Street interviews would give us much more detailed answers, but they take a huge amount of time.",
    "Dan: What about just watching passengers at the bus stop? We wouldn't need anyone's permission.",
    "Priya: Yes, though the weather can change the numbers a lot, so the results might not be reliable.",
    "Dan: Let's go through last term's report next. The introduction is nicely organised. I'd keep that structure.",
    "Priya: And the literature review?",
    "Dan: Honestly, it's far too long. Half of it could go.",
    "Priya: The methodology section?",
    "Dan: It makes some claims, but it needs more evidence to support them.",
    "Priya: What about the results?",
    "Dan: The tables are full of statistics. They're too technical for most readers, so we should simplify them.",
    "Priya: And the conclusion?",
    "Dan: To be honest, I found it confusing. I couldn't tell what the main point was.",
  ],
  groups: [
    {
      id: "l3a", type: "table-completion", instructions: "Write ONE WORD ONLY for each answer.",
      table: {
        head: ["Method", "Advantage", "Problem"],
        rows: [
          ["Online questionnaire", "Cheap and {21}", "Many people do not reply"],
          ["Street interviews", "Gives {22} answers", "Takes a lot of {23}"],
          ["Bus-stop observation", "No {24} needed from passengers", "Results are affected by the {25}"],
        ],
      },
      questions: [
        q(21, "quick|fast", "It's cheap and quick"),
        q(22, "detailed", "much more detailed answers"),
        q(23, "time", "they take a huge amount of time"),
        q(24, "permission", "We wouldn't need anyone's permission."),
        q(25, "weather", "the weather can change the numbers a lot"),
      ],
    },
    {
      id: "l3b", type: "matching", instructions: "What does Dan say about each section of last term's report? Choose FIVE answers from the box and write the correct letter, A–F.",
      optionsTitle: "Comments",
      options: [opt("A", "It is too long."), opt("B", "It needs more evidence."), opt("C", "It is well organised."), opt("D", "It is unclear."), opt("E", "It is too technical."), opt("F", "It lacks references.")],
      questions: [
        { ...q(26, "C", "The introduction is nicely organised."), stem: "Introduction" },
        { ...q(27, "A", "it's far too long. Half of it could go."), stem: "Literature review" },
        { ...q(28, "B", "it needs more evidence to support them."), stem: "Methodology" },
        { ...q(29, "E", "They're too technical for most readers."), stem: "Results" },
        { ...q(30, "D", "I found it confusing."), stem: "Conclusion" },
      ],
    },
  ],
};

const part4: ListeningPart = {
  id: "p4",
  title: "Part 4",
  context: "A university lecture about green roofs.",
  script: [
    "Today's lecture is about green roofs, which are roofs covered with living plants.",
    "The main benefit is that they reduce heat inside buildings, so the building needs less air conditioning in summer.",
    "The soil on a green roof must be lightweight, otherwise the extra weight becomes a serious problem.",
    "The most popular plants are succulents, because they store water and survive dry weeks.",
    "Maintenance is simple. Most roofs only need attention twice a year.",
    "The most expensive part is usually the waterproofing layer under the soil, since any leak would be very costly to repair.",
    "Let me now outline the building process. First, engineers check that the roof structure can carry the extra weight. Second, a waterproof membrane is laid. Third comes a drainage layer, so that excess water can escape. Next, a thin layer of growing medium is spread, and finally it is covered with a mat to stop it blowing away before the plants take root.",
    "My own first study looked at schools, because teachers wanted more outdoor learning space.",
    "For your assignment, I'd like you to photograph local rooftops that could be suitable, and bring the pictures next week.",
  ],
  groups: [
    {
      id: "l4a", type: "note-completion", instructions: "Write ONE WORD ONLY for each answer.",
      title: "Green roofs",
      lines: ["Main benefit: reduces {31} inside buildings", "Soil must be {32} to avoid weight problems", "Popular plants: {33}, because they store water", "Maintenance needed only {34} a year", "Most expensive part: the {35} layer under the soil"],
      questions: [
        q(31, "heat|temperature", "they reduce heat inside buildings"),
        q(32, "lightweight|light", "The soil … must be lightweight"),
        q(33, "succulents|sedum", "The most popular plants are succulents"),
        q(34, "twice", "only need attention twice a year"),
        q(35, "waterproofing|waterproof", "the waterproofing layer under the soil"),
      ],
    },
    {
      id: "l4b", type: "flowchart-completion", instructions: "Complete the flow-chart. Write ONE WORD ONLY for each answer.",
      steps: [
        "Check that the {36} can carry the extra weight",
        "Lay a waterproof membrane",
        "Add a {37} layer so that excess water can escape",
        "Spread a thin layer of growing medium",
        "Cover with a {38} to stop it blowing away",
      ],
      questions: [
        q(36, "structure", "engineers check that the roof structure can carry the extra weight"),
        q(37, "drainage", "Third comes a drainage layer"),
        q(38, "mat", "covered with a mat to stop it blowing away"),
      ],
    },
    {
      id: "l4c", type: "short-answer", instructions: "Write ONE WORD ONLY for each answer.",
      questions: [
        q(39, "schools|school", "My own first study looked at schools", "Which type of building did the lecturer's first study look at?"),
        q(40, "rooftops|roofs|local rooftops", "photograph local rooftops", "What should students photograph for their assignment?"),
      ],
    },
  ],
};

export const LISTENING_TESTS: ListeningTest[] = [
  {
    id: "demo-1",
    title: "Listening Practice Test 1",
    description: "Four parts, 40 questions. Original demo content using browser text-to-speech until recordings are added.",
    parts: [part1, part2, part3, part4],
  },
];

export function getListeningTest(id: string): ListeningTest | undefined {
  return LISTENING_TESTS.find((t) => t.id === id);
}
