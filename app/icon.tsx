import { ImageResponse } from "next/og";
import DisegnoIcona from "@/components/DisegnoIcona";

export const contentType = "image/png";

export function generateImageMetadata() {
  return [32, 192, 512].map((lato) => ({ id: String(lato), size: { width: lato, height: lato }, contentType }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const lato = Number(await id);
  return new ImageResponse(<DisegnoIcona lato={lato} />, { width: lato, height: lato });
}
