export interface TranslationJob {
  jobId: string;

  language: string;

  chunkId: number;

  totalChunks: number;

  entries: {
    hash: string;
    value: string;
  }[];
}