import React from 'react';
import type { Metadata } from 'next';
import LegalPage from '../legal/page';
import { buildHostAwarePageMetadata } from '@/lib/seo/host-metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/terms',
    caTitle: 'Terms of Service, Legal Safe Harbors & Disclaimers | ToyotaWaits',
    caDescription:
      'Terms of service, nominative fair use disclaimers, crowdsourced wait-time estimations, and dealer pricing disclosures.',
    usTitle: 'Terms of Service, Legal Safe Harbors & Disclaimers | ToyotaWaits',
    usDescription:
      'Terms of service, nominative fair use disclaimers, crowdsourced wait-time estimations, and US dealer pricing & ADM disclosures.',
    caSiteName: 'ToyotaWaits',
    type: 'website',
  });
}

export default function TermsPage() {
  return <LegalPage />;
}
