import { useState } from "react";
import type { ImageUploadFolder } from "@/shared/lib/image-upload";
import { uploadImage } from "@/shared/services/image-upload";

const DEFAULT_MAX_WIDTH = 400;
const JPEG_QUALITY = 0.7;

function compressImage(file: File, maxWidth: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        return reject(new Error("Canvas não suportado"));
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) return reject(new Error("Erro ao comprimir imagem"));
          resolve(blob);
        },
        "image/jpeg",
        JPEG_QUALITY,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Erro ao carregar imagem"));
    };
    img.src = url;
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = () => reject(new Error("Erro ao ler arquivo"));
    reader.readAsDataURL(blob);
  });
}

/** Comprime a imagem no navegador e envia para o storage, devolvendo a URL pública. */
export function useImageUpload(options?: {
  folder?: ImageUploadFolder;
  maxWidth?: number;
}) {
  const [isUploading, setIsUploading] = useState(false);

  async function upload(file: File): Promise<string> {
    setIsUploading(true);
    try {
      const blob = await compressImage(
        file,
        options?.maxWidth ?? DEFAULT_MAX_WIDTH,
      );
      return await uploadImage(await blobToBase64(blob), options?.folder);
    } finally {
      setIsUploading(false);
    }
  }

  return { upload, isUploading };
}
