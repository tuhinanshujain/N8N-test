import React from 'react';

const COLOR_STYLES = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' },
  red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100' },
} as const;

type WalletStatColor = keyof typeof COLOR_STYLES;

interface WalletStatCardProps {
  title: string;
  value?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: WalletStatColor;
  children?: React.ReactNode;
}

const WalletStatCard: React.FC<WalletStatCardProps> = ({ title, value, icon: Icon, color, children }) => {
  const styles = COLOR_STYLES[color];

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm hover:shadow-md sm:hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col h-full p-4 relative">
      <div className="flex items-start gap-3">
        <span className={`p-3 rounded-xl shadow-sm mt-0.5 ${styles.bg} ${styles.text} border ${styles.border}`}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase">{title}</p>
          {children ? children : <p className="text-lg font-bold text-gray-900">{value}</p>}
        </div>
      </div>
    </div>
  );
};

export default WalletStatCard;
