export type CommunityType = 'estate' | 'school' | 'co-operative' | 'other';

export type Community = {
  id: string;
  name: string;
  description: string;
  type: CommunityType;
  createdAt: Date;
};