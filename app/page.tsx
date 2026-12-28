import { text } from '../lib/text.ts';
import Message from './_student/Message.tsx';
import Shell from './_student/Shell.tsx';

export default function Home() {
  return <Shell><Message title={text.homeTitle} help={text.homeHelp} /></Shell>;
}
