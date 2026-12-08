import { CHURCH_INFO } from "./churchInfo";

export interface ChurchMilestone {
  id: string;
  year: number | null;
  title: string;
  description: string;
  photo?: { src: string; alt: string; caption?: string };
  isDraft: boolean;
  isPresent?: boolean;
}

// Clean published fallback when live milestones have not been loaded yet.
export const CHURCH_MILESTONES_FALLBACK: ChurchMilestone[] = [
  {
    id: "founding",
    year: CHURCH_INFO.foundedYear,
    title: "Daet Presbyterian Church begins",
    description: "Since 2007, we’ve gathered in Daet to worship Jesus, care for one another, and share His love.",
    isDraft: false,
  },
  {
    id: "today",
    year: null,
    title: "One church family",
    description: CHURCH_INFO.tagline + ".",
    isDraft: false,
    isPresent: true,
  },
];

export const CHURCH_MILESTONES_PREVIEW = CHURCH_MILESTONES_FALLBACK;
