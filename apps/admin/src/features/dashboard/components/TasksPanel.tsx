import React from 'react';
import { Icons } from '../../Icons';
import { Task, toneBadge } from '../dashboardConfig';
import { Button, Card } from '@travnet/ui';

const TasksPanelInner: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  return (
    <Card className="rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">Tasks & Follow-ups</h3>
        <Button variant="outline" size="sm">View all</Button>
      </div>
      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.title}
            className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:border-primary-100 transition"
          >
            <div className={`w-9 h-9 rounded-lg ${toneBadge[task.tone]} flex items-center justify-center`}>
              <task.icon size={16} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{task.title}</p>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <Icons.Clock size={12} className="text-gray-400" /> {task.due}
              </p>
            </div>
          </div>
        ))}
      </div>
      <Button className="mt-4 w-full" variant="outline" size="md">
        <Icons.Plus size={14} /> Add follow-up
      </Button>
    </Card>
  );
};

export const TasksPanel = React.memo(TasksPanelInner);
