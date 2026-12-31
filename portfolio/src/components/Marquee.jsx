import { Fragment, useEffect, useRef } from "react";

const COPIES = 6;

export default function Marquee({ items, className = "", outline = false, style }) {
  const rootRef = useRef(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      root.dataset.visible = String(entry.isIntersecting);
    }, { rootMargin: "120px 0px" });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={rootRef}
      className={`marquee${outline ? " marquee--outline" : ""} ${className}`}
      style={style}
      role="group"
      aria-label={items.join(" · ")}
    >
      <div className="marquee__track" style={{ "--ticker-travel": `-${100 / COPIES}%` }} aria-hidden="true">
        {Array.from({ length: COPIES }, (_, copy) => (
          <div className="marquee__group" key={copy}>
            {items.map((word, index) => (
              <Fragment key={index}>
                <span className="marquee__word">{word}</span>
                <span className="marquee__separator">✦</span>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
