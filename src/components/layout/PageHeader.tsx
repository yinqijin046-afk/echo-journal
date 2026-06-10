import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  backTo?: string;
  action?: ReactNode;
}

export function PageHeader({ title, backTo, action }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {backTo !== undefined && (
          <button
            onClick={() => backTo ? navigate(backTo) : navigate(-1)}
            className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
          >
            <ChevronLeft size={22} className="text-gray-600 dark:text-gray-400" />
          </button>
        )}
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
