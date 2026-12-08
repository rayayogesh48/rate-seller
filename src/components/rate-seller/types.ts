export type Rating = 0 | 1 | 2 | 3 | 4 | 5;

export type Seller = {
  name: string;
  /** Shown when there is no logo. */
  initials: string;
  logoUrl?: string;
  verified?: boolean;
  /** What was ordered, shown next to the seller name. */
  itemName?: string;
};

export type PhotoStatus = "uploading" | "uploaded" | "error";

export type Photo = {
  id: string;
  file: File;
  /** Local object URL for the preview. */
  previewUrl: string;
  status: PhotoStatus;
  /** 0–1 while uploading. */
  progress: number;
  /** URL returned by your upload endpoint once uploaded. */
  remoteUrl?: string;
  error?: string;
};

export type ReviewPayload = {
  rating: Exclude<Rating, 0>;
  tags: string[];
  message: string;
  photoUrls: string[];
};

/**
 * Upload one photo. Call onProgress with 0–1 as bytes go up and resolve with
 * the stored URL. Reject with an Error whose message is shown on the tile.
 */
export type UploadPhoto = (file: File, onProgress: (progress: number) => void) => Promise<{ url: string }>;
