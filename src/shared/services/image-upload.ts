"use server";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { requireUser } from "@/shared/lib/supabase/auth";
import { createClient } from "@/shared/lib/supabase/server";
import {
  IMAGE_UPLOAD_FOLDERS,
  type ImageUploadFolder,
} from "@/shared/lib/image-upload";

const BUCKET = "icons";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/**
 * Envia uma imagem JPEG (em base64) para o bucket público e devolve a URL.
 * O nome do arquivo é gerado aqui, para que o cliente não escolha o caminho.
 */
export async function uploadImage(
  fileBase64: string,
  folder?: ImageUploadFolder,
): Promise<string> {
  await requireUser(await createClient());

  if (folder && !IMAGE_UPLOAD_FOLDERS.includes(folder)) {
    throw new Error("Pasta de upload inválida");
  }

  const buffer = Buffer.from(fileBase64, "base64");
  if (buffer.byteLength === 0) throw new Error("Imagem vazia");
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Imagem muito grande");
  }

  const fileName = `${randomUUID()}.jpg`;
  const path = folder ? `${folder}/${fileName}` : fileName;

  const admin = createAdminClient();
  const { error } = await admin.storage.from(BUCKET).upload(path, buffer, {
    contentType: "image/jpeg",
  });

  if (error) throw new Error(error.message);

  const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
