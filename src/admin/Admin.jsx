/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './admin.css'

const bucket = import.meta.env.VITE_KAFFI_GALLERY_BUCKET || 'kaffi-gallery'

// Production settings: 15 minutes idle, with a 60-second warning.
const IDLE_TIMEOUT_SECONDS = 15 * 60
const WARNING_SECONDS = 60

export function AdminRouter() {
  const [auth, setAuth] = useState({ loading: true, session: null, profile: null, error: '' })
  const location = useLocation()
  const isSetPasswordPage = location.pathname === '/admin/set-password'

  useEffect(() => {
    if (isSetPasswordPage) return

    let live = true
    const check = async session => {
      if (!live) return
      if (!session) {
        setAuth({ loading: false, session: null, profile: null, error: '' })
        return
      }
      const { data, error } = await supabase.from('staff_profiles').select('id,full_name,role,is_active').eq('id', session.user.id).maybeSingle()
      if (!live) return
      if (error) setAuth({ loading: false, session, profile: null, error: error.message })
      else if (!data || !data.is_active || !['admin', 'staff'].includes(data.role)) setAuth({ loading: false, session, profile: null, error: 'This account is not authorised to access the KAFFI staff area.' })
      else setAuth({ loading: false, session, profile: data, error: '' })
    }

    supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => check(session))
    return () => { live = false; listener.subscription.unsubscribe() }
  }, [isSetPasswordPage])

  if (isSetPasswordPage) return <SetPassword />
  if (auth.loading) return <div className="admin-loading">Checking secure access…</div>
  if (location.pathname === '/admin/login') return auth.profile ? <Navigate to="/admin" replace /> : <Login authError={auth.error} />
  if (!auth.profile) return <Navigate to="/admin/login" replace state={{ from: location }} />
  return <Dashboard auth={auth} />
}

