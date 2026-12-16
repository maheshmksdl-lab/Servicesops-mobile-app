import { useEffect, useState } from "react";
import { Eye, EyeSlash, EnvelopeSimple, CheckCircle, GoogleLogo, MicrosoftOutlookLogo, ArrowLeft, X, Plus } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { Button, Field, TextInput, Segmented, Stepper, Chip, ChipRow, SelectField, Banner, Card, Toggle } from "../components/ui";
import logo from "../assets/logo.png";
import logoLight from "../assets/logo-light.png";
import evi from "../assets/evi.webp";

const emailOk = (v: string) => /.+@.+\..+/.test(v);

function Splash() {
  const { setStage } = useNav();
  useEffect(() => { const t = setTimeout(() => setStage("login"), 1700); return () => clearTimeout(t); }, [setStage]);
  return (<div className="splash" onClick={() => setStage("login")}><img src={logoLight} alt="ServiceOps" /><p>Field service, in your pocket</p><div className="bar"><i /></div></div>);
}

function Login() {
  const { setStage, setRole, toast } = useNav();
  const [mode, setMode] = useState("password"); const [email, setEmail] = useState("demo@serviceops.dev"); const [pw, setPw] = useState(""); const [show, setShow] = useState(false);
  const [code, setCode] = useState(""); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const submit = () => {
    setErr("");
    if (!emailOk(email)) return setErr("Enter a valid email address.");
    if (mode === "password" && pw.length < 1) return setErr("Enter your password.");
    if (mode === "code" && !sent) { setSent(true); toast("Code sent to your email"); return; }
    if (mode === "code" && code.length !== 6) return setErr("That code is wrong or has expired.");
    setBusy(true); setTimeout(() => { setBusy(false); if (pw === "wrong") { setErr("Incorrect email or password."); return; } setStage("app"); }, 700);
  };
  return (
    <div className="auth">
      <img className="logo" src={logo} alt="ServiceOps" />
      <div><h1>Welcome back</h1><p className="muted" style={{ marginTop: 4 }}>Sign in to your ServiceOps workspace.</p></div>
      {err && <Banner tone="error">{err}</Banner>}
      <Segmented value={mode} onChange={m => { setMode(m); setSent(false); setErr(""); }} options={[{ key: "password", label: "Password" }, { key: "code", label: "Email me a code" }]} />
      <Field label="Work email" required><TextInput value={email} onChange={setEmail} type="email" prefix={<EnvelopeSimple size={18} />} /></Field>
      {mode === "password" ? (
        <Field label="Password" required helper="Demo: any password. Type “wrong” to see the error state.">
          <TextInput value={pw} onChange={setPw} type={show ? "text" : "password"} placeholder="Your password" suffix={<button aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>{show ? <EyeSlash size={20} /> : <Eye size={20} />}</button>} />
        </Field>
      ) : sent && <Field label="6-digit sign-in code" required helper="Demo: any 6 digits."><TextInput value={code} onChange={v => setCode(v.replace(/\D/g, "").slice(0, 6))} placeholder="123456" /></Field>}
      {mode === "password" && <button className="btn btn-text btn-sm" style={{ alignSelf: "flex-end", marginTop: -8 }} onClick={() => setStage("forgot")}>Forgot password?</button>}
      <Button size="lg" full loading={busy} onClick={submit}>{mode === "code" && !sent ? "Email me a code" : "Sign in"}</Button>
      <div className="or">Or continue with</div>
      <div className="sso"><Button variant="secondary" icon={<GoogleLogo size={20} />} onClick={() => setStage("app")}>Google</Button><Button variant="secondary" icon={<MicrosoftOutlookLogo size={20} />} onClick={() => setStage("app")}>Microsoft</Button></div>
      <p className="small muted" style={{ textAlign: "center" }}>New to ServiceOps? <button className="strong" style={{ textDecoration: "underline" }} onClick={() => setStage("register")}>Create an account</button> · <button className="strong" style={{ textDecoration: "underline" }} onClick={() => setStage("invite")}>I have an invite</button></p>
      <p className="small muted" style={{ textAlign: "center", marginTop: "auto" }}>Privacy · Terms</p>
    </div>
  );
}

function Back({ to, label = "Back to sign in" }: { to: Parameters<ReturnType<typeof useNav>["setStage"]>[0]; label?: string }) {
  const { setStage } = useNav();
  return <button className="row-flex strong" style={{ alignSelf: "flex-start", minHeight: 44 }} onClick={() => setStage(to)}><ArrowLeft size={18} />{label}</button>;
}

