import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Shrink a picked image so its long edge is at most `maxEdge` px and re-encode as JPEG. */
export async function resizeForUpload(
  uri: string, width: number, height: number, maxEdge = 1600, quality = 0.8,
): Promise<{ uri: string; width: number; height: number }> {
  const ctx = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > maxEdge) {
    ctx.resize(width >= height ? { width: maxEdge } : { height: maxEdge });
  }
  const ref = await ctx.renderAsync();
  const out = await ref.saveAsync({ format: SaveFormat.JPEG, compress: quality });
  return { uri: out.uri, width: out.width, height: out.height };
}
