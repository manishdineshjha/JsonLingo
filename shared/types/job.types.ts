export interface JobStatus {
  jobId: string;

  status:
    | 'queued'
    | 'processing'
    | 'completed'
    | 'failed';

  progress: number;

  result?: Record<string, any>;
}