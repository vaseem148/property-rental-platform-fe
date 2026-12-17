import { SectionNav } from '@/components/layout/section-nav';
import { RequireRole } from '@/components/states/require-role';

export default function AccountLayout({ children }: LayoutProps<'/[locale]/account'>) {
  return (
    <div className="container-page py-8 md:py-12">
      <RequireRole roles={['tenant']}>
        <SectionNav
          items={[
            { key: 'favourites', href: '/account/favourites' },
            { key: 'viewings', href: '/account/viewings' },
            { key: 'savedSearches', href: '/account/searches' },
          ]}
        />
        {children}
      </RequireRole>
    </div>
  );
}
