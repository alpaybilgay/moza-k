import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

// Configure R2 client
const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

/**
 * Uploads a file buffer to Cloudflare R2 bucket.
 * @param {Buffer} fileBuffer The binary data of the file
 * @param {string} fileName Original filename
 * @param {string} mimeType Mime type of the file (e.g. image/jpeg)
 * @param {string} folder Destination folder inside R2 bucket
 * @returns {Promise<string>} The public URL of the uploaded image
 */
export async function uploadToR2(fileBuffer, fileName, mimeType, folder = "uploads") {
  const ext = fileName.split(".").pop() || "jpg";
  const baseName = fileName.substring(0, fileName.lastIndexOf(".")).replace(/[^a-zA-Z0-9]/g, "-") || "image";
  const key = `${folder}/${Date.now()}-${baseName}.${ext}`;

  await s3.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
  }));

  const publicUrl = process.env.R2_PUBLIC_URL || `https://pub-placeholder.r2.dev`;
  return `${publicUrl}/${key}`;
}

/**
 * Lists all objects from a folder path in Cloudflare R2 bucket, sorted by creation date desc.
 * @param {string} folder Folder prefix to search
 * @returns {Promise<string[]>} List of public URLs of images
 */
export async function listFromR2(folder = "uploads") {
  try {
    const command = new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET_NAME,
      Prefix: folder,
    });

    const response = await s3.send(command);
    if (!response.Contents) return [];

    // Sort contents by LastModified timestamp descending (latest first)
    const sortedContents = response.Contents.sort((a, b) => b.LastModified - a.LastModified);
    const publicUrl = process.env.R2_PUBLIC_URL || "";

    return sortedContents
      .filter(obj => obj.Size > 0) // filter out directory placeholders if any
      .map(obj => `${publicUrl}/${obj.Key}`);
  } catch (error) {
    console.error("Error listing files from R2:", error);
    return [];
  }
}

/**
 * Deletes an object from Cloudflare R2 bucket.
 * @param {string} fileKey Public URL or raw key of the file to delete
 * @returns {Promise<boolean>} True if successful
 */
export async function deleteFromR2(fileKey) {
  if (!fileKey) return true;

  try {
    let key = fileKey;
    const publicUrl = process.env.R2_PUBLIC_URL;
    if (publicUrl && fileKey.includes(publicUrl)) {
      key = fileKey.replace(`${publicUrl}/`, "");
    }

    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    });

    await s3.send(command);
    return true;
  } catch (error) {
    console.error("Error deleting file from R2:", error);
    return false;
  }
}
