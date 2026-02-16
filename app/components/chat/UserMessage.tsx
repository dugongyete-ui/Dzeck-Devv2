import { modificationsRegex } from '~/utils/diff';
import { Markdown } from './Markdown';

interface UserMessageProps {
  content: string;
}

export function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="overflow-hidden pt-[4px]">
      <Markdown limitedMarkdown>{sanitizeUserMessage(content)}</Markdown>
    </div>
  );
}

function sanitizeUserMessage(content: string) {
  return content
    .replace(modificationsRegex, '')
    .replace(/<project_memory>[\s\S]*?<\/project_memory>/g, '')
    .replace(/<runtime_errors>[\s\S]*?<\/runtime_errors>/g, '')
    .replace(/<artifact_format_reminder>[\s\S]*?<\/artifact_format_reminder>/g, '')
    .replace(/\[Remember:.*?\]/gs, '')
    .trim();
}
