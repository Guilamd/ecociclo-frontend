import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { Sidebar } from '../Sidebar/Sidebar';

function renderSidebar({ perfil = 'DOADOR', rota = '/dashboard', logout = vi.fn() } = {}) {
  render(
    <AuthContext.Provider value={{ user: { perfil }, logout }}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route path="/login" element={<p>Tela de login</p>} />
          <Route path="*" element={<Sidebar />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return { logout };
}

const nomesDoMenu = () =>
  within(screen.getByRole('navigation'))
    .getAllByRole('link')
    .map((l) => l.textContent.trim());

describe('Sidebar', () => {
  it('menu do Doador', () => {
    renderSidebar({ perfil: 'DOADOR' });
    expect(screen.getByRole('button', { name: /Recompensas/ })).toBeInTheDocument();
    expect(nomesDoMenu()).toEqual(['Início', 'Agendar coleta', 'Guia prático', 'Histórico', 'Perfil']);
  });

  it('menu do Coletor', () => {
    renderSidebar({ perfil: 'COLETOR', rota: '/dashboard-coletor' });
    expect(nomesDoMenu()).toEqual(['Início', 'Coletas disponíveis', 'Guia prático', 'Histórico', 'Perfil']);
  });

  it('menu do Administrador', () => {
    renderSidebar({ perfil: 'ADMINISTRADOR', rota: '/admin-dashboard' });
    expect(nomesDoMenu()).toEqual([
      'Início',
      'Recompensas',
      'Associações',
      'Validar coletores',
      'Perfil',
    ]);
  });

  it('destaca o item da rota atual', () => {
    renderSidebar({ perfil: 'DOADOR', rota: '/historico' });
    expect(screen.getByRole('link', { name: 'Histórico' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
  });

  it('abre e fecha o submenu de Recompensas', async () => {
    renderSidebar({ perfil: 'DOADOR' });
    const toggle = screen.getByRole('button', { name: /Recompensas/ });
    expect(screen.queryByRole('link', { name: 'Disponíveis' })).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Disponíveis' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas recompensas' })).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(screen.queryByRole('link', { name: 'Disponíveis' })).not.toBeInTheDocument();
  });

  it('submenu já vem aberto quando a rota é de um subitem', () => {
    renderSidebar({ perfil: 'DOADOR', rota: '/minhas-recompensas' });
    expect(screen.getByRole('link', { name: 'Minhas recompensas' })).toHaveAttribute('aria-current', 'page');
  });

  it('Sair chama logout e vai para /login', async () => {
    const { logout } = renderSidebar();
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Tela de login')).toBeInTheDocument();
  });
});
