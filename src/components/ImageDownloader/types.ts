export interface DownloadConfig {
  excelPath: string;
  nameColumn: string;
  urlColumn: string;
  outputDir: string;
  delay: number;
  groupByFile: boolean;
}

export interface ProgressUpdate {
  total: number;
  current: number;
  success: number;
  failed: number;
}

export interface LogMessage {
  message: string;
  level: 'info' | 'success' | 'error';
}

export type DownloadStatus = 'idle' | 'downloading' | 'paused' | 'completed';
