import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Leaf, LogOut } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { MENU_POR_PERFIL, estaAtivo } from './menuConfig';
import './Sidebar.css';

function ItemLink({ item, pathname, sub = false }) {
  const ativo = estaAtivo(item, pathname);
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={`sidebar__link ${sub ? 'sidebar__link--sub' : ''} ${ativo ? 'sidebar__link--active' : ''}`}
      aria-current={ativo ? 'page' : undefined}
    >
      {Icon && <Icon size={18} aria-hidden="true" />}
      {item.label}
    </Link>
  );
}

function Grupo({ item, pathname }) {
  const filhoAtivo = item.children.some((c) => estaAtivo(c, pathname));
  const [aberto, setAberto] = useState(filhoAtivo);
  const Icon = item.icon;
  return (
    <li>
      <button
        type="button"
        className="sidebar__link sidebar__group"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
      >
        <Icon size={18} aria-hidden="true" />
        {item.label}
        <ChevronDown size={16} className="sidebar__chevron" aria-hidden="true" />
      </button>
      {aberto && (
        <ul className="sidebar__sublist">
          {item.children.map((filho) => (
            <li key={filho.to}>
              <ItemLink item={filho} pathname={pathname} sub />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const perfilBruto = String(user?.perfil ?? '').toUpperCase();
  const perfil = perfilBruto === 'ADMIN' ? 'ADMINISTRADOR' : perfilBruto;
  const itens = MENU_POR_PERFIL[perfil] ?? MENU_POR_PERFIL.DOADOR;

  const sair = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <span className="sidebar__logo-mark" aria-hidden="true">
          <Leaf size={18} />
        </span>
        EcoCiclo
      </div>

      <nav className="sidebar__nav" aria-label="Menu principal">
        <ul className="sidebar__list">
          {itens.map((item) =>
            item.children ? (
              <Grupo key={item.label} item={item} pathname={pathname} />
            ) : (
              <li key={item.to}>
                <ItemLink item={item} pathname={pathname} />
              </li>
            )
          )}
        </ul>
      </nav>

      <button type="button" className="sidebar__logout" onClick={sair}>
        <LogOut size={18} aria-hidden="true" />
        Sair
      </button>
    </aside>
  );
}
