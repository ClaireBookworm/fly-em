import WiringGame from '@/components/games/wiring';
import '../games.css';
export const metadata = {
  title: 'Which wiring did the work? · Fly/EM',
  description:
    'Teach three systems to classify leftward and rightward motion, then test whether fly wiring contributes to their answers.',
};
export default function Page() {
  return <WiringGame />;
}
