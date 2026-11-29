import type { Lang } from "../i18n/paths";

/**
 * Career timeline on the About page.
 * Jobs and education follow Shelsea's CV. Bullets are shortened from the
 * responsibilities she wrote. Pills are only technologies named for that job.
 * The volunteer entry is unchanged.
 */
export type TimelineKind = "work" | "education" | "certification" | "volunteer" | "project";

export type TimelineEntry = {
  id: string;
  placeholder: boolean;
  hidden?: boolean;
  datesUnknown?: boolean;
  kind: TimelineKind;
  group: "experience" | "volunteer" | "education";
  start: string | null;
  end: string | null;
  current: boolean;
  en: TimelineCopy;
  fr: TimelineCopy;
};

type TimelineCopy = {
  title: string;
  org: string;
  location: string;
  summary: string;
  bullets: string[];
  tags: string[];
};

const copy = (
  en: Omit<TimelineCopy, "bullets" | "tags"> & { bullets?: string[]; tags?: string[] },
  fr: Omit<TimelineCopy, "bullets" | "tags"> & { bullets?: string[]; tags?: string[] },
): { en: TimelineCopy; fr: TimelineCopy } => ({
  en: { bullets: [], tags: [], ...en },
  fr: { bullets: [], tags: [], ...fr },
});

