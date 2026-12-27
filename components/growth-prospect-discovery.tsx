'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

type Prospect = {
  id: string;
  company_name: string;
  website: string | null;
  email: string | null;
  phone: string | null;
  industry: string | null;
  location: string | null;
  status: string;
};

type DiscoveryResult = {
  runId: string;
  discovered: number;
  saved: number;
  duplicates: number;
  skipped: number;
  prospects: Prospect[];
  notice?: string;
};

export default function GrowthProspectDiscovery({ organizationId }: { organizationId: string }) {
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [keywords, setKeywords] = useState('');
  const [maxResults, setMaxResults] = useState('20');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DiscoveryResult | null>(null);

  async function discover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId || !industry.trim() || !location.trim()) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('Your session has expired. Sign in again.');
      const response = await fetch('/api/growth/prospect-discovery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          organizationId,
          industry: industry.trim(),
          location: location.trim(),
          keywords: keywords.trim(),
          maxResults: Number(maxResults),
        }),
        cache: 'no-store',
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Prospect discovery failed.');
      setResult(payload as DiscoveryResult);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Prospect discovery failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="growth-panel" aria-labelledby="growth-prospect-discovery-title">
      <div className="growth-panel-head">
        <div>
          <h2 id="growth-prospect-discovery-title">AI Business Prospect Discovery</h2>
          <p>Find publicly indexed business websites by industry and location, then save enriched prospects into this workspace.</p>
        </div>
        <span className="status-pill status-success">Human review</span>
      </div>
      <form className="growth-content-form" onSubmit={discover}>
        <input
          aria-label="Target industry"
          value={industry}
          onChange={event => setIndustry(event.target.value)}
          placeholder="Industry (e.g. hotels, clinics, retailers)"
          maxLength={100}
          required
        />
        <input
          aria-label="Target location"
          value={location}
          onChange={event => setLocation(event.target.value)}
          placeholder="Target location (e.g. Kullu, Himachal Pradesh)"
          maxLength={120}
          required
        />
        <input
          aria-label="Additional search keywords"
          value={keywords}
          onChange={event => setKeywords(event.target.value)}
          placeholder="Optional keywords (e.g. independent, family-owned)"
          maxLength={180}
        />
        <select aria-label="Maximum results" value={maxResults} onChange={event => setMaxResults(event.target.value)}>
          <option value="10">Up to 10 websites</option>
          <option value="20">Up to 20 websites</option>
          <option value="30">Up to 30 websites</option>
          <option value="50">Up to 50 websites</option>
        </select>
        <button className="btn" type="submit" disabled={busy || !organizationId || !industry.trim() || !location.trim()}>
          {busy ? 'Searching and enriching…' : 'Discover business prospects'}
        </button>
      </form>
      {error && <p className="notice" role="alert">{error}</p>}
      {result && (
        <div className="growth-rows" aria-live="polite">
          <div className="growth-stats">
            <div><strong>{result.discovered}</strong><span>Search results</span></div>
            <div><strong>{result.saved}</strong><span>New prospects saved</span></div>
            <div><strong>{result.duplicates}</strong><span>Duplicates</span></div>
            <div><strong>{result.skipped}</strong><span>Skipped</span></div>
          </div>
          <p className="notice">{result.notice || 'Prospects saved. Review the evidence before qualifying or converting them.'}</p>
          {result.prospects.length > 0 ? result.prospects.map(prospect => (
            <article className="growth-row" key={prospect.id}>
              <div>
                <b>{prospect.company_name}</b>
                <span>{prospect.website || 'Website unavailable'}</span>
                <small>{[prospect.industry, prospect.location].filter(Boolean).join(' · ')}</small>
                <small>{[prospect.email, prospect.phone].filter(Boolean).join(' · ') || 'No public contact details found'}</small>
              </div>
              <span className="status-pill status-warning">Review required</span>
            </article>
          )) : <p>No new prospects were saved in this run. Check duplicates, skipped results or provider configuration.</p>}
          <small>Discovery uses public search results and bounded website enrichment. Contact details may be inaccurate. No outreach is sent and no contact consent is assumed.</small>
        </div>
      )}
    </section>
  );
}
