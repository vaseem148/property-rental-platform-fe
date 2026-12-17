import { SectionNav } from '@/components/layout/section-nav';
import { RequireRole } from '@/components/states/require-role';

export default function AdminLayout({ children }: LayoutProps<'/[locale]/admin'>) {
  return (
    <div className="container-page py-8 md:py-12">
      <RequireRole roles={['admin']}>
        <SectionNav
          items={[
            { key: 'admin', href: '/admin', exact: true },
            { key: 'moderation', href: '/admin/listings' },
            { key: 'users', href: '/admin/users' },
          ]}
        />
        {children}
      </RequireRole>
    </div>
  );
}
