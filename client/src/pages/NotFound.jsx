import { Link } from "react-router-dom";
export default function NotFound() {
  return <main className="not-found"><span className="eyebrow">404 — PAGE NOT FOUND</span><h1>Looks like this<br />page wandered off.</h1><p>The page you’re looking for doesn’t exist or has moved.</p><Link className="button button-primary" to="/">Back to homepage</Link></main>;
}
