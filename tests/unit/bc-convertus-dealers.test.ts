import { describe, it, expect } from 'vitest';
import { DEALERS } from '@/config/dealers';
import { POLITE_DEALER_COOLDOWN_MS, REGISTERED_DEALERS } from '../../lib/discovery/dealers';

describe('Lower Mainland & Fraser Valley BC Convertus Dealers', () => {
  const TARGET_BC_DEALERS = [
    {
      id: 'granville-toyota',
      name: 'Granville Toyota',
      city: 'Vancouver',
      baseUrl: 'https://www.granvilletoyota.ca',
    },
    {
      id: 'openroad-toyota-port-moody',
      name: 'OpenRoad Toyota Port Moody',
      city: 'Port Moody',
      baseUrl: 'https://www.openroadtoyotaportmoody.com',
    },
    {
      id: 'abbotsford-toyota',
      name: 'Abbotsford Toyota',
      city: 'Abbotsford',
      baseUrl: 'https://www.abbotsfordtoyota.com',
    },
    {
      id: 'valley-toyota',
      name: 'Valley Toyota',
      city: 'Chilliwack',
      baseUrl: 'https://www.valleytoyota.ca',
    },
  ];

  it('has zero duplicate dealer IDs or slugs in DEALERS', () => {
    const entries = Object.entries(DEALERS);
    const ids = entries.map(([, dealer]) => dealer.id);
    const keys = entries.map(([key]) => key);

    expect(new Set(ids).size).toBe(entries.length);
    expect(new Set(keys).size).toBe(entries.length);
    for (const [key, dealer] of entries) {
      expect(key).toBe(dealer.id);
    }
  });

  it('includes all 4 Lower Mainland & Fraser Valley BC dealers with valid HTTPS URLs, BC province, and enabled=true', () => {
    for (const target of TARGET_BC_DEALERS) {
      const dealer = DEALERS[target.id];
      expect(dealer).toBeDefined();
      expect(dealer.id).toBe(target.id);
      expect(dealer.name).toBe(target.name);
      expect(dealer.city).toBe(target.city);
      expect(dealer.province).toBe('BC');
      expect(dealer.adapter).toBe('convertus');
      expect(dealer.enabled).toBe(true);
      expect(dealer.baseUrl).toBe(target.baseUrl);
      expect(dealer.baseUrl).toMatch(/^https:\/\//);
      expect(dealer.apiEndpoint).toMatch(/^https:\/\//);
    }
  });

  it('registers all 4 BC dealers as active in REGISTERED_DEALERS and enforces polite cooldown >= 4000ms', () => {
    expect(POLITE_DEALER_COOLDOWN_MS).toBeGreaterThanOrEqual(4000);

    for (const target of TARGET_BC_DEALERS) {
      const registered = REGISTERED_DEALERS.find((d) => d.dealerCode === target.id);
      expect(registered).toBeDefined();
      expect(registered?.province).toBe('BC');
      expect(registered?.platform).toBe('convertus');
      expect(registered?.endpointUrl).toMatch(/^https:\/\//);
    }
  });
});
