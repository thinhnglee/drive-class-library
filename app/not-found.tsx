import { text } from '../lib/text.ts';
import Message from './_student/Message.tsx';
import Shell from './_student/Shell.tsx';

// Also what a student sees when the signature in a link is wrong.
export default function NotFound() {
  return <Shell><Message title={text.notFoundTitle} help={text.notFoundHelp} /></Shell>;
}