function Forgot() {
  const { setStage } = useNav(); const [email, setEmail] = useState(""); const [touched, setTouched] = useState(false); const [busy, setBusy] = useState(false);
  const bad = touched && !emailOk(email);
  return (
    <div className="auth"><Back to="login" /><div><h1>Reset your password</h1><p className="muted" style={{ marginTop: 4 }}>Enter your email and we'll send a reset link.</p></div>
      <Field label="Work email" required error={bad ? "Enter a valid email address." : undefined}><TextInput value={email} onChange={v => { setEmail(v); setTouched(true); }} type="email" placeholder="you@company.com" /></Field>
      <Button size="lg" full loading={busy} disabled={!emailOk(email)} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); setStage("forgot-sent"); }, 600); }}>Send reset link</Button></div>
  );
}
function ForgotSent() {
  const { setStage } = useNav();
  return (
    <div className="auth" style={{ alignItems: "center", textAlign: "center", justifyContent: "center" }}><CheckCircle size={64} weight="fill" color="var(--success-solid)" /><h1 style={{ fontSize: 22 }}>Check your email</h1>
      <p className="muted">If an account exists for that address, a reset link is on its way. The link expires in 1 hour.</p>
      <Button full onClick={() => setStage("reset")}>Open reset link (demo)</Button><Button variant="text" onClick={() => setStage("login")}>Back to sign in</Button></div>
  );
}
function Reset() {
  const { setStage, toast } = useNav(); const [a, setA] = useState(""); const [b, setB] = useState("");
  const strong = a.length >= 10; const match = a === b && b.length > 0;
  return (
    <div className="auth"><h1>Choose a new password</h1>
      <Field label="New password" required helper="At least 10 characters." error={a && !strong ? "Use at least 10 characters." : undefined}><TextInput value={a} onChange={setA} type="password" /></Field>
      <Field label="Confirm password" required error={b && !match ? "Passwords do not match." : undefined}><TextInput value={b} onChange={setB} type="password" /></Field>
      <Button size="lg" full disabled={!strong || !match} onClick={() => { toast("Password updated. Sign in with your new password."); setStage("login"); }}>Update password</Button></div>
  );
}
function Register() {
  const { setStage } = useNav(); const [f, setF] = useState({ name: "", company: "", email: "", pw: "" }); const [agree, setAgree] = useState(false);
  const set = (k: string) => (v: string) => setF(p => ({ ...p, [k]: v }));
  const ok = f.name && f.company && emailOk(f.email) && f.pw.length >= 10 && agree;
  return (
    <div className="auth"><Back to="login" /><h1>Create your account</h1>
      <Field label="Your name" required><TextInput value={f.name} onChange={set("name")} /></Field><Field label="Company" required><TextInput value={f.company} onChange={set("company")} /></Field>
      <Field label="Work email" required><TextInput value={f.email} onChange={set("email")} type="email" /></Field><Field label="Password" required helper="At least 10 characters."><TextInput value={f.pw} onChange={set("pw")} type="password" /></Field>
      <Toggle on={agree} onChange={setAgree} label="I agree to the Terms and Privacy policy" />
      <Button size="lg" full disabled={!ok} onClick={() => setStage("verify")}>Create account</Button></div>
  );
}
function Verify() {
  const { setStage } = useNav(); const [c, setC] = useState("");
  return (
    <div className="auth"><div style={{ display: "grid", placeItems: "center", width: 64, height: 64, borderRadius: 32, background: "var(--primary-10)" }}><EnvelopeSimple size={32} color="var(--primary-text)" /></div><h1>Verify your email</h1><p className="muted">We sent a link to your inbox. Open it, or enter the 6-digit code.</p>
      <Field label="Verification code"><TextInput value={c} onChange={v => setC(v.replace(/\D/g, "").slice(0, 6))} placeholder="123456" /></Field>
      <Button size="lg" full disabled={c.length !== 6} onClick={() => setStage("onboarding")}>Verify and continue</Button><Button variant="text" onClick={() => setStage("login")}>Resend email</Button></div>
  );
}
function Invite() {
  const { setStage } = useNav(); const [pw, setPw] = useState("");
  return (
    <div className="auth"><Back to="login" /><h1>You're invited</h1><Card><div className="row-title">Acme Field Services</div><div className="row-sub">alex@acmefield.com invited you as <b>Technician</b>.</div></Card>
      <Field label="Your name" required><TextInput value="Chris Walker" onChange={() => {}} /></Field><Field label="Create password" required helper="At least 10 characters."><TextInput value={pw} onChange={setPw} type="password" /></Field>
      <Button size="lg" full disabled={pw.length < 10} onClick={() => setStage("app")}>Accept invite</Button></div>
  );
}
function Onboarding() {
  const { setStage, toast } = useNav(); const [step, setStep] = useState(0); const [types, setTypes] = useState(["HVAC", "Plumbing", "Electrical"]); const [zones, setZones] = useState(["North", "South", "East", "West", "Central"]);
  const [name, setName] = useState(""); const [inv, setInv] = useState<{ e: string; r: string }[]>([]); const [ie, setIe] = useState(""); const [ir, setIr] = useState("Technician");
  const tog = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
  return (
    <div className="auth" style={{ gap: 14 }}><Stepper steps={["Company", "Services & zones", "Team", "Review"]} current={step} />
      {step === 0 && <><h1>Tell us about your company</h1><Field label="Company name" required><TextInput value={name} onChange={setName} /></Field><Field label="Industry"><SelectField value="" onChange={() => {}} options={["HVAC & mechanical", "Facilities", "Electrical", "Elevators"]} placeholder="Choose industry" /></Field><Field label="Time zone"><SelectField value="America/New_York" onChange={() => {}} options={["America/New_York", "America/Chicago", "Europe/London", "Asia/Kolkata"]} /></Field><div className="grid2"><Field label="Hours start"><TextInput value="08:00" /></Field><Field label="Hours end"><TextInput value="17:00" /></Field></div></>}
      {step === 1 && <><h1>Services and zones</h1><p className="muted">Pick the trades you offer and the zones you cover.</p><ChipRow>{["HVAC", "Mechanical", "Plumbing", "Electrical", "Preventive", "Elevator"].map(t => <Chip key={t} label={t} selected={types.includes(t)} onClick={() => tog(types, setTypes, t)} />)}</ChipRow><div className="chip-row" style={{ flexWrap: "wrap", margin: 0, padding: 0 }}>{zones.map(z => <Chip key={z} label={z} selected onClear={() => setZones(zones.filter(x => x !== z))} onClick={() => {}} />)}<Chip label="Add zone" onClick={() => setZones([...zones, `Zone ${zones.length + 1}`])} /></div></>}
      {step === 2 && <><h1>Invite your team</h1><div className="grid2" style={{ gridTemplateColumns: "1fr" }}><Field label="Email"><TextInput value={ie} onChange={setIe} placeholder="name@company.com" /></Field><Field label="Role"><SelectField value={ir} onChange={setIr} options={["Dispatcher", "Service coordinator", "Service manager", "Technician", "Administrator"]} /></Field></div><Button variant="secondary" icon={<Plus size={16} />} disabled={!emailOk(ie)} onClick={() => { setInv([...inv, { e: ie, r: ir }]); setIe(""); }}>Add person</Button>{inv.map(i => <Card key={i.e}><div className="spread"><div><div className="row-title">{i.e}</div><div className="row-sub">{i.r}</div></div><button aria-label="Remove" onClick={() => setInv(inv.filter(x => x.e !== i.e))}><X size={18} /></button></div></Card>)}</>}
      {step === 3 && <><h1>Review and finish</h1><Card><div className="kv"><span>Company</span><b>{name || "—"}</b></div><div className="kv"><span>Trades</span><b>{types.join(", ")}</b></div><div className="kv"><span>Zones</span><b>{zones.join(", ")}</b></div><div className="kv"><span>Invites</span><b>{inv.length}</b></div></Card></>}
      <div style={{ display: "flex", gap: 10, marginTop: "auto" }}>{step > 0 && <Button variant="secondary" full onClick={() => setStep(step - 1)}>Back</Button>}<Button full size="lg" disabled={step === 0 && !name} onClick={() => step < 3 ? setStep(step + 1) : (toast("Workspace ready"), setStage("app"))}>{step < 3 ? "Continue" : "Finish setup"}</Button></div>
    </div>
  );
}

export function AuthFlow() {
  const { stage } = useNav();
  return stage === "splash" ? <Splash /> : stage === "login" ? <Login /> : stage === "forgot" ? <Forgot /> : stage === "forgot-sent" ? <ForgotSent /> : stage === "reset" ? <Reset /> : stage === "register" ? <Register /> : stage === "verify" ? <Verify /> : stage === "invite" ? <Invite /> : <Onboarding />;
}
