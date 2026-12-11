// ORIGINAL demo content written for IELTS Mentor (not taken from any published test).
import type { Question, QuestionGroup } from "@/lib/exam/types";

export type Passage = {
  id: string;
  title: string;
  intro: string;
  paragraphs: { label: string; text: string }[];
  groups: QuestionGroup[];
};
export type ReadingTest = { id: string; title: string; description: string; passages: Passage[] };

const q = (number: number, answer: string, evidence: string, stem?: string, explanation?: string): Question => ({ number, answer, evidence, stem, explanation });
const opt = (v: string, label: string) => ({ value: v, label });

const passage1: Passage = {
  id: "r1",
  title: "Bees in the City",
  intro: "You should spend about 20 minutes on Questions 1–13, which are based on Reading Passage 1.",
  paragraphs: [
    { label: "A", text: "Over the past two decades, keeping bees on city rooftops has moved from an eccentric hobby to a popular activity. Beekeepers in several large cities report that their colonies often produce more honey than colonies kept in the surrounding countryside. The explanation appears to lie in the variety of plants growing in urban parks, gardens and balconies, which flower at different times of year and so provide a steady supply of nectar." },
    { label: "B", text: "In rural areas, by contrast, vast fields of a single crop can leave bees with plenty of food for a few weeks and almost none for the rest of the season. Modern farming also relies on chemical sprays, which can weaken colonies. City authorities, meanwhile, tend to restrict the use of such chemicals in public spaces." },
    { label: "C", text: "However, urban beekeeping is not free of problems. A colony needs space to forage, and if too many hives are placed in one district the bees may compete for the same flowers. A study carried out by a university team found that in one crowded neighbourhood, wild pollinators such as bumblebees visited fewer flowers than usual. The researchers did not claim that honeybees were the cause, but they recommended that cities set a limit on hive numbers." },
    { label: "D", text: "Training has therefore become an important part of the movement. Most beginners attend a course lasting around six weeks before they are allowed to manage a hive, and many local associations pair them with an experienced mentor during their first season. Mentors teach newcomers to recognise disease and to handle the bees calmly, so that neighbours are not disturbed." },
    { label: "E", text: "Perhaps surprisingly, the honey itself has become a way of monitoring the city. Because bees collect pollen and nectar from a wide area, scientists can analyse a jar of honey to learn which plants are growing nearby and whether pollution has entered the food chain. Early results suggest that the honey from most city hives contains no more heavy metals than honey from rural hives, which has reassured many consumers." },
  ],
  groups: [
    {
      id: "r1a", type: "tfng", instructions: "Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.",
      questions: [
        q(1, "TRUE", "colonies often produce more honey than colonies kept in the surrounding countryside", "Urban colonies often produce more honey than rural colonies."),
        q(2, "FALSE", "tend to restrict the use of such chemicals", "Chemical sprays are completely forbidden in city public spaces.", "The passage says authorities 'tend to restrict' sprays, not that they are forbidden."),
        q(3, "FALSE", "The researchers did not claim that honeybees were the cause", "The university team proved that honeybees caused wild pollinators to visit fewer flowers."),
        q(4, "NOT GIVEN", "(no information about income)", "City beekeepers earn more from selling honey than rural beekeepers."),
      ],
    },
    {
      id: "r1b", type: "sentence-completion", instructions: "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage.",
      questions: [
        q(5, "nectar", "provide a steady supply of nectar", "City plants flower at different times, giving bees a steady supply of {5}."),
        q(6, "six weeks|6 weeks", "a course lasting around six weeks", "Beginners usually attend a course lasting about {6} before managing a hive."),
        q(7, "calmly", "handle the bees calmly", "Mentors teach newcomers to recognise disease and to handle the bees {7}."),
      ],
    },
    {
      id: "r1c", type: "short-answer", instructions: "Answer the questions. Write ONE WORD ONLY from the passage.",
      questions: [
        q(8, "honey", "scientists can analyse a jar of honey", "What do scientists analyse to find out which plants are growing nearby?"),
        q(9, "bumblebees", "wild pollinators such as bumblebees", "Which insects visited fewer flowers than usual in the crowded neighbourhood?"),
      ],
    },
    {
      id: "r1d", type: "note-completion", instructions: "Complete the notes. Write ONE WORD ONLY from the passage.",
      title: "Urban beekeeping",
      lines: [
        "Reason for high honey output: a wide {10} of plants in cities",
        "Problem: too many hives mean bees compete for the same {11}",
        "Recommendation: set a {12} on hive numbers",
        "Early honey tests have {13} many consumers",
      ],
      questions: [
        q(10, "variety", "The explanation appears to lie in the variety of plants"),
        q(11, "flowers", "the bees may compete for the same flowers"),
        q(12, "limit", "set a limit on hive numbers"),
        q(13, "reassured", "which has reassured many consumers"),
      ],
    },
  ],
};

