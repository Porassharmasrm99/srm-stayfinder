export type PropertyCategory = "Society" | "PG" | "Independent House";

export type AvailabilityStatus = "Available" | "Unavailable" | "Rented";

export interface Property {
  /** Unique, owner-assigned ID such as AV101. Always upper-case. */
  id: string;
  name: string;
  category: PropertyCategory;
  societyName?: string;
  societySlug?: string;
  bhk?: string;
  roomType?: string;
  /** PG only: Boys / Girls / Co-living */
  pgType?: string;
  /** Monthly rent in INR */
  rent: number;
  furnishing?: string;
  builtUpArea?: string;
  floor?: string;
  block?: string;
  location?: string;
  description?: string;
  amenities: string[];
  images: string[];
  videos: string[];
  featured: boolean;
  availability: AvailabilityStatus;
  createdDate?: string;
  updatedDate?: string;
}

export interface Society {
  name: string;
  slug: string;
  description?: string;
  location?: string;
  amenities: string[];
  mapUrl?: string;
  imageUrl?: string;
  sortOrder: number;
}

export interface Catalog {
  properties: Property[];
  societies: Society[];
  /** True when the built-in demonstration data is being shown. */
  isDemo: boolean;
  /** ISO timestamp of when the data was fetched. */
  fetchedAt: string;
  /** Rows that were skipped because of invalid data (for logs / health check). */
  warnings: string[];
}
