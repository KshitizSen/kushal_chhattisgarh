import { Loader2 } from 'lucide-react';

/** Submit button in the dark auth theme (VT login and registration). */
const VtSubmitButton = ({ loading, loadingText, icon: Icon, disabled, children, ...rest }) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className={`auth-submit-btn flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 ${loading || disabled
      ? 'cursor-not-allowed bg-primary-600/30 text-white/40'
      : 'bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 bg-[length:200%_100%] text-white hover:bg-right hover:shadow-[0_8px_30px_rgba(47,116,251,0.35)]'}`}
    {...rest}
  >
    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
    {loading ? loadingText : children}
  </button>
);

export default VtSubmitButton;
