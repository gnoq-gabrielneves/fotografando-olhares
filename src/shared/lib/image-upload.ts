/** Subpastas aceitas no bucket de imagens (avatares ficam na raiz). */
export const IMAGE_UPLOAD_FOLDERS = ["clinical-logos"] as const;

export type ImageUploadFolder = (typeof IMAGE_UPLOAD_FOLDERS)[number];
