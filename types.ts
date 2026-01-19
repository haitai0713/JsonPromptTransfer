export interface PromptJSON {
  prompt: string;
  style: string;
  medium: string;
  parameters: {
    aspect_ratio: string;
    chaos: number;
    stylize: number;
  };
}

export enum AnalysisState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface NavItem {
  label: string;
  href: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  file: File;
  result: PromptJSON;
}