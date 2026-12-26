'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type MediaFile = {
  name: string;
  path: string;
  url: string;
  size: number;
  updatedAt: string | null;
  references?: { schema_name: string; table_name: string; column_name: string; reference_count: number }[];
  scanState: 'pending' | 'scanning' | 'safe' | 'used' | 'error';
  scanError?: string;
};

const BUCKET = 'portfolio-media';
const PAGE_SIZE = 100;

export default function AdminMediaLibraryPage() {
  const [authorized, setAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState<'all' | 'used' | 'safe' | 'pending'>('all');
  const [busyPath, setBusyPath] = useState('');

  const verify = useCallback(async () => {
    if (!supabase) { setAuthLoading(false); return; }
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) { setAuthorized(false); setAuthLoading(false); return; }
    const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    setAuthorized(!error && Boolean(data?.user_id));
    setAuthLoading(false);
  }, []);

  useEffect(() => { void verify(); }, [verify]);

  const listFolder = useCallback(async (folder: string, depth = 0): Promise<MediaFile[]> => {
    if (!supabase || depth > 12) return [];
    const output: MediaFile[] = [];
    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { data, error } = await supabase.storage.from(BUCKET).list(folder, {
        limit: PAGE_SIZE,
        offset,
        sortBy: { column: 'created_at', order: 'desc' },
      });
      if (error) throw error;
      const entries = data || [];
      for (const entry of entries) {
        const path = folder ? folder + '/' + entry.name : entry.name;
        if (!entry.id && !entry.metadata) {
          output.push(...await listFolder(path, depth + 1));
        } else {
          const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
          output.push({
            name: entry.name,
            path,
            url: publicData.publicUrl,
            size: Number(entry.metadata?.size || 0),
            updatedAt: entry.updated_at || entry.created_at || null,
            scanState: 'pending',
          });
        }
      }
      if (entries.length < PAGE_SIZE) break;
    }
    return output;
  }, []);

  const refresh = useCallback(async () => {
    if (!supabase || !authorized) return;
    setLoading(true);
    setNotice('');
    try {
      const items = await listFolder('');
      setFiles(items.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')));
      setNotice(items.length + ' files loaded from ' + BUCKET + '. Run reference scan before deleting any file.');
    } catch (error: any) {
      setNotice('Storage listing failed: ' + (error?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [authorized, listFolder]);

  useEffect(() => { if (authorized) void refresh(); }, [authorized, refresh]);

  const scanOne = useCallback(async (file: MediaFile) => {
    if (!supabase) return;
    setFiles(current => current.map(item => item.path === file.path ? { ...item, scanState: 'scanning', scanError: undefined } : item));
    const { data, error } = await supabase.rpc('find_portfolio_media_references', { p_media_path: file.path });
    if (error) {
      setFiles(current => current.map(item => item.path === file.path ? { ...item, scanState: 'error', scanError: error.message } : item));
      return;
    }
    const refs = (data || []) as MediaFile['references'];
    setFiles(current => current.map(item => item.path === file.path ? { ...item, references: refs, scanState: refs?.length ? 'used' : 'safe' } : item));
  }, []);

  const scanAll = useCallback(async () => {
    if (!supabase || !files.length) return;
    setNotice('Scanning all database text and JSON fields. Deletion stays locked if any scan fails.');
    for (let start = 0; start < files.length; start += 5) {
      await Promise.all(files.slice(start, start + 5).map(scanOne));
    }
    setNotice('Reference scan finished. Only files marked SAFE can be deleted.');
  }, [files, scanOne]);

  const removeFile = useCallback(async (file: MediaFile) => {
    if (!supabase || file.scanState !== 'safe' || !confirm('Permanently delete this unreferenced image from Supabase Storage?\n\n' + file.path)) return;
    setBusyPath(file.path);
    const { error } = await supabase.storage.from(BUCKET).remove([file.path]);
    if (error) setNotice('Delete failed: ' + error.message);
    else {
      setFiles(current => current.filter(item => item.path !== file.path));
      setNotice('Deleted ' + file.name + '.');
    }
    setBusyPath('');
  }, []);

  const downloadFile = useCallback(async (file: MediaFile) => {
    setBusyPath(file.path);
    setNotice('Preparing download: ' + file.name);
    try {
      const response = await fetch(file.url);
      if (!response.ok) throw new Error('Image download failed (' + response.status + ').');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      setNotice('Download started: ' + file.name);
    } catch (error: any) {
      setNotice('Download failed: ' + (error?.message || 'Unable to download image.'));
    } finally {
      setBusyPath('');
    }
  }, []);

  const replaceFile = useCallback(async (file: MediaFile, replacement: File) => {
    if (!supabase) return;
    if (!replacement.type.startsWith('image/')) {
      setNotice('Please select a valid image file.');
      return;
    }
    if (!confirm('Replace this image in Supabase Storage? The existing file path and URL will remain the same.\\n\\n' + file.path)) return;
    setBusyPath(file.path);
    setNotice('Replacing image: ' + file.name);
    const { error } = await supabase.storage.from(BUCKET).upload(file.path, replacement, {
      upsert: true,
      contentType: replacement.type,
      cacheControl: '3600',
    });
    if (error) {
      setNotice('Replace failed: ' + error.message);
    } else {
      setFiles(current => current.map(item => item.path === file.path ? {
        ...item,
        size: replacement.size,
        updatedAt: new Date().toISOString(),
        url: item.url.split('?')[0] + '?v=' + Date.now(),
        scanState: 'pending',
        references: undefined,
        scanError: undefined,
      } : item));
      setNotice('Image replaced successfully: ' + file.name + '. Existing CMS references are preserved. Run reference scan again before any deletion.');
    }
    setBusyPath('');
  }, []);

  const copyUrl = useCallback(async (file: MediaFile) => {
    try {
      await navigator.clipboard.writeText(file.url);
      setNotice('Image URL copied. Paste it into the relevant CMS image field to replace an image.');
    } catch {
      setNotice('Clipboard access was blocked. Copy this URL manually: ' + file.url);
    }
  }, []);

  const visible = useMemo(() => files.filter(file => {
    if (filter === 'all') return true;
    if (filter === 'used') return file.scanState === 'used';
    if (filter === 'safe') return file.scanState === 'safe';
    return file.scanState === 'pending' || file.scanState === 'scanning' || file.scanState === 'error';
  }), [files, filter]);

  if (authLoading) return <main className="admin-wrap"><div className="admin-box">Checking administrator access…</div></main>;
  if (!authorized) return <main className="admin-wrap"><div className="admin-box"><h1>Administrator access required</h1><p>Sign in with an account listed in admin_users.</p><Link className="btn" href="/admin">Open Website Admin</Link></div></main>;

  return <main className="admin-wrap">
    <div className="admin-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div><div className="eyebrow">ANAIRA CMS · STORAGE</div><h1 style={{ margin: '8px 0' }}>Universal Media Library</h1><p style={{ color: 'var(--muted)', fontSize: 13 }}>Browse, inspect, reuse and safely remove portfolio-media images.</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Link className="btn" href="/admin">← Website Admin</Link><button className="filter" disabled={loading} onClick={() => void refresh()}>{loading ? 'Refreshing…' : 'Refresh files'}</button><button className="btn" disabled={loading || !files.length} onClick={() => void scanAll()}>Scan references</button></div>
      </div>
      {notice && <p className="notice" style={{ marginTop: 16, overflowWrap: 'anywhere' }}>{notice}</p>}
      <div className="filters" style={{ margin: '18px 0' }}>
        {(['all', 'used', 'safe', 'pending'] as const).map(key => <button key={key} className={'filter ' + (filter === key ? 'active' : '')} onClick={() => setFilter(key)}>{key === 'all' ? 'All' : key === 'used' ? 'In use' : key === 'safe' ? 'Safe to delete' : 'Needs scan'} ({files.filter(f => key === 'all' || (key === 'used' ? f.scanState === 'used' : key === 'safe' ? f.scanState === 'safe' : ['pending', 'scanning', 'error'].includes(f.scanState))).length})</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))', gap: 14 }}>
        {visible.map(file => <article key={file.path} style={{ border: '1px solid #d8cbaa', borderRadius: 10, overflow: 'hidden', background: '#fffdf7' }}>
          <div style={{ height: 155, background: '#eee8da', display: 'grid', placeItems: 'center' }}><img src={file.url} alt={file.name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/></div>
          <div style={{ padding: 12, color: '#173b2d' }}>
            <strong style={{ display: 'block', fontSize: 13, overflowWrap: 'anywhere' }}>{file.name}</strong>
            <small style={{ display: 'block', color: '#66736b', marginTop: 5 }}>{file.size ? (file.size / 1024 / 1024).toFixed(2) + ' MB' : 'Size unavailable'} · {file.updatedAt ? new Date(file.updatedAt).toLocaleDateString() : 'Date unavailable'}</small>
            <p style={{ fontSize: 12, margin: '9px 0', color: file.scanState === 'safe' ? '#176b42' : file.scanState === 'used' ? '#9b5a10' : '#66736b' }}>{file.scanState === 'safe' ? 'No database references found' : file.scanState === 'used' ? 'Referenced in ' + file.references?.length + ' location(s)' : file.scanState === 'error' ? 'Scan failed — deletion blocked' : file.scanState === 'scanning' ? 'Scanning references…' : 'Not scanned yet'}</p>
            {file.references?.map(ref => <small key={ref.schema_name + ref.table_name + ref.column_name} style={{ display: 'block', color: '#66736b', overflowWrap: 'anywhere' }}>{ref.table_name}.{ref.column_name} · {ref.reference_count}</small>)}
            {file.scanError && <small style={{ color: '#a33' }}>{file.scanError}</small>}
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 12 }}>
              <button className="filter" disabled={busyPath === file.path} onClick={() => void downloadFile(file)}>{busyPath === file.path ? 'Working…' : 'Download image'}</button>
              <button className="filter" onClick={() => void copyUrl(file)}>Copy URL</button>
              <label className="filter" style={{ cursor: busyPath === file.path ? 'not-allowed' : 'pointer', opacity: busyPath === file.path ? 0.6 : 1 }}>
                Replace image
                <input
                  type="file"
                  accept="image/*"
                  disabled={busyPath === file.path}
                  aria-label={'Replace ' + file.name}
                  style={{ display: 'none' }}
                  onChange={event => {
                    const selected = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    if (selected) void replaceFile(file, selected);
                  }}
                />
              </label>
              <button className="filter" disabled={file.scanState !== 'safe' || busyPath === file.path} onClick={() => void removeFile(file)}>{busyPath === file.path ? 'Deleting…' : 'Delete unused'}</button>
            </div>
          </div>
        </article>)}
      </div>
      {!visible.length && <p style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>{loading ? 'Loading media…' : 'No files in this filter.'}</p>}
      <p style={{ marginTop: 22, fontSize: 12, color: 'var(--muted)' }}>Safety rule: delete is enabled only after the database scanner succeeds and reports zero references across public-schema text, character and JSON columns. Replace image uploads a new image over the same storage path, preserving existing CMS references. The file returns to Needs scan after replacement.</p>
    </div>
  </main>;
}