export const timeline: TimelineEntry[] = [
  {
    id: "ia-groupe-financier",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2021-10",
    end: null,
    current: true,
    ...copy(
      {
        title: "B. Data Engineer",
        org: "iA Groupe Financier",
        location: "Montréal",
        summary: "Data engineering on the Data and Analytics team.",
        bullets: [
          "Gather data needs from internal clients, source owners, and stakeholders.",
          "Model SQL warehouses for ingestion, transformation, and consumption.",
          "Build ETL pipelines that extract and integrate source data.",
          "Migrate on-premises databases to the cloud, and use AI tools with a critical eye.",
        ],
        tags: ["SQL", "ETL"],
      },
      {
        title: "B. Ingénieure de Données",
        org: "iA Groupe Financier",
        location: "Montréal",
        summary: "Ingénierie de données pour l’équipe Données et Analytiques.",
        bullets: [
          "Recueillir les besoins en données auprès des clients internes, des propriétaires de sources et des parties prenantes.",
          "Modéliser des entrepôts SQL pour l’ingestion, la transformation et la consommation.",
          "Développer des traitements ETL pour extraire et intégrer les systèmes sources.",
          "Contribuer à la migration infonuagique, et utiliser l’IA avec un regard critique.",
        ],
        tags: ["SQL", "ETL"],
      },
    ),
  },
  {
    id: "ingtech",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-09",
    end: "2021-09",
    current: false,
    ...copy(
      {
        title: "Full Stack Software Developer",
        org: "INGtech Inc",
        location: "Laval",
        summary: "Full-stack development in Laval.",
        bullets: [
          "Design solutions and projects end to end.",
          "Develop and integrate MySQL data models.",
        ],
        tags: ["MySQL"],
      },
      {
        title: "Développeuse logiciel (Full Stack)",
        org: "INGtech Inc",
        location: "Laval",
        summary: "Développement full stack à Laval.",
        bullets: [
          "Concevoir des solutions et des projets de bout en bout.",
          "Développer et intégrer des modèles de données MySQL.",
        ],
        tags: ["MySQL"],
      },
    ),
  },
  {
    id: "otomi-ai",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-03",
    end: "2020-09",
    current: false,
    ...copy(
      {
        title: "Software Engineering Consultant",
        org: "Otomi AI",
        location: "New York",
        summary: "Consulting on a web platform that summarizes text.",
        bullets: [
          "Design and develop the front end and the back end.",
          "Add features, then test, maintain, and optimize the platform.",
        ],
        tags: ["Python", "JavaScript", "C#/.NET"],
      },
      {
        title: "Consultante en ingénierie logiciel",
        org: "Otomi AI",
        location: "New York",
        summary: "Consultation pour une plateforme web de résumé de textes.",
        bullets: [
          "Concevoir et développer le frontal et le dorsal.",
          "Ajouter des fonctionnalités, puis tester, maintenir et optimiser la plateforme.",
        ],
        tags: ["Python", "JavaScript", "C#/.NET"],
      },
    ),
  },
  {
    id: "heyday-data",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-01",
    end: "2020-04",
    current: false,
    ...copy(
      {
        title: "Data Engineer (Co-op)",
        org: "Heyday AI",
        location: "Montréal",
        summary: "Co-op with the Customer Success and Data Analysis team.",
        bullets: [
          "Analyze and interpret collected data for clients.",
          "Define tasks so development teams can supply the data needed for analyses.",
        ],
      },
      {
        title: "Ingénieure de données (stage coop)",
        org: "Heyday AI",
        location: "Montréal",
        summary: "Stage coop à l’équipe Réussite client et analyse de données.",
        bullets: [
          "Analyser, étudier et interpréter les données recueillies pour les présenter aux clients.",
          "Définir les tâches des équipes de développement pour obtenir les données nécessaires aux analyses.",
        ],
      },
    ),
  },
  {
    id: "heyday-chatbot",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2019-08",
    end: "2019-12",
    current: false,
    ...copy(
      {
        title: "Software Engineer (Co-op)",
        org: "Heyday AI",
        location: "Montréal",
        summary: "Co-op with the chatbot team.",
        bullets: [
          "Design, develop, maintain, and optimize the existing chatbot.",
          "Add features to the chatbot.",
        ],
        tags: ["Node.js", "JavaScript", "TypeScript"],
      },
      {
        title: "Ingénieure logiciel (stage coop)",
        org: "Heyday AI",
        location: "Montréal",
        summary: "Stage coop à l’équipe Chatbot.",
        bullets: [
          "Concevoir, développer, maintenir et optimiser l’agent conversationnel existant.",
          "Ajouter des fonctionnalités à l’agent conversationnel.",
        ],
        tags: ["Node.js", "JavaScript", "TypeScript"],
      },
    ),
  },
  {
    id: "bamboo-soft",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2018-03",
    end: "2019-08",
    current: false,
    ...copy(
      {
        title: "Software Developer (Full Stack)",
        org: "Bamboo Soft",
        location: "Sainte-Thérèse",
        summary: "Full-stack development in Sainte-Thérèse.",
        bullets: [
          "Add features across several client applications.",
          "Design, maintain, and optimize applications, services, and platforms.",
          "Help train new employees.",
        ],
        tags: [".NET", "C#", "PHP", "JavaScript", "ReactJS", "Angular"],
      },
      {
        title: "Développeuse logiciel (Full Stack)",
        org: "Bamboo Soft",
        location: "Sainte-Thérèse",
        summary: "Développement full stack à Sainte-Thérèse.",
        bullets: [
          "Ajouter des fonctionnalités à plusieurs applications.",
          "Concevoir, maintenir et optimiser des applications, services et plateformes.",
          "Aider à la formation des nouveaux employés.",
        ],
        tags: [".NET", "C#", "PHP", "JavaScript", "ReactJS", "Angular"],
      },
    ),
  },
  {
    id: "bombardier",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2016-01",
    end: "2017-05",
    current: false,
    ...copy(
      {
        title: "Software Developer (Full Stack)",
        org: "Bombardier Inc",
        location: "Montréal",
        summary: "Full-stack development of a web application.",
        bullets: [
          "Design and develop a web application on a MySQL/SQL database.",
          "Add features to existing applications and adapt their databases.",
          "Test, maintain, and optimize the application.",
        ],
        tags: ["ASP.NET MVC", "C#", "Razor", "JavaScript", "AngularJS", "MySQL"],
      },
      {
        title: "Développeuse logiciel (Full Stack)",
        org: "Bombardier Inc",
        location: "Montréal",
        summary: "Développement full stack d’une application web.",
        bullets: [
          "Concevoir et développer une application web sur une base MySQL/SQL.",
          "Ajouter des fonctionnalités aux applications existantes et adapter leurs bases de données.",
          "Tester, maintenir et optimiser l’application.",
        ],
        tags: ["ASP.NET MVC", "C#", "Razor", "JavaScript", "AngularJS", "MySQL"],
      },
    ),
  },
  {
    id: "bach-montreal",
    placeholder: false,
    kind: "volunteer",
    group: "volunteer",
    start: "2021-10",
    end: "2025-12",
    current: false,
    ...copy(
      {
        title: "Manager of the bistro and after-show cocktails",
        org: "Festival International Bach Montréal",
        location: "Montréal",
        summary: "",
      },
      {
        title: "Responsable du bistro et des cocktails d’après-concert",
        org: "Festival International Bach Montréal",
        location: "Montréal",
        summary: "",
      },
    ),
  },
  {
    id: "ets-software-engineering",
    placeholder: false,
    kind: "education",
    group: "education",
    start: "2015",
    end: "2020",
    current: false,
    ...copy(
      {
        title: "Bachelor of Software Engineering",
        org: "École de technologie supérieure (ÉTS)",
        location: "Montréal",
        summary: "",
      },
      {
        title: "Baccalauréat en génie logiciel",
        org: "École de technologie supérieure (ÉTS)",
        location: "Montréal",
        summary: "",
      },
    ),
  },
  {
    id: "college-montmorency",
    placeholder: false,
    kind: "education",
    group: "education",
    start: "2012",
    end: "2015",
    current: false,
    ...copy(
      {
        title: "Computer Science Technology",
        org: "Collège Montmorency",
        location: "Laval",
        summary: "",
      },
      {
        title: "Technique de l'informatique",
        org: "Collège Montmorency",
        location: "Laval",
        summary: "",
      },
    ),
  },
];

export function timelineCopy(entry: TimelineEntry, lang: Lang): TimelineCopy {
  return entry[lang];
}

export const visibleTimeline = timeline.filter((entry) => !entry.hidden);
