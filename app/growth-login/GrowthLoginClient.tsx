'use client';
import {useEffect,useState} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';

export default function GrowthLoginPage(){
 const router=useRouter(),params=useSearchParams();
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[recovery,setRecovery]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[showPassword,setShowPassword]=useState(false);
 useEffect(()=>{if(params.get('reset')==='sent')setNotice('Password reset link sent. Check your email.');if(params.get('mode')==='recovery')setRecovery(true);if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY')setRecovery(true);else if(event==='SIGNED_IN'&&!params.get('mode'))router.replace('/admin/ai-growth/overview');});supabase.auth.getSession().then(({data})=>{if(data.session&&!params.get('mode'))router.replace('/admin/ai-growth/overview');});return()=>subscription.unsubscribe();},[params,router]);
 async function signIn(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase){setNotice('Supabase is not configured.');return;}setBusy(true);setNotice('');const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});setBusy(false);if(error){setNotice(error.message);return;}router.replace('/admin/ai-growth/overview');router.refresh();}
 async function saveNewPassword(){if(!supabase||newPassword.length<8){setNotice('Use a password with at least 8 characters.');return;}setBusy(true);const {error}=await supabase.auth.updateUser({password:newPassword});setBusy(false);if(error){setNotice(error.message);return;}setRecovery(false);setNotice('Password updated. You can now sign in with your new password.');setPassword('');setNewPassword('');router.replace('/growth-login');}
 async function resetPassword(){if(!supabase||!email.trim()){setNotice('Enter your account email first.');return;}setBusy(true);const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/growth-login?mode=recovery`});setBusy(false);setNotice(error?.message||'Password reset link sent. Check your email.');}
 return <main className="growth-login-page growth-login-3d">
  <div className="growth-login-atmosphere" aria-hidden="true"><i/><i/><i/></div>
  <section className="growth-login-showcase" aria-label="Anaira business platform">
   <div className="growth-login-kicker"><span/> ANAIRA BUSINESS PLATFORM</div>
   <div className="growth-login-orbit-scene" aria-hidden="true">
    <div className="growth-login-orbit orbit-one"/><div className="growth-login-orbit orbit-two"/><div className="growth-login-orbit orbit-three"/>
    <div className="growth-login-core"><img src="/anaira-logo.png" alt=""/></div>
    <div className="growth-login-node node-pos"><b>▣</b><small>POS</small></div><div className="growth-login-node node-hotel"><b>⌂</b><small>Hotels</small></div><div className="growth-login-node node-crm"><b>♙</b><small>CRM</small></div><div className="growth-login-node node-food"><b>♨</b><small>Restaurant</small></div><div className="growth-login-node node-market"><b>▤</b><small>Marketplace</small></div>
   </div>
   <div className="growth-login-story"><span className="growth-login-eyebrow">ONE PLATFORM. MANY POSSIBILITIES.</span><h2>Run your business<br/><em>with clarity.</em></h2><p>One secure workspace for your team, operations and growth.</p><div className="growth-login-pills"><span>✓ Secure access</span><span>✓ Scalable</span><span>✓ Multi-business</span></div></div>
   <div className="growth-login-footnote">SECURE ACCESS <i>·</i> BUILT FOR BUSINESS</div>
  </section>
  <section className="growth-login-panel">
   <div className="growth-login-panel-glow" aria-hidden="true"/>
   <form className="growth-login-card" onSubmit={recovery?(e)=>{e.preventDefault();saveNewPassword();}:signIn}>
    <Link href="/" className="growth-login-brand"><img src="/anaira-logo.png" alt="Anaira logo"/><span><b>Anaira Graphics</b><small>DIGITAL SOLUTION</small></span></Link>
    <p className="growth-login-welcome">{recovery?'ACCOUNT RECOVERY':'WELCOME BACK'}</p>
    <h1>{recovery?'Create a new password':'Sign in to continue'}</h1>
    <p className="growth-login-intro">{recovery?'Choose a new password for your secure workspace.':'Access your business dashboard securely.'}</p>
    <label className="growth-login-field"><span>Login ID</span><div className="growth-login-input"><b>✉</b><input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@business.com"/></div></label>
    <label className="growth-login-field"><span>{recovery?'New password':'Password'}</span><div className="growth-login-input"><b>⌑</b><input type={showPassword?'text':'password'} autoComplete={recovery?'new-password':'current-password'} minLength={recovery?8:undefined} required value={recovery?newPassword:password} onChange={e=>recovery?setNewPassword(e.target.value):setPassword(e.target.value)} placeholder={recovery?'At least 8 characters':'Enter your password'}/><button type="button" className="growth-login-show" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?'HIDE':'SHOW'}</button></div></label>
    {!recovery&&<div className="growth-login-forgot"><button type="button" disabled={busy} onClick={resetPassword}>Forgot password?</button></div>}
    {notice&&<p className="growth-login-notice" role="status">{notice}</p>}
    <button className="growth-login-submit" disabled={busy} type="submit">{busy?'Please wait…':recovery?'Update password':'Sign in'} <span>↗</span></button>
    <div className="growth-login-security"><span className="growth-login-shield">✓</span><div><b>Secure authentication</b><small>Your connection is protected</small></div><strong>✓</strong></div>
    <div className="growth-login-powered">Powered by <b>Anaira Graphics &amp; Digital Solution</b></div>
    <div className="growth-login-contact"><a href="tel:+919736500084">Call 9736500084</a><a href="https://wa.me/919736500084" target="_blank" rel="noreferrer">WhatsApp 9736500084</a><a href="tel:+919736580084">Call 9736580084</a><a href="https://wa.me/919736580084" target="_blank" rel="noreferrer">WhatsApp 9736580084</a></div>
    <a className="growth-login-site" href="https://graphics.anairapos.in">graphics.anairapos.in</a>
   </form>
  </section>
 </main>;
}
