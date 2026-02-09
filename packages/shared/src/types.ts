export type NormalizedItemDraft = {
  url: string;
  sourceDomain: string;
  title: string;
  shortDescription?: string;
  longDescription?: string;
  images: string[];
  price?: number;
  currency?: string;
  availability?: string;
  dimensionsText?: string;
  dimensionsParsed?: Record<string, unknown>;
  colors: string[];
  materials: string[];
};

export type DiscoveryResult = {
  domain: string;
  title: string;
  snippet?: string;
  exampleUrls: string[];
  score: number;
  provider: string;
  countryHint?: string;
};

export type JobRunDTO = {
  id: string;
  type: string;
  status: string;
  createdAt: string;
};
