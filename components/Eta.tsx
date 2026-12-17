"use client";

import { eta } from "@/lib/formato";
import { useAdesso } from "./Adesso";

export default function Eta({ ms }: { ms: number | null }) {
  const adesso = useAdesso(5_000);
  return <>{adesso == null ? "di recente" : eta(ms, adesso)}</>;
}
