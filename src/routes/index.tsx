import { createFileRoute, Link } from '@tanstack/react-router';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { ReactNode } from 'react';
import { FilterDemo } from '@/components/filter-demo';
import { baseOptions } from '@/lib/layout.shared';
import { productRepository, siteUrl } from '@/lib/shared';
import { docsPath, latestVersion, versions } from '@/lib/versions';

const description =
  'Taskmigo is a self-hosted workspace where your team decides what a ticket looks like, and old tickets stay intact when that changes.';

export const Route = createFileRoute('/')({
  component: Home,
  head: () => ({
    meta: [
      { name: 'description', content: description },
      { property: 'og:title', content: 'Taskmigo' },
      { property: 'og:description', content: description },
    ],
    links: [{ rel: 'canonical', href: `${siteUrl}/` }],
  }),
});

function DocsLink({ to = '', className, children }: { to?: string; className?: string; children: ReactNode }) {
  return (
    <Link to={docsPath(to) as '/docs/$'} className={className}>
      {children}
    </Link>
  );
}

const textLink = 'font-medium text-fd-primary underline underline-offset-4 decoration-fd-primary/40 hover:decoration-fd-primary';

const versionsOfBug = [
  {
    ticket: 'Login error message is difficult to understand',
    created: 'Created in March with version 1',
    fields: [
      ['Details', 'The message does not say what to do next.'],
      ['Severity', 'low'],
    ],
  },
  {
    ticket: 'Fix validation for a required date field',
    created: 'Created in December with version 2',
    fields: [
      ['Steps to reproduce', 'Leave the date empty and save.'],
      ['Affected release', '0.1.0'],
      ['Estimate', '2'],
    ],
  },
];

/** The two steps in which the ACL log explains a request. */
const decisionSteps = [
  { step: 'Calling the API', allowed: true, rule: 'ticket_update_request', reason: 'Ada may edit tickets.' },
  {
    step: 'Access to the data',
    allowed: false,
    rule: 'ticket_high_priority_locked',
    reason: 'Only the creator may change a high priority ticket, and someone else created this one.',
  },
];

const guides = [
  {
    title: 'Use Taskmigo',
    text: 'For everyone who works with tickets, and for the people who set up the workspace.',
    links: [
      ['guide', 'Get started'],
      ['guide/tickets', 'Work with tickets'],
      ['guide/organizations', 'Work in several organizations'],
      ['guide/projects', 'Projects'],
      ['guide/filter-expressions', 'Filter expressions'],
      ['guide/ticket-types', 'Ticket types and templates'],
    ],
  },
  {
    title: 'Run Taskmigo',
    text: 'For the person who installs it on Kubernetes and keeps it available.',
    links: [
      ['self-hosting', 'Before you install'],
      ['self-hosting/install', 'Install on Kubernetes'],
      ['self-hosting/redis', 'Connect Redis'],
      ['self-hosting/rabbitmq', 'Connect RabbitMQ'],
      ['self-hosting/troubleshooting', 'Troubleshooting'],
    ],
  },
  {
    title: 'Build on Taskmigo',
    text: 'For developers who call the API or change the code.',
    links: [
      ['developers/api', 'API basics'],
      ['developers/api-reference/ticket/list-tickets', 'API reference'],
      ['developers/access-policies', 'Access policies'],
      ['developers/run-from-source', 'Run from source'],
    ],
  },
] as const;

