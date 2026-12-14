'use client';

import React, { useId, useState } from 'react';
import type { FigureTableColumn } from '@/types/folio';

export interface FigureCaptionProps {
  fig: string;
  caption: string;
  source?: string;
  columns?: FigureTableColumn[];
  rows?: string[][];
  defaultExpanded?: boolean;
}

export function FigureCaption({
  fig,
  caption,
  source = 'Source: Folio sample dataset, n = 412',
  columns,
  rows,
  defaultExpanded = false,
}: FigureCaptionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const tableId = useId();
  const hasTable = Boolean(columns && columns.length > 0 && rows);

  return (
    <div>
      <div className="fig-caption">
        <div className="fig-meta">
          <span className="micro-upper">{fig}</span>
          <span className="fig-text">{caption}</span>
          <span className="mono-meta">{source}</span>
        </div>
        {hasTable ? (
          <button
            type="button"
            className="fig-table-btn"
            aria-expanded={expanded}
            aria-controls={tableId}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? 'Hide data table ↑' : 'Show data table ↓'}
          </button>
        ) : null}
      </div>

      {hasTable ? (
        <div className="fig-table-wrap" id={tableId} hidden={!expanded}>
          {expanded ? (
            <table className="data-table">
              <thead>
                <tr>
                  {columns!.map((col) => (
                    <th
                      key={col.label}
                      className={col.num ? 'is-num' : undefined}
                      scope="col"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows!.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={columns![cIdx]?.num ? 'is-num' : undefined}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
