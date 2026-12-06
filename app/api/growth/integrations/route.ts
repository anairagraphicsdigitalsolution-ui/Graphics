import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthRole } from '@/lib/growth-server';
import { decryptSecret, encryptSecret } from '@/lib/growth-crypto';

type JsonRecord = Record<string, unknown>;
type ProviderSpec = { label: string; secret: string[]; settings: string[] };
type IntegrationRow = {
  id: string; provider: string; display_name: string | null; encrypted_credentials: string | null;
  settings: JsonRecord | null; connection_status: string; last_tested_at: string | null;
  last_success_at: string | null; last_error: string | null; credential_version: number | null;
  credential_rotated_at: string | null; updated_at: string;
};
type IntegrationEventRow = { id: string; provider: string; event_type: string; status: string; message: string | null; created_at: string };
type WebhookEventRow = { id: string; provider: string; event_type: string; processing_status: string; error_message: string | null; received_at: string };
type StoredIntegration = { id: string; encrypted_credentials: string | null; settings: JsonRecord | null; credential_version: number | null };
type SavedIntegration = { id: string; provider: string; display_name: string; settings: JsonRecord; connection_status: string; updated_at: string };
type DecryptedSecrets = Record<string, string>;
const isRecord = (value: unknown): value is JsonRecord => typeof value === 'object' && value !== null && !Array.isArray(value);
const readString = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
export const runtime = 'nodejs';