function Decision({ allowed }: { allowed: boolean }) {
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-sm font-medium ${
        allowed
          ? 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200'
          : 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
      }`}
    >
      {allowed ? 'Allowed' : 'Not allowed'}
    </span>
  );
}

function Home() {
  const version = versions.find(({ id }) => id === latestVersion);

  return (
    <HomeLayout {...baseOptions()} links={[{ text: 'Docs', url: docsPath(), active: 'nested-url' }]}>
      <main className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div>
            <h1 className="text-[clamp(2.75rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-balance">
              Work, made clear.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-fd-muted-foreground">
              Taskmigo is a self-hosted workspace for your team's tickets. You decide what they record, you can find
              exactly the ones you need, and each of your organizations keeps its own or shares a project.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <DocsLink
                to="guide"
                className="inline-flex min-h-11 items-center rounded-md bg-fd-primary px-5 font-medium text-fd-primary-foreground hover:opacity-90"
              >
                Read the user guide
              </DocsLink>
              <DocsLink
                to="self-hosting"
                className="inline-flex min-h-11 items-center rounded-md border px-5 font-medium hover:bg-fd-accent hover:text-fd-accent-foreground"
              >
                Install Taskmigo
              </DocsLink>
            </div>
            {version?.note ? (
              <p className="mt-6 text-sm text-fd-muted-foreground">
                {latestVersion} is a pre-release. You can try it, but it is not ready for data you need to keep.
              </p>
            ) : null}
          </div>
          <FilterDemo />
        </section>

        <section className="border-t py-14 sm:py-20">
          <h2 className="max-w-[24ch] text-3xl font-semibold leading-tight tracking-[-0.03em] text-balance sm:text-4xl">
            Change the form. Old tickets stay as they were.
          </h2>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-fd-muted-foreground">
            Each kind of ticket has a template that lists its fields. Changing the template creates a new version for
            new tickets. Every existing ticket keeps the fields, labels and rules it was written with. Labels can be in
            English, Vietnamese and Japanese, so everyone reads the same ticket in their own language.{' '}
            <DocsLink to="guide/ticket-types" className={textLink}>
              How templates work
            </DocsLink>
          </p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border bg-fd-border md:grid-cols-2">
            {versionsOfBug.map(({ ticket, created, fields }) => (
              <article key={ticket} className="bg-fd-background p-6 sm:p-8">
                <h3 className="font-semibold">{ticket}</h3>
                <p className="mt-1 text-sm text-fd-muted-foreground">{created}</p>
                <dl className="mt-6 space-y-4 text-sm">
                  {fields.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-fd-muted-foreground">{label}</dt>
                      <dd className="mt-0.5 font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-8 border-t py-14 sm:py-20 lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em] text-balance sm:text-4xl">
              Nobody sees more than they should.
            </h2>
            <p className="mt-4 leading-relaxed text-fd-muted-foreground">
              Access starts at nothing. Rules allow or deny, and one deny outweighs every allow. Tickets that a person
              may not see are missing from their lists and from the totals too.
            </p>
            <p className="mt-4">
              <DocsLink to="guide/access" className={textLink}>
                How access is decided
              </DocsLink>
            </p>
          </div>
          <dl className="divide-y self-start rounded-xl border">
            {[
              ['Allow', 'Read tickets', 'object.createdBy == principal.id'],
              ['Deny', 'Change a deleted person', 'object.status == "RETAINED"'],
              ['Deny', 'Delete your own account', 'object.id == principal.id'],
            ].map(([effect, action, policy]) => (
              <div key={policy} className="grid gap-x-6 gap-y-1 p-5 sm:grid-cols-[1fr_auto] sm:items-baseline">
                <dt className="font-medium">
                  <span className={effect === 'Deny' ? 'text-red-700 dark:text-red-300' : 'text-green-800 dark:text-green-300'}>
                    {effect}:
                  </span>{' '}
                  {action}
                </dt>
                <dd className="font-mono text-sm text-fd-muted-foreground">{policy}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="grid gap-8 border-t py-14 sm:py-20 lg:grid-cols-[7fr_5fr] lg:gap-14">
          <div className="self-start overflow-hidden rounded-xl border max-lg:order-last">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-fd-card p-5">
              <p className="min-w-0 font-medium">Ada edits a high priority ticket</p>
              <Decision allowed={false} />
            </div>
            <ol className="divide-y">
              {decisionSteps.map(({ step, allowed, rule, reason }, index) => (
                <li key={step} className="p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium">
                      {index + 1}. {step}
                    </span>
                    <Decision allowed={allowed} />
                  </div>
                  <p className="mt-3 font-mono text-sm break-words">{rule}</p>
                  <p className="mt-1 text-sm text-fd-muted-foreground">{reason}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em] text-balance sm:text-4xl">
              When the answer is no, see why.
            </h2>
            <p className="mt-4 leading-relaxed text-fd-muted-foreground">
              Every decision is recorded with the rule behind it and the values it compared. Before you add a rule, test
              it on requests you make up and see what would change.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <DocsLink to="guide/acl-log" className={textLink}>
                Look up a decision
              </DocsLink>
              <DocsLink to="guide/statement-playground" className={textLink}>
                Test an access rule
              </DocsLink>
            </p>
          </div>
        </section>

        <section className="border-t py-14 sm:py-20">
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
            Documentation for {latestVersion}
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {guides.map(({ title, text, links }) => (
              <div key={title}>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground md:min-h-16">{text}</p>
                <ul className="mt-4 border-t">
                  {links.map(([path, label]) => (
                    <li key={path} className="border-b">
                      <DocsLink to={path} className="flex min-h-11 items-center font-medium hover:text-fd-primary">
                        {label}
                      </DocsLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-8 text-sm text-fd-muted-foreground sm:px-8">
          <span className="mr-auto">Taskmigo</span>
          {versions.map(({ id }) => (
            <Link key={id} to={docsPath('', id) as '/docs/$'} className="hover:text-fd-foreground">
              {id} docs
            </Link>
          ))}
          <a href={productRepository} className="hover:text-fd-foreground">
            Source code
          </a>
          <a href={`${productRepository}/issues`} className="hover:text-fd-foreground">
            Report a problem
          </a>
        </div>
      </footer>
    </HomeLayout>
  );
}
