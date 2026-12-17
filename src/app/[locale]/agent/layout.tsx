import { SectionNav } from '@/components/layout/section-nav';
import { RequireRole } from '@/components/states/require-role';

export default function AgentLayout({ children }: LayoutProps<'/[locale]/agent'>) {
  return (
    <div className="container-page py-8 md:py-12">
      <RequireRole roles={['agent']}>
        <SectionNav
          items={[
            { key: 'dashboard', href: '/agent', exact: true },
            { key: 'listings', href: '/agent/listings' },
            { key: 'viewings', href: '/agent/viewings' },
            { key: 'messages', href: '/messages' },
          ]}
        />
        {children}
      </RequireRole>
    </div>
  );
}
