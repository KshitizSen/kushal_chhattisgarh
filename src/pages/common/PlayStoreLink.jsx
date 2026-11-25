import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.ibitf.vtpappportal';

const GooglePlayIcon = () => (
  <svg
    aria-hidden="true"
    className="h-16 w-16 sm:h-20 sm:w-20"
    viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M8.8 5.1a5 5 0 0 0-1.3 3.4v47a5 5 0 0 0 1.3 3.4L35.5 32 8.8 5.1Z" fill="#00D6D6" />
    <path d="m44.4 23.1-8.9 8.9 8.9 8.9 10.7-6.1c3.1-1.8 3.1-4.7 0-6.5l-10.7-5.2Z" fill="#FFCC00" />
    <path d="M8.8 5.1 39.1 22.4l5.3.7-8.9 8.9L8.8 5.1Z" fill="#00B35A" />
    <path d="m8.8 58.9 30.3-17.3 5.3-.7-8.9-8.9L8.8 58.9Z" fill="#F44336" />
  </svg>
);

const copyWithFallback = (text) => {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    if (!document.execCommand('copy')) throw new Error('Copy command failed');
  } finally {
    document.body.removeChild(textarea);
  }
};

const PlayStoreLink = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(PLAY_STORE_URL);
        } catch {
          copyWithFallback(PLAY_STORE_URL);
        }
      } else {
        copyWithFallback(PLAY_STORE_URL);
      }

      setCopied(true);
      toast.success('Play Store link copied successfully.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy the Play Store link. Please copy it manually.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Card variant="elevated" padding="lg" className="overflow-hidden">
        <div className="flex flex-col items-center text-center">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Kushal CG app on Google Play Store"
            className="rounded-2xl bg-gray-50 p-4 transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:bg-gray-800"
          >
            <GooglePlayIcon />
          </a>

          <h2 className="mt-5 font-heading text-2xl font-semibold text-gray-900 dark:text-white">
            Kushal CG Mobile App For VT's
          </h2>
          <p className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400 sm:text-base">
            Open the application on Google Play Store or copy the link to share it.
          </p>

          <div className="mt-6 flex w-full flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:flex-row sm:items-center dark:border-gray-700 dark:bg-gray-800/70">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 break-all text-left text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
            >
              {PLAY_STORE_URL}
            </a>
            <Button
              type="button"
              variant="ghost"
              onClick={handleCopy}
              leftIcon={copied ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4" />}
              aria-label="Copy Play Store link"
              className="shrink-0"
            >
              {copied ? 'Copied' : 'Copy Link'}
            </Button>
          </div>

          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
          >
            Open Play Store
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </Card>
    </div>
  );
};

export default PlayStoreLink;
