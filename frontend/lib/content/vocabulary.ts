// ORIGINAL vocabulary entries written for IELTS Mentor.
export type Level = "Intermediate" | "Upper-intermediate" | "Advanced";
export type Word = { id: string; word: string; topic: string; level: Level; pos: string; definition: string; example: string; synonyms: string[]; collocations: string[] };

const w = (word: string, topic: string, level: Level, pos: string, definition: string, example: string, synonyms: string[], collocations: string[]): Word => ({ id: word, word, topic, level, pos, definition, example, synonyms, collocations });
const I = "Intermediate", U = "Upper-intermediate", A = "Advanced";

export const VOCAB: Word[] = [
  w("sustainable", "Environment", U, "adj", "able to continue without damaging the environment or using up resources", "Cities need sustainable transport systems.", ["eco-friendly", "renewable"], ["sustainable development", "sustainable energy"]),
  w("mitigate", "Environment", A, "verb", "to make something harmful less serious", "Planting trees can mitigate the effects of pollution.", ["reduce", "alleviate"], ["mitigate the impact", "mitigate risks"]),
  w("deforestation", "Environment", U, "noun", "the clearing of large areas of forest", "Deforestation threatens many animal species.", ["forest clearance"], ["rapid deforestation", "combat deforestation"]),
  w("emissions", "Environment", I, "noun", "gases or substances released into the air", "Factories must cut their carbon emissions.", ["discharge", "output"], ["reduce emissions", "greenhouse gas emissions"]),
  w("biodiversity", "Environment", A, "noun", "the variety of plant and animal life in an area", "Wetlands support high biodiversity.", ["ecological variety"], ["protect biodiversity", "loss of biodiversity"]),
  w("curriculum", "Education", U, "noun", "the subjects taught in a school or course", "The curriculum now includes coding.", ["syllabus", "programme"], ["national curriculum", "broad curriculum"]),
  w("literacy", "Education", I, "noun", "the ability to read and write", "Adult literacy programmes help people find work.", ["reading ability"], ["literacy rate", "digital literacy"]),
  w("vocational", "Education", U, "adj", "relating to skills needed for a particular job", "Vocational courses prepare students for the workplace.", ["practical", "job-related"], ["vocational training", "vocational qualification"]),
  w("scholarship", "Education", I, "noun", "money given to a student to pay for their studies", "She won a scholarship to study abroad.", ["grant", "bursary"], ["win a scholarship", "full scholarship"]),
  w("autonomy", "Education", A, "noun", "the freedom to make your own decisions", "Learner autonomy improves motivation.", ["independence", "self-direction"], ["greater autonomy", "personal autonomy"]),
  w("automation", "Technology", U, "noun", "the use of machines to do work without human control", "Automation has replaced many factory jobs.", ["mechanisation"], ["industrial automation", "increasing automation"]),
  w("obsolete", "Technology", U, "adj", "no longer used because something better exists", "Floppy disks are now obsolete.", ["outdated", "out of date"], ["become obsolete", "render obsolete"]),
  w("innovation", "Technology", I, "noun", "a new idea, method or device", "Innovation drives economic growth.", ["breakthrough", "novelty"], ["technological innovation", "drive innovation"]),
  w("cybersecurity", "Technology", U, "noun", "protection of computer systems from attack", "Banks invest heavily in cybersecurity.", ["digital security"], ["improve cybersecurity", "cybersecurity threat"]),
  w("ubiquitous", "Technology", A, "adj", "seen or found everywhere", "Smartphones have become ubiquitous.", ["widespread", "omnipresent"], ["ubiquitous technology", "increasingly ubiquitous"]),
  w("sedentary", "Health", U, "adj", "involving a lot of sitting and little exercise", "A sedentary lifestyle increases health risks.", ["inactive"], ["sedentary lifestyle", "sedentary job"]),
  w("nutrition", "Health", I, "noun", "food and its effect on health", "Good nutrition is vital for children.", ["nourishment"], ["balanced nutrition", "poor nutrition"]),
  w("chronic", "Health", U, "adj", "lasting a long time or constantly recurring", "Chronic stress can harm the heart.", ["persistent", "long-term"], ["chronic illness", "chronic condition"]),
  w("preventive", "Health", U, "adj", "intended to stop something bad happening", "Preventive care reduces hospital costs.", ["precautionary"], ["preventive measures", "preventive medicine"]),
  w("well-being", "Health", I, "noun", "the state of being comfortable, healthy and happy", "Green spaces improve mental well-being.", ["welfare", "health"], ["emotional well-being", "promote well-being"]),
  w("workforce", "Work", I, "noun", "all the people who work in a company or country", "The workforce is ageing in many countries.", ["employees", "labour force"], ["skilled workforce", "join the workforce"]),
  w("redundancy", "Work", A, "noun", "the loss of a job because it is no longer needed", "The firm announced 200 redundancies.", ["layoff", "dismissal"], ["voluntary redundancy", "face redundancy"]),
  w("flexible", "Work", I, "adj", "able to change to suit different situations", "Flexible hours help parents.", ["adaptable"], ["flexible working", "flexible schedule"]),
  w("productivity", "Work", U, "noun", "how much work is done in a given time", "Short breaks can boost productivity.", ["efficiency", "output"], ["increase productivity", "labour productivity"]),
];

export const TOPICS = [...new Set(VOCAB.map((x) => x.topic))];
