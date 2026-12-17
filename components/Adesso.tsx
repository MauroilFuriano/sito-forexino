"use client";

import { useEffect, useState } from "react";

export function useAdesso(passoMs: number): number | null {
  const [adesso, setAdesso] = useState<number | null>(null);

  useEffect(() => {
    setAdesso(Date.now());
    const timer = setInterval(() => setAdesso(Date.now()), passoMs);
    return () => clearInterval(timer);
  }, [passoMs]);

  return adesso;
}
