import React from 'react';
import type { Metric } from '../dashboardConfig';
import { MetricCardsGrid } from '@travnet/ui';

const MetricsGridInner: React.FC<{ metrics: Metric[]; className?: string }> = ({ metrics, className }) => {
  return (
    <MetricCardsGrid
      className={className}
      items={metrics.map((metric) => ({
        label: metric.label,
        value: metric.value,
        icon: metric.icon,
        accentClass: metric.accent,
      }))}
    />
  );
};

export const MetricsGrid = React.memo(MetricsGridInner);
