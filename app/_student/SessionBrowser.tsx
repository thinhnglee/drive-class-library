'use client';
// The only browser code: search box, skill chips and type filter over the session list.

import { useState } from 'react';
import { config } from '../../lib/config.ts';
import type { Kind } from '../../lib/parse.ts';
import { text } from '../../lib/text.ts';
import {
  filterSessions, groupByMonth, isFiltering, KINDS, kindSummary, sessionName, SKILLS, skillsIn,
  type FileSummary, type Filter,
} from '../../lib/view.ts';

interface Item {
  date: string;
  title?: string;
  href: string;
  files: FileSummary[];
}

const { search, filter: hasFilter } = config.features;
const NO_FILTER: Filter = { query: '', skill: '', kind: '' };

export default function SessionBrowser({ sessions }: { sessions: Item[] }) {
  const [filter, setFilter] = useState(NO_FILTER);
  const [open, setOpen] = useState(false);
  const filtering = isFiltering(filter);
  const shown = filtering ? filterSessions(sessions, filter) : sessions;
  const fileTotal = shown.reduce((n, s) => n + s.files.length, 0);
  const active = (filter.skill ? 1 : 0) + (filter.kind ? 1 : 0);

  return (
    <>
      {(search || hasFilter) && (
        <section className="filters" aria-label={text.filters}>
          <div className="search-row">
            {search && (
              <>
                <label className="visually-hidden" htmlFor="query">{text.searchLabel}</label>
                <input id="query" type="search" autoComplete="off" placeholder={text.searchLabel} value={filter.query}
                  onChange={(e) => setFilter({ ...filter, query: e.target.value })} />
              </>
            )}
            {hasFilter && (
              <button type="button" className={active ? 'button active' : 'button'} aria-expanded={open}
                aria-controls="filter-panel" onClick={() => setOpen(!open)}>
                {text.filterButton(active)}
              </button>
            )}
          </div>

          {hasFilter && (
            <div id="filter-panel" className="filter-panel" hidden={!open}>
              <div role="group" aria-labelledby="skill-label">
                <p className="label" id="skill-label">{text.skillLabel}</p>
                <div className="labels">
                  {(['', ...SKILLS] as const).map((s) => (
                    <button key={s} type="button" className="chip" aria-pressed={filter.skill === s}
                      onClick={() => setFilter({ ...filter, skill: s })}>
                      {s || text.all}
                    </button>
                  ))}
                </div>
              </div>

              <label htmlFor="kind">{text.typeLabel}</label>
              <select id="kind" value={filter.kind}
                onChange={(e) => setFilter({ ...filter, kind: e.target.value as Kind | '' })}>
                <option value="">{text.all}</option>
                {KINDS.map((k) => <option key={k} value={k}>{text.kind[k]}</option>)}
              </select>
            </div>
          )}

          <p className="result" role="status">
            {filtering && (shown.length ? text.found(fileTotal, shown.length) : text.noMatch)}
          </p>
          {filtering && (
            <button type="button" className="button" onClick={() => setFilter(NO_FILTER)}>{text.clearFilters}</button>
          )}
        </section>
      )}

      {shown.length > 0 && (
        <section aria-labelledby="sessions">
          <h2 id="sessions">{text.allSessions}</h2>
          {groupByMonth(shown).map((m) => (
            <section key={m.month} aria-labelledby={`m-${m.month}`}>
              <h3 id={`m-${m.month}`}>{m.label}</h3>
              <ul className="cards">
                {m.sessions.map((s) => (
                  <li key={s.date}>
                    <a className="card" href={s.href}>
                      <span className="date-tile" aria-hidden="true">
                        <span className="day">{s.date.slice(8)}</span>
                        <span className="month">{text.monthShort(s.date.slice(5, 7))}</span>
                      </span>
                      <span className="card-body">
                        <span className="card-name">{sessionName(s.date)}</span>
                        <span className="muted">{kindSummary(s.files)}</span>
                        {filtering
                          ? s.files.map((f) => <span key={f.id} className="name">{f.name}</span>)
                          : s.title && <span className="name">{s.title}</span>}
                        {skillsIn(s.files).length > 0 && (
                          <span className="labels">
                            {skillsIn(s.files).map((k) => <span key={k} className="skill">{k}</span>)}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </>
  );
}
