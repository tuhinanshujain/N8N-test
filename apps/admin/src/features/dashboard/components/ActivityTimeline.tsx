import React from 'react';
import { Icons } from '../../Icons';
import { Highlight, toneBadge } from '../dashboardConfig';
import { Button, Card } from '@travnet/ui';

const ActivityTimelineInner: React.FC<{ highlights: Highlight[] }> = ({ highlights }) => {
  return (
    <Card className="xl:col-span-2 rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-400">Live feed</p>
          <h2 className="text-lg font-bold text-gray-900">Client Activity Timeline</h2>
        </div>
        <Button variant="outline" size="sm">
          <Icons.Filter size={14} /> Filter
        </Button>
      </div>
      <div className="space-y-4">
        {highlights.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 shadow-sm hover:border-primary-100 hover:bg-white transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${toneBadge[item.tone]}`}
                >
                  Live
                </span>
                <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
              </div>
              <Icons.MoreHoriz size={16} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-600 mt-2">{item.meta}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export const ActivityTimeline = React.memo(ActivityTimelineInner);
