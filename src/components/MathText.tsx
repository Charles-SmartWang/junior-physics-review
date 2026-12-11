import { useMemo } from 'react';
import katex from 'katex';

export function MathFormula({
  latex,
  displayMode = false,
  className = '',
}: {
  latex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = useMemo(() => {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  }, [latex, displayMode]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string };

function tokenizeMath(input: string): InlineToken[] {
  if (!input.includes('$')) {
    return [{ type: 'text', value: input }];
  }
  const tokens: InlineToken[] = [];
  const regex = /\$([^$]+)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'math', value: match[1] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < input.length) {
    tokens.push({ type: 'text', value: input.slice(lastIndex) });
  }
  return tokens;
}

function renderMathFragment(input: string, keyPrefix: string) {
  const tokens = tokenizeMath(input);
  return tokens.map((part, idx) =>
    part.type === 'math' ? (
      <MathFormula
        key={`${keyPrefix}-m-${idx}`}
        latex={part.value}
        className="inline-block align-baseline mx-[1.5px]"
      />
    ) : (
      <span key={`${keyPrefix}-t-${idx}`}>{part.value}</span>
    )
  );
}

type StyledSegment =
  | { kind: 'plain'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'key'; value: string }
  | { kind: 'warn'; value: string }
  | { kind: 'bracket'; value: string };

function tokenizeEmphasis(input: string): StyledSegment[] {
  const segments: StyledSegment[] = [];
  const regex = /(\*\*[^*]+\*\*|==[^=]+==|!![^!]+!!|【[^】]+】)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'plain', value: input.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      segments.push({ kind: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('==') && raw.endsWith('==')) {
      segments.push({ kind: 'key', value: raw.slice(2, -2) });
    } else if (raw.startsWith('!!') && raw.endsWith('!!')) {
      segments.push({ kind: 'warn', value: raw.slice(2, -2) });
    } else {
      segments.push({ kind: 'bracket', value: raw });
    }
    lastIndex = match.index + raw.length;
  }
  if (lastIndex < input.length) {
    segments.push({ kind: 'plain', value: input.slice(lastIndex) });
  }
  return segments;
}

/**
 * Renders Chinese physics prose with:
 * - `$...$` inline KaTeX math
 * - `**...**` bold emphasis
 * - `==...==` key concept emphasis (deep academic blue)
 * - `!!...!!` pitfall / warning emphasis (crimson)
 * - `【...】` lead-in callout label
 */
export function RichMathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const segments = useMemo(() => tokenizeEmphasis(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-slate-950">
              {renderMathFragment(seg.value, `b-${idx}`)}
            </strong>
          );
        }
        if (seg.kind === 'key') {
          return (
            <strong key={idx} className="font-semibold text-sky-800">
              {renderMathFragment(seg.value, `k-${idx}`)}
            </strong>
          );
        }
        if (seg.kind === 'warn') {
          return (
            <strong key={idx} className="font-semibold text-rose-700">
              {renderMathFragment(seg.value, `w-${idx}`)}
            </strong>
          );
        }
        if (seg.kind === 'bracket') {
          return (
            <strong key={idx} className="font-semibold text-slate-900">
              {renderMathFragment(seg.value, `br-${idx}`)}
            </strong>
          );
        }
        return <span key={idx}>{renderMathFragment(seg.value, `p-${idx}`)}</span>;
      })}
    </span>
  );
}
