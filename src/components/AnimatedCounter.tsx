"use client";

import CountUp from "react-countup";

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

function getDecimals(value: number): number {
  if (Number.isInteger(value)) {
    return 0;
  }

  const decimalPart = value.toString().split(".")[1] || "";
  return Math.min(decimalPart.length, 2);
}

export default function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  className,
}: AnimatedCounterProps) {
  return (
    <span className={className}>
      <CountUp
        end={value}
        duration={1}
        useEasing
        enableScrollSpy
        scrollSpyOnce
        separator=" "
        decimal="," 
        decimals={getDecimals(value)}
        prefix={prefix}
        suffix={suffix}
      />
    </span>
  );
}