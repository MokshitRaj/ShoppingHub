import React, { useEffect, useRef } from 'react';

/**
 * Scroll-reveal: elements fade up into view as you scroll down the page.
 * Usage: const ref = useReveal();  <div ref={ref} className="reveal">…</div>
 * or:   <Reveal>…</Reveal>
 */
export function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('revealed');
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

export function Reveal({ children, style, className, delay, ...rest }) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${className || ''}`}
      style={{ transitionDelay: `${delay || 0}ms`, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
