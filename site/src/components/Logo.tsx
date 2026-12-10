import { Link } from 'react-router-dom';

export default function Logo({ big, to = '/' }: { big?: boolean; to?: string }) {
  return (
    <Link to={to} className={`logo ${big ? 'big' : ''}`} aria-label="MAWTEN موطن">
      <span className="logo-ar">موطن</span>
      <span className="logo-en">MAWTEN</span>
    </Link>
  );
}
