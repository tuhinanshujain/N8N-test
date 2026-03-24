// import React, { useEffect, useRef, useState } from 'react';
// import { Icons } from '../../Icons';
// import { Action, ActionMenuProps, Tone } from '../types';

// export const ActionMenu: React.FC<ActionMenuProps> = ({ actions, align = 'right' }) => {
//   const [open, setOpen] = useState(false);
//   const menuRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   const toneClass = (tone?: Tone) => {
//     switch (tone) {
//       case 'danger':
//         return 'text-red-600 hover:bg-red-50';
//       case 'primary':
//         return 'text-primary-600 hover:bg-orange-50';
//       default:
//         return 'text-gray-700 hover:bg-gray-50';
//     }
//   };

//   return (
//     <div className="relative" ref={menuRef}>
//       <button
//         onClick={() => setOpen(!open)}
//         className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition"
//         title="More actions"
//       >
//         <Icons.MoreHoriz size={18} />
//       </button>
//       {open && (
//         <div
//           className={`absolute mt-3 min-w-[190px] rounded-xl border border-gray-200 bg-white shadow-xl py-2 px-2 z-40 ${
//             align === 'right' ? 'right-0' : 'left-0'
//           }`}
//         >
//           {actions.map((action) => (
//             <button
//               key={action.label}
//               onClick={() => {
//                 action.onSelect();
//                 setOpen(false);
//               }}
//               className={`w-full text-left px-3 py-2 text-sm font-medium flex items-center gap-2 rounded-lg whitespace-nowrap ${toneClass(
//                 action.tone
//               )}`}
//             >
//               {action.label}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };














import React, { useEffect, useRef, useState } from 'react';
import { Icons } from '../../Icons';
import { Action, ActionMenuProps, Tone } from '../types';
import { useOutletContext } from 'react-router-dom';
import { Breadcrumb } from '../../Breadcrumb';

export const ActionMenu: React.FC<ActionMenuProps> = ({ actions, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toneClass = (tone?: Tone) => {
    switch (tone) {
      case 'danger':
        return 'text-red-600 hover:bg-red-50';
      case 'primary':
        return 'text-primary-600 hover:bg-orange-50';
      default:
        return 'text-gray-700 hover:bg-gray-50';
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition"
        title="More actions"
      >
        <Icons.MoreHoriz size={18} />
      </button>
      {open && (
        <div
          className={`absolute mt-3 min-w-[190px] rounded-xl border border-gray-200 bg-white shadow-xl py-2 px-2 z-40 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              onClick={() => {
                action.onSelect();
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm font-medium flex items-center gap-2 rounded-lg whitespace-nowrap ${toneClass(
                action.tone
              )}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

type LayoutContextType = {
  toggleMobileSidebar: () => void;
};

type EnquiryListProps = {
  onCreateClick?: () => void;
};

export const Header: React.FC<EnquiryListProps> = ({ onCreateClick }) => {
  const outletContext = useOutletContext<LayoutContextType | null>();
  const toggleMobileSidebar = outletContext?.toggleMobileSidebar ?? (() => {});

  return (
    <div className="flex flex-col h-full">
      <header className="bg-white pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMobileSidebar}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
            >
              <Icons.Menu size={20} />
            </button>

            <Breadcrumb />
          </div>
        </div>
      </header>
    </div>
  );
};
