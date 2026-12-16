import { ImageResponse } from "next/og";
import DisegnoIcona from "@/components/DisegnoIcona";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<DisegnoIcona lato={180} />, size);
}
