import { ArrowRight, BookOpen, Compass, Sparkles } from 'lucide-react';
import { authConfigured } from '../services/identity';

export default function Login({ onGoogle, onGuest, busy, error }: { onGoogle: () => void; onGuest: () => void; busy: boolean; error: string }) {
  return <section className="login-page" aria-label="Sign in to FeedForward">
    <div className="login-story"><p className="eyebrow">A BETTER WAY TO FOLLOW WHAT FASCINATES YOU</p><h1>Find your next<br/><span>big idea.</span></h1><p>Real research and reliable sources, translated into learning you can actually use.</p><div className="login-benefits"><span><Compass size={20}/> Explore beyond your usual feed</span><span><Sparkles size={20}/> Shape it around your interests</span><span><BookOpen size={20}/> Go deeper with articles and papers</span></div></div>
    <div className="login-card"><p className="eyebrow">WELCOME TO FEEDFORWARD</p><h2>Your curiosity starts here.</h2><p>Sign in to save your interests, or continue as a guest.</p><button className="google-button" onClick={onGoogle} disabled={busy || !authConfigured}><span aria-hidden="true">G</span> Continue with Google <ArrowRight size={18}/></button>{!authConfigured && <small>Google sign-in is ready for a Firebase project. Add the web configuration to enable it.</small>}<div className="login-divider">or</div><button className="button-primary guest-button" onClick={onGuest} disabled={busy}>Continue as guest <ArrowRight size={18}/></button><p className="login-footnote">Guest preferences stay on this device unless Firebase is configured. Your uploaded PDFs remain private to the current backend session.</p>{error && <p role="alert" className="login-error">{error}</p>}</div>
  </section>;
}
