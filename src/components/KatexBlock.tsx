import { Fragment, memo, useMemo } from 'react';
import katex from 'katex';

interface KatexBlockProps {
  readonly tex: string;
  readonly display?: boolean;
  readonly className?: string;
}

/** Memoized strict KaTeX renderer (avoids re-rendering during 60fps widget scrubbing). */
export const KatexBlock = memo(function KatexBlock({
  tex,
  display = false,
  className = '',
}: KatexBlockProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: true,
        strict: 'error',
      }),
    [tex, display],
  );

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1 text-[#1A1917] ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

interface MathProseProps {
  readonly text: string;
  readonly className?: string;
}

/** Renders prose containing inline `$...$` and display `$$...$$` KaTeX segments. */
export const MathProse = memo(function MathProse({ text, className = '' }: MathProseProps) {
  const tokens = useMemo(() => {
    const out: Array<{ kind: 'text' | 'inline' | 'display'; value: string }> = [];
    const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > lastIndex) {
        out.push({ kind: 'text', value: text.slice(lastIndex, m.index) });
      }
      if (m[1] !== undefined) {
        out.push({ kind: 'display', value: m[1].trim() });
      } else if (m[2] !== undefined) {
        out.push({ kind: 'inline', value: m[2].trim() });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      out.push({ kind: 'text', value: text.slice(lastIndex) });
    }
    return out;
  }, [text]);

  return (
    <span className={className}>
      {tokens.map((tok, idx) => {
        if (tok.kind === 'text') {
          const parts = tok.value.split(/(\*\*[^*]+\*\*)/g);
          return (
            <Fragment key={idx}>
              {parts.map((part, pIdx) =>
                part.startsWith('**') && part.endsWith('**') ? (
                  <strong key={pIdx} className="font-semibold text-[#1A1917]">
                    {part.slice(2, -2)}
                  </strong>
                ) : (
                  <Fragment key={pIdx}>{part}</Fragment>
                ),
              )}
            </Fragment>
          );
        }
        return (
          <KatexBlock
            key={idx}
            tex={tok.value}
            display={tok.kind === 'display'}
          />
        );
      })}
    </span>
  );
});
