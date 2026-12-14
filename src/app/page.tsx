import React from 'react';
import { FOLIO_DATA } from '@/data/folioData';
import { FolioDashboard } from '@/components/FolioDashboard';

export default async function HomePage() {
  // Server Component entry: loads the structured dataset on the server and streams to the interactive dashboard
  const dataset = FOLIO_DATA;
  return <FolioDashboard data={dataset} />;
}
