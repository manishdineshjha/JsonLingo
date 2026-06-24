export type TierType =
  | 'FREE'
  | 'PREMIUM';

export interface UserRecord {
  _id: string;

  email?: string;

  fingerprints: string[];

  tier: TierType;

  runsRemaining: number;

  emailVerified: boolean;
}