export enum StageStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
  WAITING_FOR_USER = 'WAITING_FOR_USER'
}

export interface PipelineStage {
  id: number;
  name: string;
  description: string;
  status: StageStatus;
  logs: string[];
}

export type AssetType = 'video' | 'audio';
export type AssetClass = 'A_ROLL' | 'B_ROLL' | 'C_ROLL' | 'UNKNOWN';
export type SyncStatus = 'SYNCED' | 'ORIGINAL' | 'FAILED' | 'PROCESSING';

export interface Asset {
  id: string;
  filename: string;
  duration: string;
  type: AssetType;
  resolution: string;
  // New fields for framework alignment
  classification: AssetClass;
  syncStatus: SyncStatus;
  path: string;
}

export interface Shotcard {
  id: string;
  sourceAssetId: string;
  thumbnail: string;
  description: string; // Visual recognition result
  asrText: string; // Speech recognition result
  startTime: string;
  endTime: string;
}

export interface EditClip {
  shotId: string;
  start: string;
  duration: number;
  reasoning: string;
}

export interface EditingDSL {
  title: string;
  style: string;
  totalDuration: number;
  sequence: EditClip[];
}

// Additional Director outputs
export interface ScriptSection {
  scene: string;
  content: string;
  estimatedDuration: number;
}

export interface DirectorResult {
  storyAnalysis: string; // story_result.json
  scriptOutline: ScriptSection[]; // script_outline.json
  dsl: EditingDSL; // editing_dsl.json
}