const passage2: Passage = {
  id: "r2",
  title: "The Public Library: A Short History",
  intro: "You should spend about 20 minutes on Questions 14–26, which are based on Reading Passage 2.",
  paragraphs: [
    { label: "A", text: "For most of history, books were rare and expensive, and the few collections that existed belonged to monasteries, universities or wealthy families. Access depended on status. Early reading rooms were open only to scholars, and valuable volumes were often chained to desks so that nobody could carry them away." },
    { label: "B", text: "The idea that ordinary citizens might borrow books freely developed slowly in the nineteenth century. Industrial towns were growing quickly, and reformers argued that reading would keep workers away from drinking and give them skills for better jobs. Parliaments in several countries passed laws allowing local councils to raise a small tax to pay for libraries." },
    { label: "C", text: "Money was still a problem, and many towns could not afford a building. Here, wealthy donors played a decisive role. One steel manufacturer, for example, paid for more than two thousand library buildings, though he insisted that each town promise to provide the books and staff from its own budget." },
    { label: "D", text: "Early public libraries were often strict places. Readers were expected to be silent, and in some libraries the shelves were closed, so that borrowers had to request a title from a librarian. Open shelves, which let readers browse, were at first criticised by some staff, who feared that books would be damaged or stolen. By the middle of the twentieth century, however, they had become the norm." },
    { label: "E", text: "More recently, libraries have changed again. As computers became common, many added free internet access and training in digital skills, and today some lend tools, musical instruments and even seeds. Staff say that these services attract people who rarely borrowed books before. Critics have asked whether libraries are losing their original purpose, but usage figures in several cities show rising visits." },
    { label: "F", text: "Different countries have tried different ways of paying authors when their books are lent. Some give authors a small payment each time a book is borrowed, while others pay a fixed sum from public funds regardless of how often titles are lent. Supporters of the first system say it rewards popular writers; supporters of the second say it is cheaper to run and fairer to authors of specialist books." },
  ],
  groups: [
    {
      id: "r2a", type: "matching-headings", instructions: "Paragraphs B–E each have a heading. Choose the correct heading from the list. Write the correct number, i–viii.",
      optionsTitle: "List of headings",
      options: [
        opt("i", "A decline in the number of readers"), opt("ii", "Private money for public buildings"), opt("iii", "How authors are paid when books are lent"), opt("iv", "Libraries beyond books"),
        opt("v", "From closed shelves to open ones"), opt("vi", "Libraries in rural areas"), opt("vii", "Reformers and a new argument for reading"), opt("viii", "The cost of chained books"),
      ],
      questions: [
        q(14, "vii", "reformers argued that reading would keep workers away from drinking", "Paragraph B"),
        q(15, "ii", "wealthy donors played a decisive role", "Paragraph C"),
        q(16, "v", "Open shelves, which let readers browse", "Paragraph D"),
        q(17, "iv", "free internet access … some lend tools, musical instruments and even seeds", "Paragraph E"),
      ],
    },
    {
      id: "r2b", type: "matching-information", instructions: "Which paragraph contains the following information? Write the correct letter, A–F.",
      options: "ABCDEF".split("").map((l) => opt(l, `Paragraph ${l}`)),
      questions: [
        q(18, "C", "he insisted that each town promise to provide the books and staff", "an example of a condition attached to a donation"),
        q(19, "D", "who feared that books would be damaged or stolen", "a concern some library staff had about a new arrangement"),
        q(20, "F", "Some give authors a small payment … while others pay a fixed sum", "a comparison of two ways of rewarding authors"),
        q(21, "A", "chained to desks", "a reference to books being physically secured"),
      ],
    },
    {
      id: "r2c", type: "mcq", instructions: "Choose the correct letter, A, B, C or D.",
      questions: [
        { ...q(22, "B", "reading would keep workers away from drinking and give them skills", "According to paragraph B, why did reformers support public libraries?"), options: [opt("A", "to reduce taxes"), opt("B", "to keep workers away from drink and improve their skills"), opt("C", "to encourage new publishers"), opt("D", "to teach foreign languages")] },
        { ...q(23, "B", "Critics have asked whether libraries are losing their original purpose", "What do critics of modern libraries ask?"), options: [opt("A", "whether libraries are too noisy"), opt("B", "whether libraries are losing their original purpose"), opt("C", "whether councils should raise taxes"), opt("D", "whether authors should be paid")] },
      ],
    },
    {
      id: "r2d", type: "table-completion", instructions: "Complete the table. Write ONE OR TWO WORDS from the passage.",
      table: {
        head: ["System", "How it works", "Supporters say"],
        rows: [
          ["Payment per loan", "Authors receive a {24} payment each time a book is borrowed", "Rewards popular writers"],
          ["Fixed sum", "Money is paid from {25} however often titles are lent", "Cheaper to run and {26} to authors of specialist books"],
        ],
      },
      questions: [
        q(24, "small", "a small payment each time a book is borrowed"),
        q(25, "public funds", "a fixed sum from public funds"),
        q(26, "fairer", "fairer to authors of specialist books"),
      ],
    },
  ],
};

