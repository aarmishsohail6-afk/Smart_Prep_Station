"use client";

export default function AnimatedCounter({
  value,
}: {
  value: number;
  duration?: number;
}) {
  return <span className="tabular-nums">{value.toLocaleString()}</span>;
}