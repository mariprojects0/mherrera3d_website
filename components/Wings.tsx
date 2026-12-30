import type { ReactNode, Ref } from "react";

/** A screen of the home page that comes up behind the black wings. lib/flight.ts draws and moves them. */
export const Wings = ({ ref, children }: { ref: Ref<HTMLDivElement>; children: ReactNode }) => (
  <div ref={ref} className="pin">
    <div className="lift">
      <svg className="ink" aria-hidden="true"><path /></svg>
      <div className="window"><div className="stage">{children}</div></div>
    </div>
  </div>
);
