export interface Link {
  id: string;
  code: string;
  originalUrl: string;
  createdAt: string;
  clicks?: number;
}

export interface CreateLinkDto {
  url: string;
  customCode?: string;
}