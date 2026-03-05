"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export type AnimatedNumberFormat = "plain" | "percent" | "currency";

interface AnimatedNumberProps {
  value: number;
  format?: AnimatedNumberFormat | ((value: number) => string);
  precision?: number;
  className?: string;
}

function formatNumber(
  value: number,
  format: AnimatedNumberProps["format"],
  precision: number
): string {
  const normalized = precision > 0 ? Number(value.toFixed(precision)) : Math.round(value);

  if (typeof format === "function") {
    return format(normalized);
  }

  if (format === "percent") {
    return `${normalized}%`;
  }

  if (format === "currency") {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: precision,
      minimumFractionDigits: precision,
    }).format(normalized);
  }

  return `${normalized}`;
}

export default function AnimatedNumber({
  value,
  format = "plain",
  precision = 0,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    stiffness: 140,
    damping: 24,
    mass: 0.7,
  });

  const transformedValue = useTransform(springValue, (latest) =>
    precision > 0 ? Number(latest.toFixed(precision)) : Math.round(latest)
  );

  const [displayText, setDisplayText] = useState(formatNumber(0, format, precision));

  useEffect(() => {
    if (inView) {
      motionValue.set(value);
    }
  }, [inView, motionValue, value]);

  useEffect(() => {
    const unsubscribe = transformedValue.on("change", (latest) => {
      setDisplayText(formatNumber(latest, format, precision));
    });

    return unsubscribe;
  }, [format, precision, transformedValue]);

  return (
    <motion.span ref={ref} className={className}>
      {displayText}
    </motion.span>
  );
}
