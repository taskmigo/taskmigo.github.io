'use client';
import { Bug, FileText, ListFilter, BookOpen, Ticket, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface DemoTicket {
  title: string;
  status: string;
  type: 'Bug' | 'Requirement' | 'Story' | 'Task';
  estimate: number | null;
}

const tickets: DemoTicket[] = [
  { title: 'Login error message is difficult to understand', status: 'In progress', type: 'Bug', estimate: 3 },
  { title: 'Define acceptance criteria for ticket creation', status: 'Open', type: 'Requirement', estimate: 8 },
  { title: 'Create a new ticket from a template', status: 'In review', type: 'Story', estimate: 5 },
  { title: 'Prepare the release checklist', status: 'Open', type: 'Task', estimate: null },
  { title: 'Fix validation for a required date field', status: 'Resolved', type: 'Bug', estimate: 2 },
  { title: 'Document approval rules for tickets', status: 'Open', type: 'Requirement', estimate: 2 },
];

const filters: { label: string; expression: string; matches: (ticket: DemoTicket) => boolean }[] = [
  { label: 'Everything', expression: 'true', matches: () => true },
  { label: 'Open', expression: 'object.status == "Open"', matches: ({ status }) => status === 'Open' },
  {
    label: 'Open and large, or not estimated',
    expression: 'object.status == "Open" && (object.estimate >= 5 || object.estimate == null)',
    matches: ({ status, estimate }) => status === 'Open' && (estimate === null || estimate >= 5),
  },
  {
    label: 'About tickets',
    expression: 'contains(object.title, "ticket")',
    matches: ({ title }) => title.includes('ticket'),
  },
];

const types: Record<DemoTicket['type'], { icon: LucideIcon; tone: string }> = {
  Bug: { icon: Bug, tone: 'border-red-700/50 bg-red-50 text-red-800 dark:border-red-300/50 dark:bg-red-950 dark:text-red-200' },
  Requirement: {
    icon: FileText,
    tone: 'border-blue-700/50 bg-blue-50 text-blue-800 dark:border-blue-300/50 dark:bg-blue-950 dark:text-blue-200',
  },
  Story: {
    icon: BookOpen,
    tone: 'border-green-700/50 bg-green-50 text-green-800 dark:border-green-300/50 dark:bg-green-950 dark:text-green-200',
  },
  Task: {
    icon: Ticket,
    tone: 'border-zinc-500/50 bg-zinc-100 text-zinc-700 dark:border-zinc-400/50 dark:bg-zinc-800 dark:text-zinc-200',
  },
};

const tokens = /("[^"]*")|(\bobject(?:\.\w+)?|\bcontains\b)|(&&|\|\||[=!<>]=?)|(\btrue\b|\bnull\b|\b\d+\b)/g;

function Expression({ source }: { source: string }) {
  const parts: { text: string; tone?: string }[] = [];
  let end = 0;
  for (const match of source.matchAll(tokens)) {
    parts.push({ text: source.slice(end, match.index) });
    const tone = match[1]
      ? 'text-green-800 dark:text-green-300'
      : match[2]
        ? 'text-fd-primary'
        : match[3]
          ? 'text-fuchsia-800 dark:text-fuchsia-300'
          : 'text-orange-800 dark:text-orange-300';
    parts.push({ text: match[0], tone });
    end = match.index + match[0].length;
  }
  parts.push({ text: source.slice(end) });

  return parts.map(({ text, tone }, index) => (
    <span key={index} className={tone}>
      {text}
    </span>
  ));
}

/** A small ticket list that shows what a filter expression does. */
export function FilterDemo() {
  const [selected, setSelected] = useState(2);
  const filter = filters[selected];
  const count = tickets.filter(filter.matches).length;

  return (
    <div className="overflow-hidden rounded-xl border bg-fd-background shadow-[0_24px_60px_-32px_rgb(79_70_229/0.45)]">
      <div className="border-b bg-fd-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Example filters">
          <ListFilter aria-hidden="true" className="size-4 text-fd-muted-foreground" />
          {filters.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className="min-h-9 rounded-md border bg-fd-background px-3 text-sm font-medium transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring aria-pressed:border-fd-primary aria-pressed:bg-fd-accent aria-pressed:text-fd-accent-foreground pointer-coarse:min-h-11"
            >
              {label}
            </button>
          ))}
        </div>
        <code className="mt-4 flex min-h-12 items-center rounded-md border bg-fd-background px-3 py-2 font-mono text-[0.8125rem] leading-relaxed sm:text-sm">
          <span>
            <Expression source={filter.expression} />
          </span>
        </code>
      </div>
      <ul>
        {tickets.map((ticket) => {
          const { icon: Icon, tone } = types[ticket.type];
          const visible = filter.matches(ticket);

          return (
            <li
              key={ticket.title}
              aria-hidden={!visible}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${visible ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}
            >
              <div className="overflow-hidden">
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-b px-4 py-3 text-sm sm:grid-cols-[1fr_6rem_8rem_5.5rem] sm:px-5">
                  <span className="col-span-2 font-medium sm:col-span-1">{ticket.title}</span>
                  <span className="text-fd-muted-foreground">{ticket.status}</span>
                  <span className="justify-self-end sm:justify-self-start">
                    <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-xs font-medium ${tone}`}>
                      <Icon aria-hidden="true" className="size-3" />
                      {ticket.type}
                    </span>
                  </span>
                  <span className="col-span-2 text-fd-muted-foreground sm:col-span-1 sm:text-right">
                    {ticket.estimate === null ? 'No estimate' : `Estimate ${ticket.estimate}`}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="px-4 py-3 text-sm text-fd-muted-foreground sm:px-5" aria-live="polite">
        {count} of {tickets.length} tickets
      </p>
    </div>
  );
}