const CATALOG: Record<string,ProviderSpec> = {
  openai:{label:'OpenAI',secret:['api_key'],settings:['model','base_url']},
  google:{label:'Google Cloud / OAuth',secret:['client_id','client_secret','api_key','access_token','refresh_token'],settings:['project_id','redirect_uri','business_account_name','business_location_name','review_url']},
  google_cse:{label:'Google Custom Search',secret:['api_key'],settings:['cx']},
  google_ads:{label:'Google Ads (Client Account)',secret:['refresh_token','access_token','client_id','client_secret'],settings:['customer_id','login_customer_id','redirect_uri','currency_code','time_zone','conversion_action_id','conversion_customer_id','google_ads_auto_pause_enabled','google_ads_auto_pause_min_cost_micros','google_ads_auto_pause_min_clicks','google_ads_auto_pause_min_impressions']},
  zerobounce:{label:'ZeroBounce Email Verification',secret:['api_key'],settings:[]},
  meta:{label:'Meta / Facebook / Instagram',secret:['app_id','app_secret','access_token','app_id_secret'],settings:['graph_api_version','redirect_uri','webhook_verify_token','pixel_id']},
  whatsapp:{label:'WhatsApp Business Cloud API',secret:['access_token','app_secret'],settings:['phone_number_id','waba_id','graph_api_version','verify_token']},
  instagram:{label:'Instagram Graph API',secret:['access_token','app_secret'],settings:['instagram_user_id','graph_api_version']},
  twilio:{label:'Twilio Voice / SMS',secret:['account_sid','auth_token','api_key_sid','api_key_secret'],settings:['from_number','voice_agent_ws_url','app_base_url']},
  resend:{label:'Resend Email',secret:['api_key'],settings:['from_email','from_name','webhook_secret']},
  cashfree:{label:'Cashfree Payments',secret:['client_id','client_secret'],settings:['environment','api_version','webhook_secret']},
  youtube:{label:'YouTube Data API',secret:['api_key','client_id','client_secret','access_token','refresh_token'],settings:['channel_id','redirect_uri']},
  linkedin:{label:'LinkedIn',secret:['client_id','client_secret','access_token','refresh_token'],settings:['organization_id','redirect_uri']},
  anthropic:{label:'Anthropic',secret:['api_key'],settings:['model','base_url']},
  gemini:{label:'Google Gemini',secret:['api_key'],settings:['model']},
  razorpay:{label:'Razorpay',secret:['key_id','key_secret','webhook_secret'],settings:['environment']},
  smtp:{label:'Custom SMTP',secret:['password'],settings:['host','port','username','from_email','secure']},
};
const safe = (v:unknown)=>typeof v==='string'?v.trim().slice(0,2000):'';
export async function GET(req:NextRequest){
 const c=await growthContext(req);if('response'in c)return c.response;
 const org=req.nextUrl.searchParams.get('organizationId')||'';
 if(!await requireGrowthRole(c.db,c.userId,org,['owner','manager']))return apiJson({error:'Workspace owner or manager permission required.'},403);
 const [{data,error},{data:events},{data:webhooks}]=await Promise.all([
  c.db.from('growth_integrations').select('id,provider,display_name,encrypted_credentials,settings,connection_status,last_tested_at,last_success_at,last_error,credential_version,credential_rotated_at,updated_at').eq('organization_id',org).order('provider'),
  c.db.from('growth_integration_events').select('id,provider,event_type,status,message,created_at').eq('organization_id',org).order('created_at',{ascending:false}).limit(30),
  c.db.from('growth_webhook_events').select('id,provider,event_type,processing_status,error_message,received_at').eq('organization_id',org).order('received_at',{ascending:false}).limit(30)
 ]);
 if(error)return apiJson({error:'Integration storage is unavailable. Apply the integrations migration first.'},503);
 const integrationRows=(data ?? []) as IntegrationRow[];
 const eventRows=(events ?? []) as IntegrationEventRow[];
 const webhookRows=(webhooks ?? []) as WebhookEventRow[];
 const rows=integrationRows.map((r)=>{
  let secrets:DecryptedSecrets={};
  try {
   const decrypted=decryptSecret(r.encrypted_credentials || '');
   if(isRecord(decrypted))secrets=Object.fromEntries(Object.entries(decrypted).filter((entry):entry is [string,string]=>typeof entry[1]==='string'));
  } catch { /* Keep secrets unavailable when decryption fails; never expose ciphertext. */ }
  const spec=CATALOG[r.provider];
  const configuredKeys=spec?spec.secret.filter((key)=>Boolean(secrets[key])):[];
  const masked=spec?Object.fromEntries(configuredKeys.map((key)=>[key,`••••••${secrets[key].slice(-4)}`])):{};
  return {id:r.id,provider:r.provider,displayName:r.display_name||spec?.label||r.provider,settings:r.settings||{},configuredKeys,masked:masked,connectionStatus:r.connection_status,lastTestedAt:r.last_tested_at,lastSuccessAt:r.last_success_at||null,credentialVersion:r.credential_version||1,credentialRotatedAt:r.credential_rotated_at||null,lastError:r.last_error,updatedAt:r.updated_at};
 });
 return apiJson({catalog:Object.entries(CATALOG).map(([id,value])=>({id,...value})),integrations:rows,events:eventRows,webhooks:webhookRows});
}
export async function PUT(req:NextRequest){
 const c=await growthContext(req);if('response'in c)return c.response;
 try{
  const rawBody:unknown=await req.json();
  if(!isRecord(rawBody))return apiJson({error:'Request body must be a JSON object.'},400);
  const org=readString(rawBody.organizationId),provider=readString(rawBody.provider);
  if(!org||!provider)return apiJson({error:'Organization and provider are required.'},400);
  if(!await requireGrowthRole(c.db,c.userId,org,['owner','manager']))return apiJson({error:'Workspace owner or manager permission required.'},403);
  const spec=CATALOG[provider];if(!spec)return apiJson({error:'Unsupported integration provider.'},400);
  if(rawBody.credentials!==undefined&&!isRecord(rawBody.credentials))return apiJson({error:'Credentials must be a JSON object.'},400);
  if(rawBody.settings!==undefined&&!isRecord(rawBody.settings))return apiJson({error:'Settings must be a JSON object.'},400);
  const incomingCredentials=isRecord(rawBody.credentials)?rawBody.credentials:{};
  const incomingSettings=isRecord(rawBody.settings)?rawBody.settings:{};
  const {data:oldData,error:readError}=await c.db.from('growth_integrations').select('id,encrypted_credentials,settings,credential_version').eq('organization_id',org).eq('provider',provider).maybeSingle();
  if(readError)return apiJson({error:'Could not read existing integration.'},500);
  const old=oldData as StoredIntegration|null;
  let secrets:DecryptedSecrets={};
  if(old?.encrypted_credentials){
   try{
    const decrypted=decryptSecret(old.encrypted_credentials);
    if(isRecord(decrypted))secrets=Object.fromEntries(Object.entries(decrypted).filter((entry):entry is [string,string]=>typeof entry[1]==='string'));
   }catch{return apiJson({error:'Stored credentials cannot be decrypted. Check GROWTH_TOKEN_ENCRYPTION_KEY.'},503);}
  }
  let rotated=false;
  for(const key of spec.secret){
   const value=incomingCredentials[key];
   if(typeof value==='string'&&value.trim()){
    const next=safe(value);if(secrets[key]!==next)rotated=true;secrets[key]=next;
   }
   if(value===null&&secrets[key]!==undefined){delete secrets[key];rotated=true;}
  }
  const settings:JsonRecord={...(old?.settings||{})};
  for(const key of spec.settings){
   const value=incomingSettings[key];
   if(value!==undefined){
    if(typeof value==='boolean')settings[key]=value;
    else if(typeof value==='string'||typeof value==='number')settings[key]=safe(String(value));
    else return apiJson({error:`Invalid setting value: ${key}.`},400);
   }
  }
  const displayName=safe(rawBody.displayName)||spec.label;
  const stamp=new Date().toISOString();
  const payload={organization_id:org,provider,display_name:displayName,encrypted_credentials:encryptSecret(secrets),settings,connection_status:Object.keys(secrets).length?'saved':'not_configured',last_error:null,credential_version:(Number(old?.credential_version)||0)+(rotated?1:0),credential_rotated_at:rotated?stamp:undefined,updated_at:stamp,updated_by:c.userId};
  const {data:savedData,error}=await c.db.from('growth_integrations').upsert(payload,{onConflict:'organization_id,provider'}).select('id,provider,display_name,settings,connection_status,updated_at').single();
  if(error)return apiJson({error:'Could not securely save integration. Verify the Phase 31.2 migration and encryption key.'},500);
  const saved=savedData as SavedIntegration;
  await c.db.from('growth_integration_events').insert({organization_id:org,provider,event_type:rotated?'credential_rotated':'credential_saved',status:'success',message:rotated?'Workspace provider credentials rotated.':'Workspace provider settings saved.',metadata:{credential_version:payload.credential_version,actor_id:c.userId}});
  return apiJson({success:true,integration:saved});
 }catch(e){return apiJson({error:e instanceof Error?e.message:'Invalid integration payload.'},400);}
}
export async function DELETE(req:NextRequest){
 const c=await growthContext(req);if('response'in c)return c.response;const org=req.nextUrl.searchParams.get('organizationId')||'',provider=req.nextUrl.searchParams.get('provider')||'';
 if(!await requireGrowthRole(c.db,c.userId,org,['owner','manager']))return apiJson({error:'Workspace owner or manager permission required.'},403);
 if(!CATALOG[provider])return apiJson({error:'Unsupported integration provider.'},400);
 const {data:existing}=await c.db.from('growth_integrations').select('settings').eq('organization_id',org).eq('provider',provider).maybeSingle();
 if(provider==='whatsapp'&&existing?.settings?.phone_number_id)await c.db.from('growth_whatsapp_connections').delete().eq('organization_id',org).eq('phone_number_id',String(existing.settings.phone_number_id));
 const {error}=await c.db.from('growth_integrations').delete().eq('organization_id',org).eq('provider',provider);if(error)return apiJson({error:'Could not remove integration.'},500);await c.db.from('growth_integration_events').insert({organization_id:org,provider,event_type:'credential_removed',status:'success',message:'Workspace provider credentials removed.',metadata:{actor_id:c.userId}});return apiJson({success:true});
}
