import React from 'react';
import type { Metadata } from 'next';
import { buildHostAwarePageMetadata } from '@/lib/seo/host-metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/submit',
    caTitle: 'Submit Wait Time (Anonymous) | ToyotaWaits.ca',
    caDescription:
      'Contribute your Toyota reservation deposit or vehicle delivery date anonymously to help Canadian buyers track genuine allocation wait times.',
    usTitle: 'Submit Allocation & Markup Report (Anonymous) | ToyotaWaits',
    usDescription:
      'Contribute your US Toyota allocation timeline or dealer markup (ADM) report anonymously to help buyers track real wait times and MSRP dealers.',
    type: 'website',
  });
}

export default function SubmitLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
