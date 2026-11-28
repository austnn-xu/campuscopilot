export type Source = {
  id: number;
  short: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
  finding: string;
  population: string;
  limits: string;
};

export const sources: Source[] = [
  {
    id: 1,
    short: 'Pew Research Center, 2026',
    title: 'How Teens Use and View AI',
    publisher: 'Pew Research Center',
    date: 'February 24, 2026',
    url: 'https://www.pewresearch.org/internet/2026/02/24/how-teens-use-and-view-ai/',
    finding:
      '54% of U.S. teens ages 13–17 reported ever using chatbots for schoolwork. Separately, 59% thought AI cheating was a regular occurrence at their school.',
    population: 'Survey of U.S. teens ages 13–17.',
    limits:
      'Self-reported use. The 59% figure is a perception of how common cheating is — not a measured rate of confirmed cheating.',
  },
  {
    id: 2,
    short: 'Bastani et al., PNAS, 2025',
    title: 'Generative AI without guardrails can harm learning',
    publisher: 'Proceedings of the National Academy of Sciences',
    date: '2025',
    url: 'https://doi.org/10.1073/pnas.2422633122',
    finding:
      'Students who practiced with an unrestricted GPT tutor scored 17% lower than the control group on a later exam taken without AI. A teacher-guided tutor version was not significantly different from control on that exam.',
    population: 'Field experiment with nearly 1,000 high-school math students in Turkey.',
    limits:
      'One country, one subject, one tool design. It motivates guided help and independent testing; it does not show that Campus Copilot would work.',
  },
  {
    id: 3,
    short: 'Kestin et al., Scientific Reports, 2025',
    title: 'AI tutoring outperforms in-class active learning',
    publisher: 'Scientific Reports',
    date: '2025',
    url: 'https://www.nature.com/articles/s41598-025-97652-6',
    finding:
      'Students using an AI tutor built around good teaching practices had higher median post-test scores than students in an in-class active-learning session.',
    population: 'Randomized study of 194 Harvard undergraduates in one physics course.',
    limits:
      'University students in a single course. It is not evidence about high-school outcomes or other subjects.',
  },
  {
    id: 4,
    short: 'Liang et al., Patterns, 2023',
    title: 'GPT detectors are biased against non-native English writers',
    publisher: 'Patterns (Cell Press)',
    date: '2023',
    url: 'https://doi.org/10.1016/j.patter.2023.100779',
    finding:
      'Seven AI-writing detectors produced a 61.3% average false-positive rate on a set of 91 TOEFL essays written by non-native English writers.',
    population: '91 human-written TOEFL essays; seven detectors available in 2023.',
    limits:
      'A warning about detector fairness on one essay set. It is not a general rate for current detectors and not a measure of recommendation bias.',
  },
  {
    id: 5,
    short: 'U.S. Dept. of Education, Student Privacy FAQ',
    title: 'I want to use an online tool or application as part of my course — is that a FERPA violation?',
    publisher: 'U.S. Department of Education, Student Privacy Policy Office',
    date: 'Accessed November 2026',
    url: 'https://studentprivacy.ed.gov/faq/i-want-use-online-tool-or-application-part-my-course-however-i-am-worried-it-violation-ferpa',
    finding:
      'Sharing education-record data with an online provider can depend on arrangements where the school keeps direct control over the data and the provider’s use and redisclosure are limited.',
    population: 'Federal guidance for schools and educators.',
    limits:
      'Guidance, not a compliance certificate. The district’s IT and privacy staff must review any vendor, contract and configuration.',
  },
  {
    id: 6,
    short: 'Institute of Education Sciences overview',
    title: 'AI in K–12 Education: The Good, the Bad, and the Guardrails to Consider',
    publisher: 'Institute of Education Sciences',
    date: 'Accessed November 2026',
    url: 'https://ies.ed.gov/learn/blog/ai-k-12-education-good-bad-and-guardrails-consider',
    finding:
      'Rigorous K–12 evidence is still developing. The overview emphasizes teacher-mediated tools, student outcomes, access, privacy, and avoiding shortcuts around learning.',
    population: 'Federal research overview for K–12 educators.',
    limits: 'A summary of considerations, not a study of any specific product.',
  },
];
