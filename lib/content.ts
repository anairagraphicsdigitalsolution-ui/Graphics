import { seedProjects, defaultSettings, type Project } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import type { AboutPageContent } from '@/lib/about-content';

export type PortfolioSettings = typeof defaultSettings & {
  [key: string]: any; // CMS stores additional editable setting keys not yet modeled in the static schema.
  about_page?: Partial<AboutPageContent>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function getPortfolioContent(): Promise<{
  settings: PortfolioSettings;
  projects: Project[];
}> {
  let settings: PortfolioSettings = defaultSettings;
  let projects: Project[] = seedProjects;

  if (supabase) {
    const [settingsResult, projectsResult] = await Promise.all([
      supabase.from('site_settings').select('value').eq('id', 'main').maybeSingle(),
      supabase.from('projects').select('*').order('sort_order'),
    ]);

    const remoteSettings: unknown = settingsResult.data?.value;
    if (isRecord(remoteSettings)) {
      const remoteAbout = remoteSettings.about_page;
      settings = {
        ...defaultSettings,
        ...remoteSettings,
        ...(isRecord(remoteAbout) ? { about_page: remoteAbout as Partial<AboutPageContent> } : {}),
      } as PortfolioSettings;
    }

    if (projectsResult.data?.length) {
      projects = projectsResult.data as Project[];
    }
  }

  return { settings, projects };
}
