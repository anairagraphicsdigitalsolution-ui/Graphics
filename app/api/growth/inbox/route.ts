import { NextRequest, NextResponse } from 'next/server';
import {growthContext, requireGrowthRole, requireGrowthFeature} from '@/lib/growth-server';

type ConversationStatus = 'open' | 'qualified' | 'handed_off' | 'closed';
type ConversationRow = {
 id: string; channel: string; visitor_id: string | null; status: string;
 messages: unknown; assigned_to: string | null; needs_human: boolean;
 last_message_at: string | null; created_at: string; updated_at: string;
};
type MemberRow = { user_id: string; role: string };
type ConversationPatch = {
 updated_at: string; needs_human?: boolean; status?: ConversationStatus; assigned_to?: string | null;
};
type ConversationUpdate = { id: string; status: string; assigned_to: string | null; needs_human: boolean };
const isRecord=(value:unknown):value is Record<string,unknown> =>
 typeof value === 'object' && value !== null && !Array.isArray(value);
const isConversationStatus=(value:unknown):value is ConversationStatus =>
 value === 'open' || value === 'qualified' || value === 'handed_off' || value === 'closed';
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:NextRequest){
 const ctx=await growthContext(req); if('response' in ctx)return ctx.response;
 const orgId=req.nextUrl.searchParams.get('organizationId')||'';
 if(!await requireGrowthRole(ctx.db,ctx.userId,orgId,['owner','manager','agent']))return json({error:'Forbidden.'},403);
 const canUseAiEmployee=await requireGrowthFeature(ctx.db,ctx.userId,orgId,'ai_employee');
 const canUseSocial=await requireGrowthFeature(ctx.db,ctx.userId,orgId,'social_channels');
 if(!canUseAiEmployee&&!canUseSocial)return json({error:'Inbox is not included in this workspace plan.'},402);
 let conversationQuery=ctx.db.from('growth_conversations').select('id,channel,visitor_id,status,messages,assigned_to,needs_human,last_message_at,created_at,updated_at').eq('organization_id',orgId).order('last_message_at',{ascending:false,nullsFirst:false}).limit(100);
 if(!canUseAiEmployee)conversationQuery=conversationQuery.in('channel',['instagram','facebook_messenger']);
 const {data,error}=await conversationQuery;
 if(error)return json({error:'Unable to load inbox.'},500);
 const conversations=(data ?? []) as ConversationRow[];
 const ids=Array.from(new Set(conversations.map((conversation)=>conversation.assigned_to)
  .filter((userId):userId is string=>typeof userId === 'string' && userId.length > 0)));
 const {data:memberData}=ids.length
  ? await ctx.db.from('growth_members').select('user_id,role').eq('organization_id',orgId).in('user_id',ids)
  : {data:[] as MemberRow[]};
 const members=(memberData ?? []) as MemberRow[];
 return json({conversations,members});
}
export async function PATCH(req:NextRequest){
 const ctx=await growthContext(req); if('response' in ctx)return ctx.response;
 let body:unknown;
 try{body=await req.json()}catch{return json({error:'Invalid JSON.'},400)}
 if(!isRecord(body))return json({error:'Request body must be a JSON object.'},400);
 const orgId=typeof body.organizationId==='string'?body.organizationId.trim():'';
 const id=typeof body.id==='string'?body.id.trim():'';
 if(!orgId||!id)return json({error:'Organization and conversation are required.'},400);
 if(!await requireGrowthRole(ctx.db,ctx.userId,orgId,['owner','manager','agent']))return json({error:'Forbidden.'},403);
 const patch:ConversationPatch={updated_at:new Date().toISOString()};
 if(typeof body.needs_human==='boolean')patch.needs_human=body.needs_human;
 if(isConversationStatus(body.status))patch.status=body.status;
 if(body.assignTo===null)patch.assigned_to=null;
 else if(typeof body.assignTo==='string'){
  const assigneeId=body.assignTo.trim();
  if(!assigneeId)return json({error:'Assignee is invalid.'},400);
  const {data:member}=await ctx.db.from('growth_members').select('user_id').eq('organization_id',orgId).eq('user_id',assigneeId).maybeSingle();
  if(!member)return json({error:'Assignee is not a member of this workspace.'},400);
  patch.assigned_to=assigneeId;
 } else if(body.assignTo!==undefined){
  return json({error:'Assignee must be a member ID or null.'},400);
 }
 if(Object.keys(patch).length===1)return json({error:'No valid conversation changes supplied.'},400);
 const {data,error}=await ctx.db.from('growth_conversations').update(patch).eq('id',id).eq('organization_id',orgId).select('id,status,assigned_to,needs_human').maybeSingle();
 if(error||!data)return json({error:'Conversation update failed.'},500);
 return json({conversation:data as ConversationUpdate});
}