const passage3: Passage = {
  id: "r3",
  title: "Restoring Wetlands",
  intro: "You should spend about 20 minutes on Questions 27–40, which are based on Reading Passage 3.",
  paragraphs: [
    { label: "A", text: "Wetlands once covered a far larger part of the world's land than they do today. Drained for farming and building, many were considered useless until engineers began to notice how much work they quietly performed. A healthy marsh slows floodwater, filters pollution from rivers and supports a rich variety of wildlife. Restoring them has therefore become a priority for several governments." },
    { label: "B", text: "Three researchers have shaped the debate about how restoration should proceed. Dr Aliyev argues that the best approach is to do almost nothing: remove the drains and allow water and seeds to return naturally. In his view, human planting often introduces species that do not belong, and he points to a project where natural recovery produced a varied marsh within eight years." },
    { label: "C", text: "Dr Brandt disagrees. In her experience, natural recovery is too slow where the soil has been badly damaged, and she believes that planting native species at the start speeds the process and prevents invasive weeds from taking hold. She accepts, however, that planting is expensive and cannot be used everywhere." },
    { label: "D", text: "A third researcher, Professor Cho, is interested less in how wetlands are restored than in how their success is measured. He warns that counting the number of plant species can be misleading, because a site may look rich on paper while still failing to clean water. He therefore recommends testing the water leaving a site as well as surveying plants." },
    { label: "E", text: "Constructed wetlands show how these ideas can be used in practice. These are shallow, planted basins built to treat waste water from small towns. The water first flows into a settling pond, where heavy particles sink to the bottom. It then passes slowly through a bed of reeds, whose roots support bacteria that break down harmful substances. Finally, the water enters a deep pond where sunlight kills many of the remaining germs before it is released into a stream." },
    { label: "F", text: "Such systems are not without limitations. They need a large area of land and work more slowly in cold weather, when the bacteria are less active. Nevertheless, they use far less energy than conventional treatment plants and require little equipment, which makes them attractive to communities with limited budgets." },
    { label: "G", text: "Whether restored wetlands can fully replace those that were lost remains uncertain. A restored marsh is rarely identical to the original, yet even an imperfect one provides benefits that a drained field cannot, and many ecologists consider this reason enough to continue." },
  ],
  groups: [
    {
      id: "r3a", type: "ynng", instructions: "Do the following statements agree with the views of the writer? Choose YES, NO or NOT GIVEN.",
      questions: [
        q(27, "NO", "many were considered useless until engineers began to notice how much work they quietly performed", "Wetlands were valued highly before they were drained."),
        q(28, "YES", "planting is expensive and cannot be used everywhere", "Planting native species is not suitable for every site."),
        q(29, "NOT GIVEN", "(no prediction about replacing plants)", "Constructed wetlands will soon replace all conventional treatment plants."),
      ],
    },
    {
      id: "r3b", type: "matching-features", instructions: "Match each statement with the correct researcher, A–C.",
      optionsTitle: "Researchers",
      options: [opt("A", "Dr Aliyev"), opt("B", "Dr Brandt"), opt("C", "Professor Cho")],
      questions: [
        q(30, "B", "prevents invasive weeds from taking hold", "believes planting stops weeds taking hold"),
        q(31, "C", "recommends testing the water leaving a site", "recommends measuring the quality of water leaving a site"),
        q(32, "A", "human planting often introduces species that do not belong", "claims that human planting can bring in unsuitable species"),
      ],
    },
    {
      id: "r3c", type: "matching-endings", instructions: "Complete each sentence with the correct ending, A–F.",
      optionsTitle: "Sentence endings",
      options: [opt("A", "the bacteria are less active."), opt("B", "they need a large area of land."), opt("C", "many ecologists consider this reason enough to continue."), opt("D", "sunlight kills many germs."), opt("E", "heavy particles sink to the bottom."), opt("F", "they are built for waste water.")],
      questions: [
        q(33, "E", "a settling pond, where heavy particles sink to the bottom", "In a constructed wetland, the settling pond is used because …"),
        q(34, "A", "work more slowly in cold weather, when the bacteria are less active", "Constructed wetlands work more slowly in winter because …"),
      ],
    },
    {
      id: "r3d", type: "summary-completion", instructions: "Complete the summary. Write ONE WORD ONLY from the passage.",
      paragraph: "Constructed wetlands cost less to operate than conventional treatment plants because they use far less {35} and require little {36}.",
      questions: [q(35, "energy", "use far less energy"), q(36, "equipment", "require little equipment")],
    },
    {
      id: "r3e", type: "flowchart-completion", instructions: "Complete the flow-chart. Write ONE WORD ONLY from the passage.",
      steps: ["Waste water flows into a settling pond", "Heavy {37} sink to the bottom", "Water passes through a bed of {38}, whose roots support bacteria", "Sunlight in a deep pond kills remaining germs"],
      questions: [q(37, "particles", "heavy particles sink to the bottom"), q(38, "reeds", "a bed of reeds")],
    },
    {
      id: "r3f", type: "diagram-labelling", instructions: "Label the diagram. Write NO MORE THAN TWO WORDS from the passage.",
      diagram: {
        width: 640, height: 150, caption: "Constructed wetland (flow from left to right)",
        boxes: [
          { x: 10, y: 50, w: 100, h: 50, label: "Waste water" },
          { x: 160, y: 50, w: 100, h: 50 },
          { x: 310, y: 50, w: 100, h: 50, label: "Reed bed" },
          { x: 460, y: 50, w: 70, h: 50 },
          { x: 560, y: 50, w: 70, h: 50, label: "Stream" },
        ],
        arrows: [{ x1: 110, y1: 75, x2: 158, y2: 75 }, { x1: 260, y1: 75, x2: 308, y2: 75 }, { x1: 410, y1: 75, x2: 458, y2: 75 }, { x1: 530, y1: 75, x2: 558, y2: 75 }],
        callouts: [{ number: 39, x: 210, y: 75 }, { number: 40, x: 495, y: 75 }],
      },
      questions: [
        q(39, "settling pond", "The water first flows into a settling pond", "Label {39}"),
        q(40, "deep pond", "the water enters a deep pond", "Label {40}"),
      ],
    },
  ],
};

export const READING_TESTS: ReadingTest[] = [
  {
    id: "demo-1",
    title: "Academic Reading Practice Test 1",
    description: "Three passages, 40 questions, 14 question types. Original demo content (shorter than a real test).",
    passages: [passage1, passage2, passage3],
  },
];

export function getReadingTest(id: string): ReadingTest | undefined {
  return READING_TESTS.find((t) => t.id === id);
}
