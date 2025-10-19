import React, { forwardRef } from 'react';

type PanelProps = {
  id: string;
  titleId: string;
  title: string;
  visible: boolean;
  children: React.ReactNode;
};

const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  { id, titleId, title, visible, children },
  ref
) {
  return (
    <section id={id} className={`panel ${visible ? 'is-visible' : ''}`} aria-labelledby={titleId} ref={ref}>
      <h2 id={titleId} className="panel-title">{title}</h2>
      <p>{children}</p>
    </section>
  );
});

export default Panel;
