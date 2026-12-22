import type {
  CompetencyTag,
  ContentBlock,
  LearningObjective,
} from "@/features/reader/content-schema";

export interface SegmentSeed {
  code: string;
  title: string;
  objective: string;
  bloomLevel: 1 | 2 | 3 | 4 | 5 | 6;
  estimatedMinutes: number;
  confidenceLevel: "A" | "B" | "C";
  contentBlocks: ContentBlock[];
  synthesis: string;
}

export interface ChapterSeed {
  code: string;
  title: string;
  summary: string;
  segments: SegmentSeed[];
}

export interface ResourceSeed {
  title: string;
  resourceType: "guide" | "norme_ref" | "reglementation" | "outil" | "article";
  issuer: string;
  url: string;
  description: string;
  licenseNote: string;
}

export interface ModuleSeed {
  code: string;
  title: string;
  summary: string;
  prerequisites: string[];
  learningObjectives: LearningObjective[];
  expectedCompetencies: CompetencyTag[];
  estimatedHours: number;
  confidenceLevel: "A" | "B" | "C";
  referenceCodes: string[];
  resources: ResourceSeed[];
  chapters: ChapterSeed[];
}
