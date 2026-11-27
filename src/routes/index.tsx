import { createFileRoute, redirect } from '@tanstack/react-router';
import { meta } from '@/components/app/primitives';
export const Route = createFileRoute('/')({
  head: () => meta('Your plant universe', 'Identify, care for, monitor and grow your personal plant collection.'),
  beforeLoad: () => { throw redirect({ to: '/dashboard' }); },
});
