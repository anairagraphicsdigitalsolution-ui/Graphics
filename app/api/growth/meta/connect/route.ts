import {NextRequest} from 'next/server';
import {randomBytes} from 'crypto';
import {apiJson,growthContext,requireGrowthRole} from '@/lib/growth-server';
import {hashState} from '@/lib/growth-crypto';
import {getWorkspaceIntegration} from '@/lib/growth-integrations';

export const runtime='nodejs';

const asNonEmptyString=(value:unknown):string|undefined =>
  typeof value==='string' && value.trim() ? value.trim() : undefined;

export async function POST(req:NextRequest) {
  const c=await growthContext(req);
  if('response' in c) return c.response;

  const body:unknown=await req.json().catch(()=>({}));
  const organizationId =
    body && typeof body==='object' && 'organizationId' in body
      ? (body as {organizationId?:unknown}).organizationId
      : undefined;
  const orgId=typeof organizationId==='string' ? organizationId.trim() : '';

  if(!orgId) return apiJson({error:'Organization is required.'},400);
  if(!await requireGrowthRole(c.db,c.userId,orgId,['owner','manager'])) {
    return apiJson({error:'Workspace manager permission required.'},403);
  }

  const meta=await getWorkspaceIntegration(c.db,orgId,'meta');
  const appId=asNonEmptyString(meta.credentials.app_id)||asNonEmptyString(process.env.META_APP_ID);
  const redirect=asNonEmptyString(meta.settings.redirect_uri)||asNonEmptyString(process.env.META_REDIRECT_URI);
  const version=asNonEmptyString(meta.settings.graph_api_version)||asNonEmptyString(process.env.META_GRAPH_API_VERSION);

  if(!appId||!redirect||!version) {
    return apiJson({error:'Meta OAuth is not configured. Add App ID, OAuth Redirect URL and Graph API version under Integrations or use server environment variables.'},503);
  }

  const state=randomBytes(32).toString('hex');
  const {error}=await c.db.from('growth_oauth_states').insert({
    organization_id:orgId,
    user_id:c.userId,
    provider:'meta',
    state_hash:hashState(state),
    expires_at:new Date(Date.now()+10*60*1000).toISOString()
  });
  if(error) return apiJson({error:'Could not start secure OAuth session.'},500);

  const url=new URL(`https://www.facebook.com/${version}/dialog/oauth`);
  url.searchParams.set('client_id',appId);
  url.searchParams.set('redirect_uri',redirect);
  url.searchParams.set('state',state);
  url.searchParams.set('response_type','code');
  url.searchParams.set('scope','pages_show_list,pages_read_engagement,pages_manage_posts,pages_manage_metadata,pages_manage_engagement,pages_messaging,leads_retrieval,instagram_basic,instagram_content_publish,instagram_manage_comments,instagram_manage_messages,instagram_manage_insights,read_insights,ads_read,ads_management,business_management');
  return apiJson({url:url.toString()});
}
