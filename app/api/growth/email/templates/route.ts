import { NextRequest, NextResponse } from 'next/server';
import { growthContext, requireGrowthRole } from '@/lib/growth-server';
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});

type EmailTemplateRequest = {
  organizationId?: unknown;
  id?: unknown;
  name?: unknown;
  subject?: unknown;
  body_text?: unknown;
  is_active?: unknown;
};

type EmailTemplateUpdate = {
  updated_at: string;
  updated_by: string;
  is_active?: boolean;
  name?: string;
  subject?: string;
  body_text?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readTemplateRequest(req: NextRequest): Promise<EmailTemplateRequest | null> {
  const value: unknown = await req.json();
  return isRecord(value) ? value as EmailTemplateRequest : null;
}
export async function GET(req:NextRequest){const c=await growthContext(req);if('response'in c)return c.response;const org=req.nextUrl.searchParams.get('organizationId')||'';if(!await requireGrowthRole(c.db,c.userId,org,['owner','manager','editor','agent','viewer','client']))return json({error:'Workspace permission denied.'},403);const {data,error}=await c.db.from('growth_email_templates').select('id,name,subject,body_text,is_active,created_at,updated_at').eq('organization_id',org).order('updated_at',{ascending:false}).limit(100);if(error)return json({error:'Unable to load email templates.'},500);return json({templates:data||[]});}
export async function POST(req:NextRequest){const c=await growthContext(req);if('response'in c)return c.response;try{const b=await readTemplateRequest(req);if(!b)return json({error:'Invalid email template request.'},400);const org=typeof b.organizationId==='string'?b.organizationId.trim():'',name=typeof b.name==='string'?b.name.trim():'',subject=typeof b.subject==='string'?b.subject.trim():'',body=typeof b.body_text==='string'?b.body_text.trim():'';if(!await requireGrowthRole(c.db,c.userId,org,['owner','manager','editor']))return json({error:'Only workspace owners, managers or editors can create templates.'},403);if(name.length<2||name.length>120||!subject||subject.length>180||!body||body.length>10000)return json({error:'Provide a template name, subject and body within the allowed lengths.'},400);const {data,error}=await c.db.from('growth_email_templates').insert({organization_id:org,name,subject,body_text:body,created_by:c.userId,updated_by:c.userId}).select('id,name,subject,body_text,is_active,created_at').single();if(error)return json({error:error.code==='23505'?'A template with this name already exists.':'Unable to save email template.'},400);return json({template:data},201);}catch{return json({error:'Invalid email template request.'},400);}}
export async function PATCH(req:NextRequest){const c=await growthContext(req);if('response'in c)return c.response;try{const b=await readTemplateRequest(req);if(!b)return json({error:'Invalid template update.'},400);const org=typeof b.organizationId==='string'?b.organizationId.trim():'',id=typeof b.id==='string'?b.id.trim():'',patch:EmailTemplateUpdate={updated_at:new Date().toISOString(),updated_by:c.userId};if(!id||!await requireGrowthRole(c.db,c.userId,org,['owner','manager','editor']))return json({error:'Template edit permission denied.'},403);if(typeof b.is_active==='boolean')patch.is_active=b.is_active;if(b.name!==undefined){const name=typeof b.name==='string'?b.name.trim():'';if(name.length<2||name.length>120)return json({error:'Invalid template name.'},400);patch.name=name;}if(b.subject!==undefined){const subject=typeof b.subject==='string'?b.subject.trim():'';if(!subject||subject.length>180)return json({error:'Invalid subject.'},400);patch.subject=subject;}if(b.body_text!==undefined){const body=typeof b.body_text==='string'?b.body_text.trim():'';if(!body||body.length>10000)return json({error:'Invalid email body.'},400);patch.body_text=body;}const {data,error}=await c.db.from('growth_email_templates').update(patch).eq('id',id).eq('organization_id',org).select('id,name,subject,body_text,is_active,updated_at').maybeSingle();if(error)return json({error:'Template update failed.'},500);if(!data)return json({error:'Template not found.'},404);return json({template:data});}catch{return json({error:'Invalid template update.'},400);}}
