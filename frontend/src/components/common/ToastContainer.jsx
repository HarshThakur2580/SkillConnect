import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { removeToast } from '../../features/ui/uiSlice';

function ToastItem({ toast }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, 4000);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  const styles = {
    success: 'border-sunlight-400/40 bg-obsidian-850 text-white',
    error: 'border-rose-500/40 bg-obsidian-850 text-white',
    info: 'border-white/20 bg-obsidian-850 text-white',
  };

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 shrink-0 text-sunlight-400" />,
    error: <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />,
    info: <Info className="h-5 w-5 shrink-0 text-indigo-400" />,
  };

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl transition-all ${
        styles[toast.type] || styles.info
      }`}
    >
      {icons[toast.type] || icons.info}
      <p className="flex-1 text-sm font-medium leading-5 text-zinc-100">{toast.message}</p>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="text-zinc-400 transition-colors hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts);
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
