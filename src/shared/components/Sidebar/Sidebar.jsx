import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Leaf, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { MENU_POR_PERFIL, estaAtivo } from "./menuConfig";
import "./Sidebar.css";

function ItemLink({ item, pathname, sub = false }) {
  const ativo = estaAtivo(item, pathname);
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={`sidebar__link ${sub ? "sidebar__link--sub" : ""} ${ativo ? "sidebar__link--active" : ""}`}
      aria-current={ativo ? "page" : undefined}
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
        <ChevronDown
          size={16}
          className="sidebar__chevron"
          aria-hidden="true"
        />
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
  const [aberto, setAberto] = useState(false);
  const [rotaAberta, setRotaAberta] = useState(pathname);

  if (rotaAberta !== pathname) {
    setRotaAberta(pathname);
    setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return undefined;
    const fechar = (e) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", fechar);
    return () => document.removeEventListener("keydown", fechar);
  }, [aberto]);

  const perfilBruto = String(user?.perfil ?? "").toUpperCase();
  const perfil = perfilBruto === "ADMIN" ? "ADMINISTRADOR" : perfilBruto;
  const itens = MENU_POR_PERFIL[perfil] ?? MENU_POR_PERFIL.DOADOR;

  const sair = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className={`sidebar${aberto ? " sidebar--aberta" : ""}`}>
      <div className="sidebar__topo">
        <div className="sidebar__logo">
          <span className="sidebar__logo-mark" aria-hidden="true">
            <Leaf size={18} />
          </span>
          EcoCiclo
        </div>
        <button
          type="button"
          className="sidebar__toggle"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          aria-controls="sidebar-gaveta"
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {aberto && (
        <div
          className="sidebar__overlay"
          onClick={() => setAberto(false)}
          aria-hidden="true"
        />
      )}

      <div id="sidebar-gaveta" className="sidebar__gaveta">
        <nav className="sidebar__nav" aria-label="Menu principal">
          <ul className="sidebar__list">
            {itens.map((item) =>
              item.children ? (
                <Grupo key={item.label} item={item} pathname={pathname} />
              ) : (
                <li key={item.to}>
                  <ItemLink item={item} pathname={pathname} />
                </li>
              ),
            )}
          </ul>
        </nav>

        <button type="button" className="sidebar__logout" onClick={sair}>
          <LogOut size={18} aria-hidden="true" />
          Sair
        </button>
      </div>
    </aside>
  );
}
