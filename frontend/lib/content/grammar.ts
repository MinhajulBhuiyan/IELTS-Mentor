// ORIGINAL grammar lessons and exercises written for IELTS Mentor.
export type GrammarQ = { prompt: string; options: string[]; answer: number; why: string };
export type GrammarTopic = { id: string; title: string; summary: string; rules: string[]; questions: GrammarQ[] };

const g = (prompt: string, options: string[], answer: number, why: string): GrammarQ => ({ prompt, options, answer, why });

export const GRAMMAR: GrammarTopic[] = [
  { id: "tenses", title: "Tense practice", summary: "Choose the tense that matches the time words and meaning.", rules: ["Present perfect: unfinished time or result now (has risen since 2010).", "Past simple: finished time (rose in 2010).", "Use will/going to for predictions; avoid mixing tenses in one description."],
    questions: [
      g("The number of students ___ steadily since 2015.", ["increased", "has increased", "will increase", "was increasing"], 1, "'since 2015' needs the present perfect."),
      g("In 2005, sales ___ sharply.", ["have fallen", "fell", "are falling", "had fall"], 1, "A finished past year needs the past simple."),
      g("By the time the lecture ended, most students ___ the room.", ["left", "have left", "had left", "leave"], 2, "An earlier past action needs the past perfect."),
      g("Scientists predict that sea levels ___ over the next century.", ["rose", "have risen", "will rise", "rising"], 2, "A prediction about the future uses will."),
    ] },
  { id: "complex", title: "Complex sentences", summary: "Join ideas with clauses to show relationships.", rules: ["although/while + clause shows contrast (not 'although … but').", "which/who add extra information after a comma.", "because/since give reasons; so/therefore give results."],
    questions: [
      g("___ the cost is high, many people still buy cars.", ["Although", "Because", "Despite of", "However"], 0, "'Although' + clause expresses contrast."),
      g("Choose the correct sentence.", ["Although it was raining, but we went out.", "Although it was raining, we went out.", "Despite it was raining, we went out.", "Although of the rain, we went out."], 1, "Do not use 'but' with 'although'."),
      g("The report, ___ was published last year, shows a decline.", ["who", "which", "what", "where"], 1, "'which' refers to things."),
      g("Pollution has increased; ___, public transport use has risen.", ["because", "although", "nevertheless", "so that"], 2, "'nevertheless' links a contrasting independent clause."),
    ] },
  { id: "articles", title: "Articles", summary: "a / an / the / no article.", rules: ["Use 'the' for specific or already-mentioned things.", "Use no article for general plural or uncountable nouns (Education is important).", "Use 'a/an' for one of many (a university)."],
    questions: [
      g("___ education is a key to success.", ["The", "An", "A", "—"], 3, "General uncountable noun: no article."),
      g("She works at ___ university in London.", ["a", "an", "the", "—"], 0, "'university' starts with a /j/ sound, so 'a'."),
      g("I read an article. ___ article was about climate change.", ["A", "An", "The", "—"], 2, "Already mentioned: 'the'."),
      g("___ people prefer to live in cities.", ["The", "A", "An", "Many"], 3, "'Many people' is correct; 'The people' would be specific."),
    ] },
  { id: "prepositions", title: "Prepositions", summary: "Fixed preposition combinations.", rules: ["depend on, rely on, result in, result from, contribute to.", "interested in, good at, responsible for, different from.", "in 2010, on Monday, at night, in the morning."],
    questions: [
      g("Success depends ___ hard work.", ["of", "on", "in", "at"], 1, "depend on."),
      g("Pollution can result ___ serious illness.", ["from", "of", "in", "to"], 2, "result in = cause."),
      g("She is responsible ___ the project.", ["of", "to", "for", "with"], 2, "responsible for."),
      g("This approach is different ___ the old one.", ["than", "from", "of", "with"], 1, "different from."),
    ] },
  { id: "sva", title: "Subject–verb agreement", summary: "The verb must match its subject.", rules: ["Singular subject → singular verb (The number of cars is rising).", "'A number of' + plural noun → plural verb.", "Uncountable nouns are singular (Information is available)."],
    questions: [
      g("The number of tourists ___ increased.", ["have", "has", "are", "were"], 1, "'The number' is singular."),
      g("A number of problems ___ reported.", ["was", "is", "were", "has"], 2, "'A number of' takes a plural verb."),
      g("Information about courses ___ available online.", ["are", "is", "were", "have been"], 1, "Information is uncountable."),
      g("Neither the teacher nor the students ___ ready.", ["was", "is", "were", "has"], 2, "The verb agrees with the nearer subject (students)."),
    ] },
  { id: "mistakes", title: "Common mistakes", summary: "Errors that often lose marks.", rules: ["'people' is plural: people are.", "'advice' and 'research' are uncountable.", "Don't use 'discuss about'; 'discuss' takes a direct object."],
    questions: [
      g("Choose the correct sentence.", ["People is worried about jobs.", "People are worried about jobs.", "Peoples are worried about jobs.", "People was worried about jobs."], 1, "'People' takes a plural verb."),
      g("Choose the correct sentence.", ["She gave me many advices.", "She gave me an advice.", "She gave me some advice.", "She gave me advices."], 2, "'advice' is uncountable."),
      g("Choose the correct sentence.", ["We discussed about the plan.", "We discussed the plan.", "We discussed on the plan.", "We discussed of the plan."], 1, "'discuss' has no preposition."),
      g("Choose the correct sentence.", ["Nowadays, more and more people uses phones.", "Nowadays, more and more people use phones.", "Nowadays, more and more peoples use phones.", "Nowadays, more and more people using phones."], 1, "Plural subject with plural verb."),
    ] },
  { id: "correction", title: "Sentence correction", summary: "Find and fix the error.", rules: ["Check agreement, tense, articles and prepositions.", "Check word form (noun/verb/adjective).", "Check that each sentence has a main verb."],
    questions: [
      g("Which is correct?", ["The government should invest more in educations.", "The government should invest more in education.", "The government should invests more in education.", "The government should invest more on educations."], 1, "'education' is uncountable; modal + base verb."),
      g("Which is correct?", ["Young people are more interesting in technology.", "Young people are more interested in technology.", "Young people are more interest in technology.", "Young people is more interested in technology."], 1, "Participle adjective: interested in."),
      g("Which is correct?", ["There are a lot of traffic in big cities.", "There is a lot of traffic in big cities.", "There is a lot of traffics in big cities.", "There are lot of traffic in big cities."], 1, "'traffic' is uncountable → is."),
      g("Which is correct?", ["Because of he was tired, he left early.", "Because he was tired, he left early.", "Because he tired, he left early.", "Because tired he, he left early."], 1, "'Because' + clause (subject + verb)."),
    ] },
];
