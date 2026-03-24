import React from "react";

interface SparklineProps {
  data: number[];
  stroke?: string;
  fill?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  stroke = "rgb(16,185,129)",
  fill = "rgba(16,185,129,0.08)",
}) => {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const normalized = data.map((d) => (d - min) / (max - min || 1));
  const width = 80;
  const height = 24;
  const step = width / Math.max(data.length - 1, 1);
  const points = normalized
    .map((n, i) => `${i * step},${height - n * height}`)
    .join(" ");

  const areaPoints = `${points} ${width},${height} 0,${height}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={areaPoints}
        fill={fill}
        stroke="none"
        strokeWidth={0}
      />
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Sparkline;
