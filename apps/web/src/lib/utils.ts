import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Without these, tailwind-merge reads `text-label` as a colour and drops it next to `text-ink`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'headline', 'title', 'body', 'label', 'caption'],
      spacing: ['xs', 'sm', 'md', 'lg', 'xl', 'section'],
      radius: ['pill'],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
