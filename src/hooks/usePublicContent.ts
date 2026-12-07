import { useMemo } from 'react';
import { localizeContent, pageLanguage } from '../i18n';
import { useContent } from './useContent';

export function usePublicContent() {
  const { content } = useContent();
  const language = pageLanguage();
  return useMemo(() => ({ content: localizeContent(content, language) }), [content, language]);
}
