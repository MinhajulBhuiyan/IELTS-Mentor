// ORIGINAL demo prompts and data written for IELTS Mentor.
export type Series = { name: string; values: number[] };

export type Task1Visual =
  | { kind: "bar" | "line"; title: string; unit: string; categories: string[]; series: Series[] }
  | { kind: "pie"; title: string; charts: { label: string; slices: { name: string; value: number }[] }[] }
  | { kind: "table"; title: string; head: string[]; rows: string[][] }
  | { kind: "combo"; title: string; categories: string[]; bars: Series & { unit: string }; line: Series & { unit: string } }
  | { kind: "process"; title: string; steps: string[] }
  | { kind: "map"; title: string; panels: { label: string; features: { x: number; y: number; w: number; h: number; label: string }[] }[] };

export type WritingPrompt = {
  id: string;
  task: "task1" | "task2";
  type: string;
  title: string;
  question: string;
  visual?: Task1Visual;
};

const T1 = "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.";

export const TASK1_PROMPTS: WritingPrompt[] = [
  { id: "t1-bar", task: "task1", type: "Bar chart", title: "Weekly reading time by age group", question: `The bar chart shows the average number of hours per week that people in different age groups spent reading for pleasure in 2010 and 2020. ${T1}`, visual: { kind: "bar", title: "Hours of reading for pleasure per week", unit: "hours", categories: ["10–19", "20–29", "30–49", "50+"], series: [{ name: "2010", values: [5, 3, 2, 4] }, { name: "2020", values: [3, 2, 2, 5] }] } },
  { id: "t1-line", task: "task1", type: "Line graph", title: "Visitors to three museums", question: `The line graph shows the number of visitors to three museums between January and June. ${T1}`, visual: { kind: "line", title: "Monthly visitors (thousands)", unit: "thousands", categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Science Museum", values: [20, 22, 30, 38, 45, 52] }, { name: "History Museum", values: [35, 33, 34, 30, 28, 27] }, { name: "Art Gallery", values: [12, 14, 20, 24, 24, 31] }] } },
  { id: "t1-pie", task: "task1", type: "Pie charts", title: "Household spending, 1990 and 2020", question: `The pie charts show how an average household spent its income in 1990 and in 2020. ${T1}`, visual: { kind: "pie", title: "Household spending (%)", charts: [{ label: "1990", slices: [{ name: "Housing", value: 30 }, { name: "Food", value: 25 }, { name: "Transport", value: 15 }, { name: "Leisure", value: 10 }, { name: "Other", value: 20 }] }, { label: "2020", slices: [{ name: "Housing", value: 38 }, { name: "Food", value: 15 }, { name: "Transport", value: 17 }, { name: "Leisure", value: 16 }, { name: "Other", value: 14 }] }] } },
  { id: "t1-table", task: "task1", type: "Table", title: "Average commute time by transport mode", question: `The table shows the average daily commute time, in minutes, by mode of transport in four cities. ${T1}`, visual: { kind: "table", title: "Average commute time (minutes, one way)", head: ["City", "Car", "Bus", "Train", "Bicycle"], rows: [["Northbridge", "32", "41", "28", "18"], ["Eastvale", "25", "38", "35", "20"], ["Southport", "40", "52", "30", "25"], ["Westham", "22", "30", "26", "15"]] } },
  { id: "t1-mixed", task: "task1", type: "Mixed chart", title: "Climate of a coastal town", question: `The chart shows the average monthly rainfall and temperature in a coastal town from January to June. ${T1}`, visual: { kind: "combo", title: "Rainfall (bars) and temperature (line)", categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], bars: { name: "Rainfall", unit: "mm", values: [80, 65, 55, 40, 30, 20] }, line: { name: "Temperature", unit: "°C", values: [5, 6, 9, 13, 17, 21] } } },
  { id: "t1-process", task: "task1", type: "Process diagram", title: "How recycled paper is made", question: `The diagram shows the stages in producing recycled paper. ${T1}`, visual: { kind: "process", title: "Recycled paper production", steps: ["Used paper is collected", "Paper is sorted and shredded", "Pulp is made by mixing with water", "Ink and dirt are removed", "Pulp is pressed into thin sheets", "Sheets are dried and rolled"] } },
  { id: "t1-map", task: "task1", type: "Map", title: "Changes in Millbrook village centre", question: `The maps show the centre of Millbrook village in 2000 and today. ${T1}`, visual: { kind: "map", title: "Millbrook village centre", panels: [{ label: "2000", features: [{ x: 20, y: 20, w: 90, h: 60, label: "Farm" }, { x: 140, y: 20, w: 80, h: 60, label: "School" }, { x: 20, y: 110, w: 90, h: 60, label: "Shop" }, { x: 140, y: 110, w: 80, h: 60, label: "Fields" }] }, { label: "Today", features: [{ x: 20, y: 20, w: 90, h: 60, label: "Housing" }, { x: 140, y: 20, w: 80, h: 60, label: "School (larger)" }, { x: 20, y: 110, w: 90, h: 60, label: "Supermarket" }, { x: 140, y: 110, w: 80, h: 60, label: "Car park" }] }] } },
];

export const TASK2_PROMPTS: WritingPrompt[] = [
  { id: "t2-opinion", task: "task2", type: "Opinion", title: "Working from home", question: "Some people believe that working from home is better for both employees and employers than working in an office. To what extent do you agree or disagree?" },
  { id: "t2-discussion", task: "task2", type: "Discussion", title: "Paying for public parks", question: "Some people think that public parks should be paid for by local taxes, while others believe that visitors should pay an entrance fee. Discuss both views and give your own opinion." },
  { id: "t2-advdis", task: "task2", type: "Advantages and disadvantages", title: "Online learning", question: "More and more university courses are now taught entirely online. What are the advantages and disadvantages of this development?" },
  { id: "t2-problem", task: "task2", type: "Problems and solutions", title: "Food waste", question: "In many countries a large amount of edible food is thrown away by households and shops. What problems does this cause, and what measures could be taken to reduce it?" },
  { id: "t2-twopart", task: "task2", type: "Two-part question", title: "Young people and volunteering", question: "Fewer young people today are doing voluntary work in their communities. Why do you think this is happening? Is it a positive or negative development?" },
  { id: "t2-direct", task: "task2", type: "Direct questions", title: "Learning foreign languages", question: "Many adults try to learn a foreign language but give up. Why is it difficult for adults to learn a new language? What could make learning easier?" },
];

export const ALL_PROMPTS = [...TASK1_PROMPTS, ...TASK2_PROMPTS];
export const getPrompt = (id: string) => ALL_PROMPTS.find((p) => p.id === id);
