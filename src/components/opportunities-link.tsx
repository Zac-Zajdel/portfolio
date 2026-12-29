import { useState } from 'react';
import { DecryptedText } from '@/components/decrypted-text';
import { site } from '@/lib/site';

export function OpportunitiesLink({ className }: { className?: string }) {
  const [active, setActive] = useState(false);

  return (
    <a
      href={`mailto:${site.email}`}
      className={`text-sm font-medium transition-colors hover:text-accent ${className ?? ''}`}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <DecryptedText
        text="Interested in new opportunities"
        active={active}
      />
    </a>
  );
}
