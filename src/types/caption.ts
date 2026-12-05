export interface TranscriptWord {
  id: string;
  projectId: string;
  word: string;
  startMs: number;
  endMs: number;
  confidence: number | null;
}

export interface CaptionStylePreset {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number;
  primaryColor: string;
  highlightColor: string;
  outlineColor: string;
}