function AdminAlert({ message, variant = 'error', onClose }) {
  useEffect(() => {
    if (!message) return undefined
    const timeout = window.setTimeout(() => onClose?.(), 20000)
    return () => window.clearTimeout(timeout)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className={`admin-alert ${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      <button
        type="button"
        className="admin-alert-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  )
}

function Login({authError}) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(authError); const [busy,setBusy]=useState(false); const navigate=useNavigate()
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error){setError(error.message);setBusy(false);return}navigate('/admin',{replace:true})}
  return <div className="admin-login-page"><div className="admin-login-card"><p className="admin-eyebrow">STAFF PORTAL</p><h1>Welcome back</h1><p className="admin-subtitle">Sign in to manage KAFFI’s community work.</p>{error && <AdminAlert message={error} onClose={() => setError('')} />}<form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="admin-primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form><Link to="/" className="admin-back-link">Back to public website</Link></div></div>
}

function SetPassword() {
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let live = true

    const initialiseInvitation = async () => {
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
        const queryParams = new URLSearchParams(window.location.search)
        const authError = hashParams.get('error_description') || hashParams.get('error') || queryParams.get('error_description') || queryParams.get('error')
        const errorCode = hashParams.get('error_code') || queryParams.get('error_code')

        if (authError || errorCode === 'otp_expired') {
          if (live) {
            setError(errorCode === 'otp_expired'
              ? 'This invitation link has expired. Please ask the administrator to send you a new invitation.'
              : authError || 'The invitation link is invalid.')
            setLoading(false)
          }
          return
        }

        let { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError

        if (!currentSession) {
          const accessToken = hashParams.get('access_token')
          const refreshToken = hashParams.get('refresh_token')
          if (accessToken && refreshToken) {
            const { data, error: setSessionError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
            if (setSessionError) throw setSessionError
            currentSession = data.session
          }
        }

        if (!live) return
        if (!currentSession) {
          setError('We could not verify this invitation. The link may have expired or already been used.')
          setLoading(false)
          return
        }

        setSession(currentSession)
        setLoading(false)
      } catch (err) {
        if (!live) return
        setError(err?.message || 'Unable to verify the invitation. Please try the invitation link again.')
        setLoading(false)
      }
    }

    initialiseInvitation()
    return () => { live = false }
  }, [])

  const submit = async e => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!session) {
      setError('Your invitation session is no longer valid. Please request a new invitation.')
      return
    }
    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      if (!data.user) throw new Error('Password update could not be confirmed.')

      setSuccess('Your password has been set successfully. You can now sign in.')
      await supabase.auth.signOut()
      window.setTimeout(() => navigate('/admin/login', { replace: true }), 1800)
    } catch (err) {
      setError(err?.message || 'We could not set your password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="admin-loading">Verifying your invitation…</div>

  return <div className="admin-login-page"><div className="admin-login-card"><p className="admin-eyebrow">KAFFI STAFF PORTAL</p><h1>Set your password</h1><p className="admin-subtitle">Welcome to KAFFI. Create a secure password to activate your staff account.</p>{error && <AdminAlert message={error} onClose={() => setError('')} />}{success && <AdminAlert message={success} variant="success" onClose={() => setSuccess('')} />}{session && !success && <form onSubmit={submit}><label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label><label>Confirm password<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label><button className="admin-primary" disabled={busy}>{busy ? 'Setting password…' : 'Set password'}</button></form>}{!session && <button className="admin-primary" onClick={() => navigate('/admin/login', { replace: true })}>Go to sign in</button>}<Link to="/" className="admin-back-link">Back to public website</Link></div></div>
}

function Dashboard({ auth }) {
  const [tab, setTab] = useState('overview')
  const [notice, setNotice] = useState('')
  const [showIdleWarning, setShowIdleWarning] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const navigate = useNavigate()

  // Keep the ref initializer pure. Date.now() is set inside the effect.
  const lastActivityRef = useRef(0)
  const warningRef = useRef(false)
  const signedOutRef = useRef(false)

  const signOut = useCallback(async () => {
    if (signedOutRef.current) return
    signedOutRef.current = true

    try {
      await supabase.auth.signOut()
    } finally {
      navigate('/admin/login', {
        replace: true,
        state: { sessionExpired: true },
      })
    }
  }, [navigate])

  const continueSession = () => {
    if (signedOutRef.current) return
    lastActivityRef.current = Date.now()
    warningRef.current = false
    setShowIdleWarning(false)
    setCountdown(WARNING_SECONDS)
  }

  useEffect(() => {
    lastActivityRef.current = Date.now()

    const handleActivity = () => {
      // Once the warning appears, require an explicit button click.
      if (warningRef.current || signedOutRef.current) return
      lastActivityRef.current = Date.now()
    }

    const activityEvents = [
      'pointerdown',
      'pointermove',
      'keydown',
      'touchstart',
      'scroll',
    ]

    activityEvents.forEach(eventName => {
      window.addEventListener(eventName, handleActivity, { passive: true })
    })

    const timer = window.setInterval(() => {
      if (signedOutRef.current) return

      const idleSeconds = Math.floor(
        (Date.now() - lastActivityRef.current) / 1000,
      )
      const remainingSeconds = IDLE_TIMEOUT_SECONDS - idleSeconds

      if (remainingSeconds <= 0) {
        window.clearInterval(timer)
        void signOut()
        return
      }

      if (remainingSeconds <= WARNING_SECONDS) {
        warningRef.current = true
        setShowIdleWarning(true)
        setCountdown(remainingSeconds)
      }
    }, 1000)

    return () => {
      window.clearInterval(timer)
      activityEvents.forEach(eventName => {
        window.removeEventListener(eventName, handleActivity)
      })
    }
  }, [signOut])

  return (
    <>
      <div className="admin-layout">
        <header className="admin-topbar">
          <Link to="/" className="admin-brand">
            <span className="admin-brand-mark">K</span>
            <strong>KAFFI</strong>
          </Link>
          <div className="admin-user">
            <span>
              <b>{auth.profile.full_name}</b>
              <small>{auth.profile.role === 'admin' ? 'Administrator' : 'Staff'}</small>
            </span>
            <button className="admin-secondary" onClick={signOut}>Sign out</button>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-welcome">
            <p className="admin-eyebrow">KAFFI STAFF PORTAL</p>
            <h1>Welcome, {auth.profile.full_name.split(' ')[0]}.</h1>
            <p>Manage community events, gallery updates and staff access.</p>
          </div>
          <nav className="admin-tabs">
            {['overview', 'events', 'gallery', ...(auth.profile.role === 'admin' ? ['staff'] : [])].map(x => (
              <button
                key={x}
                className={tab === x ? 'active' : ''}
                onClick={() => setTab(x)}
              >
                {x[0].toUpperCase() + x.slice(1)}
              </button>
            ))}
          </nav>
          {notice && <AdminAlert message={notice} variant="success" onClose={() => setNotice('')} />}
          {tab === 'overview' && <Overview onSelect={setTab} role={auth.profile.role} />}
          {tab === 'events' && <Events userId={auth.session.user.id} role={auth.profile.role} notify={setNotice} />}
          {tab === 'gallery' && <Gallery userId={auth.session.user.id} role={auth.profile.role} notify={setNotice} />}
          {tab === 'staff' && auth.profile.role === 'admin' && (
            <Staff notify={setNotice} currentUserId={auth.session.user.id} />
          )}
        </main>
      </div>

      {showIdleWarning && (
        <div className="idle-warning-backdrop">
          <section
            className="idle-warning-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="idle-warning-title"
            aria-describedby="idle-warning-description"
          >
            <div className="idle-warning-icon" aria-hidden="true">⏱</div>
            <h2 id="idle-warning-title">Are you still working?</h2>
            <p id="idle-warning-description">
              For your security, you will be automatically signed out due to inactivity.
            </p>
            <div className="idle-countdown" aria-live="off">
              {Math.floor(countdown / 60).toString().padStart(2, '0')}:
              {(countdown % 60).toString().padStart(2, '0')}
            </div>
            <p className="idle-warning-note">Your session will end when the countdown reaches zero.</p>
            <div className="idle-warning-actions">
              <button className="admin-primary" onClick={continueSession}>Continue session</button>
              <button className="admin-secondary" onClick={signOut}>Sign out now</button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
function Overview({onSelect,role}){const [counts,setCounts]=useState(null);useEffect(()=>{Promise.all([supabase.from('events').select('id',{count:'exact',head:true}),supabase.from('gallery_albums').select('id',{count:'exact',head:true}),supabase.from('gallery_photos').select('id',{count:'exact',head:true}),supabase.from('staff_profiles').select('id',{count:'exact',head:true})]).then(r=>setCounts(r.map(x=>x.count||0)))},[]);return <div><div className="admin-stat-grid">{[['Events',counts?.[0],'events'],['Albums',counts?.[1],'gallery'],['Photos',counts?.[2],'gallery'],...(role==='admin'?[['Staff',counts?.[3],'staff']]:[])].map(([label,num,tab])=><button key={label} className="admin-stat" onClick={()=>onSelect(tab)}><span>{label}</span><strong>{num??'—'}</strong><small>Manage {label.toLowerCase()}</small></button>)}</div><div className="admin-module-grid">{[['01','Events','Create, edit and publish community events.'],['02','Gallery','Manage albums and review photos.'],...(role==='admin'?[['03','Staff','Manage access and staff accounts.']]:[])].map(([n,t,d])=><button key={t} className="admin-module-card" onClick={()=>onSelect(t.toLowerCase())}><span className="module-number">{n}</span><h2>{t}</h2><p>{d}</p><span className="module-action">Open module</span></button>)}</div></div>}

function Events({userId,role,notify}){const [rows,setRows]=useState([]);const [loading,setLoading]=useState(true);const [filter,setFilter]=useState('all');const [modal,setModal]=useState(false);const [editing,setEditing]=useState(null);const [viewing,setViewing]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const empty={title:'',slug:'',description:'',event_date:'',start_time:'',end_time:'',location:'',cover_image_path:'',status:'draft'};const [form,setForm]=useState(empty)
 const load=async()=>{setLoading(true);const {data,error}=await supabase.from('events').select('*').order('event_date',{ascending:false});if(error)setError(error.message);else setRows(data||[]);setLoading(false)};useEffect(()=>{load()},[])
 const open=item=>{setViewing(false);setEditing(item);setForm(item?{...empty,...item}:{...empty});setError('');setModal(true)}
  const view=item=>{setViewing(true);setEditing(item);setForm({...empty,...item});setError('');setModal(true)}
 const save=async e=>{e.preventDefault();setBusy(true);const slug=form.slug||form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');const payload={title:form.title,slug,description:form.description||null,event_date:form.event_date,start_time:form.start_time||null,end_time:form.end_time||null,location:form.location||null,cover_image_path:form.cover_image_path||null,status:form.status,created_by:editing?.created_by||userId};const result=editing?await supabase.from('events').update(payload).eq('id',editing.id):await supabase.from('events').insert(payload);if(result.error){setError(result.error.message);setBusy(false);return}setModal(false);setBusy(false);notify('Event saved.');load()}
 const remove=async row=>{if(!confirm(`Delete “${row.title}”?`))return;const {error}=await supabase.from('events').delete().eq('id',row.id);if(error)setError(error.message);else{notify('Event deleted.');load()}}
 const visible=rows.filter(r=>filter==='all'||r.status===filter)
 return <section className="admin-module"><div className="admin-module-heading"><div><h2>Events</h2><p>Create and manage community events.</p></div><button className="admin-primary" onClick={()=>open(null)}>+ Create event</button></div>{error && <AdminAlert message={error} onClose={() => setError('')} />}<div className="admin-filter-row"><span>{rows.length} events</span><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>{loading?'Loading…':visible.length===0?<div className="admin-empty">No events found.</div>:<div className="admin-record-list">{visible.map(r=><article className="admin-record" key={r.id}><div><span className={`status-pill ${r.status}`}>{r.status}</span><h3>{r.title}</h3><p>{r.event_date}{r.location?` · ${r.location}`:''}</p></div><div className="record-actions"><button onClick={()=>view(r)}>View</button>{(role==='admin'||(r.status==='draft'&&r.created_by===userId))&&<button onClick={()=>open(r)}>Edit</button>}{role==='admin'&&<button className="danger" onClick={()=>remove(r)}>Delete</button>}</div></article>)}</div>}{modal&&<div className="admin-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(false)}><div className="admin-modal"><div className="modal-heading"><h2>{viewing?'Event details':editing?'Edit event':'Create event'}</h2><button onClick={()=>setModal(false)}>×</button></div><form onSubmit={viewing ? e => e.preventDefault() : save}><label>Title<input disabled={viewing} required value={form.title} onChange={e=>setForm({...form,title:e.target.value,slug:form.slug||e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')})}/></label><label>Slug<input disabled={viewing} value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/></label><label>Description<textarea disabled={viewing} rows="4" value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></label><div className="modal-fields"><label>Date<input disabled={viewing} type="date" required value={form.event_date||''} onChange={e=>setForm({...form,event_date:e.target.value})}/></label><label>Start<input disabled={viewing} type="time" value={form.start_time||''} onChange={e=>setForm({...form,start_time:e.target.value})}/></label><label>End<input disabled={viewing} type="time" value={form.end_time||''} onChange={e=>setForm({...form,end_time:e.target.value})}/></label></div><label>Location<input disabled={viewing} value={form.location||''} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>Cover image URL<input disabled={viewing} value={form.cover_image_path||''} onChange={e=>setForm({...form,cover_image_path:e.target.value})}/></label><label>Status<select disabled={viewing} value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">Draft</option>{role==='admin'&&<option value="published">Published</option>}</select></label>{error && <AdminAlert message={error} onClose={() => setError('')} />}<div className="modal-actions">{viewing ? <button type="button" className="admin-secondary" onClick={()=>setModal(false)}>Close</button> : <><button type="button" className="admin-secondary" onClick={()=>setModal(false)}>Cancel</button><button className="admin-primary" disabled={busy}>{busy?'Saving…':'Save event'}</button></>}</div></form></div></div>}</section>
}

function Gallery({userId,role,notify}){const [albums,setAlbums]=useState([]);const [photos,setPhotos]=useState([]);const [selected,setSelected]=useState('');const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [consent,setConsent]=useState(false);const [caption,setCaption]=useState('');const [alt,setAlt]=useState('');const [album,setAlbum]=useState({title:'',description:'',cover_image_path:'',status:'draft'});const [albumEditing,setAlbumEditing]=useState(null);
 const load=async()=>{setLoading(true);const [a,p]=await Promise.all([supabase.from('gallery_albums').select('*').order('created_at',{ascending:false}),supabase.from('gallery_photos').select('*').order('sort_order')]);if(a.error)setError(a.error.message);else setAlbums(a.data||[]);if(p.error)setError(p.error.message);else setPhotos(p.data||[]);setLoading(false)};useEffect(()=>{load()},[])
 const create=async e=>{e.preventDefault();setBusy(true);let result;if(albumEditing)result=await supabase.from('gallery_albums').update(album).eq('id',albumEditing.id).select().single();else result=await supabase.from('gallery_albums').insert({...album,created_by:userId}).select().single();if(result.error)setError(result.error.message);else{setSelected(result.data.id);setAlbum({title:'',description:'',cover_image_path:'',status:'draft'});setAlbumEditing(null);notify(albumEditing?'Album updated.':'Album created.')}setBusy(false);load()}
 const upload=async e=>{const files=[...(e.target.files||[])];if(!selected||!files.length)return;if(!consent){setError('Review photo consent before uploading.');e.target.value='';return}setBusy(true);setError('');for(const file of files){const path=`${selected}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const uploaded=await supabase.storage.from(bucket).upload(path,file);if(uploaded.error){setError(`Storage upload failed: ${uploaded.error.message}`);break}const {error}=await supabase.from('gallery_photos').insert({album_id:selected,storage_path:path,caption:caption||null,alt_text:alt||file.name,consent_reviewed:true,is_published:false,uploaded_by:userId,sort_order:photos.length});if(error){setError(`Photo uploaded, but database record failed: ${error.message}`);break}}setBusy(false);e.target.value='';load();notify('Upload complete or partially complete. Review the photo list.')}
 const publish=async photo=>{const {error}=await supabase.from('gallery_photos').update({is_published:!photo.is_published}).eq('id',photo.id);if(error)setError(error.message);else load()}
 const deletePhoto=async photo=>{if(!confirm('Delete this photo?'))return;const storageResult=await supabase.storage.from(bucket).remove([photo.storage_path]);if(storageResult.error){setError('Storage file could not be removed, so the photo record was kept: '+storageResult.error.message);return}const rowResult=await supabase.from('gallery_photos').delete().eq('id',photo.id);if(rowResult.error)setError(rowResult.error.message);else load()}
 const deleteAlbum=async a=>{if(!confirm(`Delete album “${a.title}” and its photos?`))return;const related=photos.filter(p=>p.album_id===a.id);const {error}=await supabase.from('gallery_photos').delete().eq('album_id',a.id);if(error){setError(error.message);return}if(related.length){const st=await supabase.storage.from(bucket).remove(related.map(p=>p.storage_path));if(st.error)setError('Photo records removed; some storage files may remain: '+st.error.message)}const d=await supabase.from('gallery_albums').delete().eq('id',a.id);if(d.error)setError(d.error.message);else load()}
 const activePhotos=photos.filter(p=>p.album_id===selected)
 return <section className="admin-module"><div className="admin-module-heading"><div><h2>Gallery</h2><p>Albums and photos stay unpublished until reviewed.</p></div></div>{error && <AdminAlert message={error} onClose={() => setError('')} />}<div className="gallery-admin-grid"><form className="admin-panel" onSubmit={create}><h3>{albumEditing?'Edit album':'Create album'}</h3><label>Album title<input required value={album.title} onChange={e=>setAlbum({...album,title:e.target.value})}/></label><label>Description<textarea rows="3" value={album.description} onChange={e=>setAlbum({...album,description:e.target.value})}/></label><label>Cover image URL<input value={album.cover_image_path} onChange={e=>setAlbum({...album,cover_image_path:e.target.value})}/></label><label>Status<select value={album.status} onChange={e=>setAlbum({...album,status:e.target.value})}><option value="draft">Draft</option>{role==='admin'&&<option value="published">Published</option>}</select></label><div className="modal-actions">{albumEditing&&<button type="button" className="admin-secondary" onClick={()=>{setAlbumEditing(null);setAlbum({title:'',description:'',cover_image_path:'',status:'draft'})}}>Cancel</button>}<button className="admin-primary" disabled={busy}>{albumEditing?'Save album':'Create album'}</button></div></form><div className="admin-panel"><h3>Albums ({albums.length})</h3>{loading?'Loading…':albums.length===0?'No albums yet.':<div className="album-list">{albums.map(a=><div className={`album-option ${selected===a.id?'selected':''}`} key={a.id}><button onClick={()=>setSelected(a.id)}><b>{a.title}</b><small>{a.status} · {photos.filter(p=>p.album_id===a.id).length} photos</small></button>{(role==='admin'||(a.status==='draft'&&a.created_by===userId))&&<button className="small" onClick={()=>{setAlbumEditing(a);setAlbum({title:a.title||'',description:a.description||'',cover_image_path:a.cover_image_path||'',status:a.status||'draft'})}}>Edit</button>}{role==='admin'&&<button className="danger small" onClick={()=>deleteAlbum(a)}>Delete</button>}</div>)}</div>}</div></div>{selected&&<div className="admin-panel gallery-selected"><h3>Photos in album</h3><div className="upload-controls"><label>Caption<input value={caption} onChange={e=>setCaption(e.target.value)}/></label><label>Alt text<input value={alt} onChange={e=>setAlt(e.target.value)} placeholder="Describe the image"/></label><label className="consent-check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Consent has been reviewed for public sharing</label><label className="upload-button">{busy?'Uploading…':'Upload photos'}<input type="file" accept="image/*" multiple disabled={busy} onChange={upload}/></label><small>Supabase Storage bucket configured as “{bucket}”.</small></div><div className="photo-grid">{activePhotos.map(p=><Photo key={p.id} photo={p} role={role} onPublish={publish} onDelete={deletePhoto}/>)}</div></div>}</section>
}
function Photo({photo,role,onPublish,onDelete}){const [url,setUrl]=useState('');useEffect(()=>{let live=true;supabase.storage.from(bucket).createSignedUrl(photo.storage_path,3600).then(({data})=>{if(live&&data?.signedUrl)setUrl(data.signedUrl)});return()=>{live=false}},[photo.storage_path]);return <article className="photo-card">{url?<img src={url} alt={photo.alt_text||''}/>:<div className="photo-placeholder">Preview unavailable</div>}<div className="photo-card-info"><span className={`status-pill ${photo.is_published?'published':'draft'}`}>{photo.is_published?'Published':'Unpublished'}</span><p>{photo.caption||photo.alt_text}</p><div>{role==='admin'&&<button onClick={()=>onPublish(photo)}>{photo.is_published?'Unpublish':'Publish'}</button>}{role==='admin'&&<button className="danger" onClick={()=>onDelete(photo)}>Delete</button>}</div></div></article>}

function Staff({notify,currentUserId}){const [rows,setRows]=useState([]);const [loading,setLoading]=useState(true);const [form,setForm]=useState({email:'',full_name:'',role:'staff'});const [error,setError]=useState('');const [busy,setBusy]=useState(false);const load=async()=>{setLoading(true);const {data,error}=await supabase.from('staff_profiles').select('*').order('created_at',{ascending:false});if(error)setError(error.message);else setRows(data||[]);setLoading(false)};useEffect(()=>{load()},[])
 const invite = async e => {
  e.preventDefault()
  setBusy(true)
  setError('')

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()

    if (sessionError || !session?.access_token) {
      setError('Your session has expired. Please sign in again.')
      return
    }

    const { data, error } = await supabase.functions.invoke('invite-staff', {
      body: form,
      headers: { Authorization: `Bearer ${session.access_token}` },
    })

    if (error) {
      let serverMessage = error.message || 'Invitation request failed.'

      // Supabase FunctionsHttpError exposes the HTTP response in error.context.
      // Read it so the UI shows the Edge Function's actual error, not a generic message.
      try {
        const response = error.context
        if (response && typeof response.clone === 'function') {
          const responseText = await response.clone().text()
          if (responseText) {
            try {
              const responseBody = JSON.parse(responseText)
              serverMessage = responseBody.error || responseBody.message || responseText
              if (responseBody.diagnostic) {
                const diagnostic = responseBody.diagnostic
                const diagnosticDetails = [
                  diagnostic.code ? `Code: ${diagnostic.code}` : null,
                  diagnostic.message ? `Message: ${diagnostic.message}` : null,
                  diagnostic.details ? `Details: ${diagnostic.details}` : null,
                  diagnostic.hint ? `Hint: ${diagnostic.hint}` : null,
                ].filter(Boolean).join(' | ')
                if (diagnosticDetails) serverMessage += `\n\nDiagnostic: ${diagnosticDetails}`
              }
            } catch {
              serverMessage = responseText
            }
          }
        }
      } catch {
        serverMessage = 'Invitation request failed. Please try again.'
      }

      setError(serverMessage)
      return
    }

    if (data?.error) {
      setError(data.error)
      return
    }

    notify(`Invitation sent to ${data?.email || form.email}.`)
    setForm({ email: '', full_name: '', role: 'staff' })
    await load()
  } catch (err) {
    setError(err?.message || 'Unexpected invitation error.')
  } finally {
    setBusy(false)
  }
 }
 const update=async(person,patch)=>{if(person.id===currentUserId&&(patch.role==='staff'||patch.is_active===false)){setError('You cannot remove your own admin access.');return}if(person.role==='admin'&&(patch.role==='staff'||patch.is_active===false)&&rows.filter(r=>r.role==='admin'&&r.is_active).length<=1){setError('The last active administrator cannot be demoted or deactivated.');return}const {error}=await supabase.from('staff_profiles').update(patch).eq('id',person.id);if(error)setError(error.message);else load()};const remove=async person=>{if(person.id===currentUserId){setError('You cannot remove your own staff profile while signed in.');return}if(person.role==='admin'&&person.is_active&&rows.filter(r=>r.role==='admin'&&r.is_active).length<=1){setError('The last active administrator cannot be removed.');return}if(!confirm(`Remove ${person.full_name} from staff profiles?`))return;const {error}=await supabase.from('staff_profiles').delete().eq('id',person.id);if(error)setError(error.message);else load()}
 return <section className="admin-module"><div className="admin-module-heading"><div><h2>Staff management</h2><p>Invite staff and control their access.</p></div></div>{error && <AdminAlert message={error} onClose={() => setError('')} />}<div className="staff-grid"><form className="admin-panel" onSubmit={invite}><h3>Invite staff</h3><p className="panel-note">The secure Supabase Edge Function <code>invite-staff</code> must be deployed for invitations.</p><label>Full name<input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label><label>Email<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="staff">Staff</option><option value="admin">Admin</option></select></label><button className="admin-primary" disabled={busy}>{busy?'Sending…':'Send invitation'}</button></form><div className="admin-panel"><h3>Accounts ({rows.length})</h3>{loading?'Loading…':<div className="staff-list">{rows.map(p=><div className="staff-row" key={p.id}><div><b>{p.full_name}</b><small>{p.role} · {p.is_active?'Active':'Inactive'}</small></div><div className="staff-actions"><select value={p.role} onChange={e=>update(p,{role:e.target.value})}><option value="staff">Staff</option><option value="admin">Admin</option></select><button onClick={()=>update(p,{is_active:!p.is_active})}>{p.is_active?'Deactivate':'Activate'}</button><button className="danger" onClick={()=>remove(p)}>Remove</button></div></div>)}</div>}</div></div></section>}
