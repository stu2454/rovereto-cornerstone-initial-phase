import AppShell from '@/components/AppShell';

export default function Home({
  searchParams,
}: {
  searchParams: { readonly?: string };
}) {
  const isReadOnly = searchParams.readonly === 'true';
  return <AppShell readOnly={isReadOnly} />;
}
