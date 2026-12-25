import { MAX_BATCH_FILES, MAX_FILE_SIZE_BYTES } from "@/constants";
import type { UploadedMediaResult } from "@/types";
import { apiRequest } from "./client";

interface PresignedItem {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  signedContentType: string;
}

interface MultipartUploadResult {
  url: string;
  public_id: string;
  bytes: number;
}

const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
]);

const ALLOWED_DOCUMENT_EXTENSIONS = [".pdf", ".xlsx", ".xls", ".csv"];

function isAllowedEvidenceFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  if (ALLOWED_DOCUMENT_MIME_TYPES.has(file.type)) return true;
  const lowerName = file.name.toLowerCase();
  return ALLOWED_DOCUMENT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
}

function validateClientFile(file: File): void {
  if (!isAllowedEvidenceFile(file)) {
    throw new Error(
      `${file.name} is not supported. Only images, PDF, or Excel files are allowed.`,
    );
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `${file.name} exceeds the ${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))}MB limit`,
    );
  }
}

export async function uploadMediaFile(
  file: File,
): Promise<UploadedMediaResult> {
  validateClientFile(file);

  try {
    const presigned = await apiRequest<PresignedItem>(
      "/api/v1/media/presigned-url",
      {
        method: "POST",
        body: JSON.stringify({
          filename: file.name,
          mimetype: file.type || "application/octet-stream",
          size: file.size,
        }),
      },
    );

    const putRes = await fetch(presigned.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type":
          presigned.signedContentType ||
          file.type ||
          "application/octet-stream",
      },
      body: file,
    });

    if (!putRes.ok) {
      throw new Error("Direct upload failed");
    }

    return {
      url: presigned.publicUrl,
      key: presigned.key,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
    };
  } catch {
    const formData = new FormData();
    formData.append("file", file);

    const uploaded = await apiRequest<MultipartUploadResult>(
      "/api/v1/media/upload",
      {
        method: "POST",
        body: formData,
      },
    );

    return {
      url: uploaded.url,
      key: uploaded.public_id,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: uploaded.bytes || file.size,
    };
  }
}

export async function uploadMultipleMediaFiles(
  files: File[],
): Promise<UploadedMediaResult[]> {
  if (files.length === 0) return [];
  if (files.length > MAX_BATCH_FILES) {
    throw new Error(`Maximum ${MAX_BATCH_FILES} files allowed per batch`);
  }
  for (const file of files) {
    validateClientFile(file);
  }

  try {
    const presignedList = await apiRequest<PresignedItem[]>(
      "/api/v1/media/presigned-urls",
      {
        method: "POST",
        body: JSON.stringify({
          files: files.map((file) => ({
            filename: file.name,
            mimetype: file.type || "application/octet-stream",
            size: file.size,
          })),
        }),
      },
    );

    const results = await Promise.all(
      presignedList.map(async (item, index) => {
        const file = files[index];
        const putRes = await fetch(item.uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type":
              item.signedContentType || file.type || "application/octet-stream",
          },
          body: file,
        });
        if (!putRes.ok) {
          throw new Error(`Direct upload failed for ${file.name}`);
        }
        return {
          url: item.publicUrl,
          key: item.key,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
        };
      }),
    );

    return results;
  } catch {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }

    const uploadedList = await apiRequest<MultipartUploadResult[]>(
      "/api/v1/media/upload-multi",
      {
        method: "POST",
        body: formData,
      },
    );

    return uploadedList.map((item, idx) => {
      const file = files[idx];
      return {
        url: item.url,
        key: item.public_id,
        fileName: file?.name ?? "evidence",
        mimeType: file?.type || "application/octet-stream",
        sizeBytes: item.bytes || file?.size || 0,
      };
    });
  }
}
