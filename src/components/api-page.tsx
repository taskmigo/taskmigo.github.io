'use client';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';

// The website has no Taskmigo server to send requests to, so it documents operations without a playground.
export const OpenAPIPage = createOpenAPIPage({
  playground: { enabled: false },
});
