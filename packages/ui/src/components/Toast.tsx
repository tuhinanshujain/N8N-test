//import React from 'react';
//import { Toaster as HotToaster, toast } from 'react-hot-toast';

// export const Toaster: React.FC = () => {
//   return (
//     <HotToaster
//       position="bottom-left"
//       toastOptions={{
//         // Global Tailwind classes for all toasts
//         className: '!bg-white !border-2 !border-primary-500 !border-gray-200 !shadow-lg !scale-110 !rounded-xl !text-sm !font-semibold !text-gray-900',
//         duration: 4000,
//         success: {
//           iconTheme: {
//             primary: '#10b981', // Tailwind green-500
//             secondary: '#ffffff',
//           },
//           className: '!border-green-100',
//         },
//         error: {
//           iconTheme: {
//             primary: '#ef4444', // Tailwind red-500
//             secondary: '#ffffff',
//           },
//           className: '!border-red-100',
//         },
//       }}
//     />
//   );
// };
import React from 'react';
import { Toaster as HotToaster, ToastBar, toast } from 'react-hot-toast';

const DepletingProgressBar: React.FC<{ duration: number; type: string }> = ({ duration, type }) => {
  const [progress, setProgress] = React.useState(100);

  React.useEffect(() => {
    let rafId: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const next = Math.max(0, Math.min(100, 100 - (elapsed / duration) * 100));
      setProgress(next);

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [duration]);

  return (
    <div
      className={`absolute bottom-0 left-0 h-1 ${
        type === 'error' ? 'bg-red-500' : 'bg-primary-500'
      }`}
      style={{ width: `${progress}%` }}
    />
  );
};

export const Toaster: React.FC = () => {
  return (
    <HotToaster
      position="bottom-right"
      toastOptions={{
        className:
          '!relative !bg-white !border-2 !border-gray-200 !shadow-lg !scale-110 !rounded-xl !text-sm !font-semibold !text-gray-900 !overflow-hidden !p-0',
        duration: 10000,
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#ffffff',
          },
          className: '!border-green-100',
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#ffffff',
          },
          className: '!border-red-100',
        },
      }}
    >
      {(t) => (
        <ToastBar toast={t}>
          {({ icon, message }) => (
            <div className="relative flex items-center px-4 py-3 min-w-[250px]">
              {icon}

              <div className="ml-2 mr-6 flex-1">{message}</div>

              {/* ❌ Close Button */}
              <button
                onClick={() => toast.dismiss(t.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-sm"
              >
                ✕
              </button>

              {/* Depleting Progress Bar */}
              {t.type !== 'loading' && (
                <DepletingProgressBar
                  duration={t.duration ?? 4000}
                  type={t.type}
                />
              )}
            </div>
          )}
        </ToastBar>
      )}
    </HotToaster>
  );
};

export { toast };