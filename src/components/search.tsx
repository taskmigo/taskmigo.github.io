'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';
import type { SharedProps } from 'fumadocs-ui/contexts/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useLocation } from '@tanstack/react-router';
import { latestVersion, versions } from '@/lib/versions';

export default function DefaultSearchDialog(props: SharedProps) {
  // Search the version that is open, or the latest one outside the docs.
  const segment = useLocation({ select: (location) => location.pathname.split('/')[2] });
  const search = useStaticSearch({
    tag: versions.some(({ id }) => id === segment) ? segment : latestVersion,
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
