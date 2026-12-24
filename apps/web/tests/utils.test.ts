import { expect, it } from 'vitest';

import { cn } from '@/lib/utils';

it('keeps a type role next to a colour and lets later tokens win', () => {
  expect(cn('text-label text-ink', 'p-md', 'p-lg')).toBe('text-label text-ink p-lg');
});
