import { Link, NavLink } from 'react-router-dom';
import { asset, pages } from '../features/catalog';

export function Navigation() {
  return (
    <header className="site-header bg-panel flex items-center justify-between">
      <Link to="/" className="brand-link shrink-0" aria-label="Entertainment home">
        <img src={asset('assets/logo.svg')} alt="" width="32" height="26" />
      </Link>
      <nav aria-label="Main navigation" className="nav-links flex items-center">
        {Object.values(pages).map((page) => (
          <NavLink key={page.path} to={page.path} end={page.path === '/'} className="nav-link" aria-label={page.label} title={page.label}>
            <span className="nav-icon" aria-hidden="true" style={{ maskImage: `url(${asset(`assets/icon-nav-${page.icon}.svg`)})` }} />
          </NavLink>
        ))}
      </nav>
      <Link to="/login" className="avatar-link shrink-0" aria-label="Account — demo login" title="Account">
        <img src={asset('assets/image-avatar.png')} alt="" width="40" height="40" />
      </Link>
    </header>
  );
}
