// The admin dashboard frame: sidebar on the left (slide-out on phones), page title and actions on top.
// Admins see the MANAGE section; the super admin also sees SYSTEM (config/navigation.js → ADMIN_MENU).
// Log out is always reachable: in the profile menu at the top right, and pinned at the bottom of the
// sidebar (only the links in between scroll, so a long menu never pushes it off a small screen).
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, Icon, Logo } from '../ui';
import { NavItem } from './NavItem.jsx';
import { ProfileMenu } from './ProfileMenu.jsx';
import { NotificationBell } from '../notifications/NotificationBell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLive } from '../../context/LiveContext.jsx';
import { ADMIN_MENU } from '../../config/navigation.js';
import { ROLE_LABELS } from '../../config/roles.js';

export function AdminShell({ title, sub, actions, children }) {
  const { account, role, isSuperAdmin, signOut } = useAuth();
  const { waiting, unreadMessages } = useLive();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const sections = ADMIN_MENU.filter((s) => s.roles.includes(role));
  const total = waiting.applications + waiting.reports + waiting.tickets + unreadMessages;
  const close = () => setMenuOpen(false);

  // On short screens the links scroll: fade the bottom edge while there are more links below.
  const scrollRef = useRef(null);
  const [moreBelow, setMoreBelow] = useState(false);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () => setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    update();
    el.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections.length, menuOpen]);

  const logOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className={`shell ${isSuperAdmin ? 'shell-super' : ''}`}>
      <div className="shell-topbar">
        <button type="button" className="icon-btn" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <Icon name="Menu" size={24} />{total > 0 && <span className="tab-badge">{total}</span>}
        </button>
        <Logo light to="/admin" />
        <div className="row gap-8">
          <NotificationBell light />
          <ProfileMenu compact />
        </div>
      </div>
      {menuOpen && <div className="drawer-backdrop" onClick={close} />}
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <button type="button" className="icon-btn drawer-close" aria-label="Close menu" onClick={close}><Icon name="X" size={22} /></button>
          <Logo light to="/admin" />
          <span className={`role-badge ${isSuperAdmin ? 'gold' : ''}`}>{ROLE_LABELS[role]?.toUpperCase()}</span>
        </div>
        <div ref={scrollRef} className={`sidebar-scroll ${moreBelow ? 'more-below' : ''}`}>
          {sections.map((s) => (
            <div key={s.label} className="col gap-6 sidebar-section">
              <span className="sidebar-label">{s.label}</span>
              <nav className="col gap-4">{s.items.map((it) => <NavItem key={it.to} link={it} variant="side" onClick={close} />)}</nav>
            </div>
          ))}
        </div>
        {moreBelow && (
          <button type="button" className="sidebar-more" onClick={() => scrollRef.current?.scrollBy({ top: 240, behavior: 'smooth' })}>
            <Icon name="ChevronDown" size={14} /> More
          </button>
        )}
        <div className="sidebar-bottom">
          <Link to="/" className="sidebar-item" onClick={close}><Icon name="Globe" size={18} /><span className="fill">View the website</span><Icon name="ExternalLink" size={14} /></Link>
          <Link to="/account" className="sidebar-profile" title="Account settings" onClick={close}>
            <Avatar name={account?.name || ' '} src={account?.avatar} size={36} />
            <div className="col fill min0">
              <span className="semibold truncate">{account?.name}</span>
              <span className="xs truncate">{account?.email}</span>
            </div>
          </Link>
          <button type="button" className="sidebar-item sidebar-logout" onClick={logOut}><Icon name="LogOut" size={18} /><span className="fill">Log out</span></button>
        </div>
      </aside>
      <main className="shell-main">
        <div className="row between page-heading">
          <div className="col gap-6">
            <h1 className="h1-sm">{title}</h1>
            {sub && <p className="muted">{sub}</p>}
          </div>
          <div className="row gap-12 wrap">
            {actions}
            <span className="row gap-10 desktop-only"><NotificationBell /><ProfileMenu compact /></span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
