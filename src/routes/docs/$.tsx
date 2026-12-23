import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import type { OpenAPIPageProps } from 'fumadocs-openapi/ui';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { Suspense, use } from 'react';
import { OpenAPIPage } from '@/components/api-page';
import { useMDXComponents } from '@/components/mdx';
import { docsClient } from '@/lib/collections';
import { appName, getPageImageUrl, gitConfig, siteUrl } from '@/lib/shared';
import { source } from '@/lib/source';

export const Route = createFileRoute('/docs/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/').filter(Boolean) ?? [];
    const data = await loader({ data: slugs });
    if (data.type === 'docs') await docsClient.getPage(data.path)?.preload();
    return data;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const title = `${loaderData.title} | ${appName} ${params._splat?.split('/')[0]} docs`;

    return {
      meta: [
        { title },
        { name: 'description', content: loaderData.description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: loaderData.description },
        { property: 'og:image', content: `${siteUrl}${loaderData.imageUrl}` },
      ],
      links: [{ rel: 'canonical', href: `${siteUrl}${loaderData.url}/` }],
    };
  },
});

const loader = createServerFn({
  method: 'GET',
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = source.getPage(slugs);
    if (!page) throw notFound();

    const shared = {
      url: page.url,
      title: page.data.title ?? '',
      description: page.data.description,
      imageUrl: getPageImageUrl(page).url,
      markdownUrl: `${page.url}.md`,
    };

    if ('getOpenAPIPageProps' in page.data && typeof page.data.getOpenAPIPageProps === 'function') {
      return {
        ...shared,
        type: 'openapi' as const,
        // Plain JSON, serialized because its schema type is recursive.
        props: JSON.stringify(page.data.getOpenAPIPageProps()),
      };
    }

    return {
      ...shared,
      type: 'docs' as const,
      path: page.path,
    };
  });

type PageData = Awaited<ReturnType<typeof loader>>;

function PageActions({ markdownUrl, githubUrl }: { markdownUrl: string; githubUrl?: string }) {
  return (
    <div className="flex flex-row gap-2 items-center border-b pb-6 [p+&]:-mt-4">
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      {/* Some browsers download .md files, so the page opens as plain text. */}
      <ViewOptionsPopover markdownUrl={`${markdownUrl}.txt`} githubUrl={githubUrl} />
    </div>
  );
}

function Content({ data }: { data: Extract<PageData, { type: 'docs' }> }) {
  const page = docsClient.getPage(data.path);
  if (!page) throw new Error(`unknown page: ${data.path}`);

  const { toc } = use(page.load());
  const MDX = page.body;

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{data.title}</DocsTitle>
      <DocsDescription>{data.description}</DocsDescription>
      <PageActions
        markdownUrl={data.markdownUrl}
        githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${encodeURI(data.path)}`}
      />
      <DocsBody>
        <MDX components={useMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

function Page() {
  const data = Route.useLoaderData();

  if (data.type === 'openapi') {
    return (
      <DocsPage full>
        <DocsTitle>{data.title}</DocsTitle>
        <PageActions markdownUrl={data.markdownUrl} />
        <DocsBody>
          <OpenAPIPage {...(JSON.parse(data.props) as OpenAPIPageProps)} />
        </DocsBody>
      </DocsPage>
    );
  }

  return (
    <Suspense>
      <Content data={data} />
    </Suspense>
  );
}
