import React, { useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export function chunkByWords(sentence: string, size: number): string[] {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(' '));
  }
  return chunks;
}

interface ScrollFadeHeadingProps {
  text: string;
  atTop?: boolean;
  className?: string;
  wordsPerChunk?: number;
  staggerDelay?: number;
  duration?: number;
}

export const ScrollFadeHeading: React.FC<ScrollFadeHeadingProps> = ({
  text,
  atTop = false,
  className = '',
  wordsPerChunk = 2,
  staggerDelay = 0.2,
  duration = 0.45,
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(ref, { amount: 0.35 });
  const chunks = useMemo(() => chunkByWords(text, wordsPerChunk), [text, wordsPerChunk]);
  const shouldShow = !atTop && isInView;

  return (
    <h2 ref={ref} className={className}>
      {chunks.map((chunk, idx) => (
        <motion.span
          key={`${text}-${idx}`}
          initial={{ opacity: 0, y: 12 }}
          animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{
            delay: shouldShow ? idx * staggerDelay : 0,
            duration: shouldShow ? duration : 0.2,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.28em]"
        >
          {chunk}
        </motion.span>
      ))}
    </h2>
  );
};
