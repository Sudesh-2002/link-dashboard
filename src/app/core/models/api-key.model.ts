export interface ApiKey {
  id: string;
  name: string;
  prefix?: string;
  createdAt: string;
  lastUsedAt?: string | null;
}

export interface CreatedApiKey extends ApiKey {
  key: string;
}