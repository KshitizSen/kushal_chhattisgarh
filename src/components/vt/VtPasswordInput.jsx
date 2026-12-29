import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import AuthInput from '../auth/AuthInput';

const VtPasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <AuthInput
      {...props}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      rightElement={(
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="rounded-lg p-1.5 text-white/40 transition hover:bg-white/[0.06] hover:text-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      )}
    />
  );
};

export default VtPasswordInput;
