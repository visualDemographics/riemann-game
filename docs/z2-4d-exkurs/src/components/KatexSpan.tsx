import { memo, useMemo } from 'react';
import katex from 'katex';

interface KatexSpanProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export const KatexSpan = memo(function KatexSpan({
  tex,
  displayMode = false,
  className = '',
}: KatexSpanProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        strict: 'error',
        throwOnError: true,
      });
    } catch {
      return tex;
    }
  }, [tex, displayMode]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});
