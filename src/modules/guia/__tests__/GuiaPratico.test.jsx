import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { ProtectedRoute } from '../../../shared/components';
import GuiaPratico from '../pages/GuiaPratico';

function renderGuia({ user = { id: 'u-1', nome: 'Laura', perfil: 'DOADOR' } } = {}) {
  return render(
    <AuthContext.Provider value={{ user, loading: false, logout: vi.fn() }}>
      <MemoryRouter initialEntries={['/guia']}>
        <Routes>
          <Route path="/login" element={<p>Tela de login</p>} />
          <Route path="/admin-dashboard" element={<p>Painel admin</p>} />
          <Route element={<ProtectedRoute perfis={['DOADOR', 'COLETOR']} />}>
            <Route path="/guia" element={<GuiaPratico />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('GuiaPratico (REQ-001)', () => {
  it('renderiza PageHeader, Sidebar ativa e os 4 passos de "Como funciona" para Doador', () => {
    renderGuia({ user: { id: 'd-1', nome: 'Laura', perfil: 'DOADOR' } });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Separe certo, recicle melhor' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Veja como funciona o agendamento, o que pode ser reciclado e como preparar o material para o coletor.'
      )
    ).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(nav).getByRole('link', { name: 'Guia prático' })).toHaveAttribute(
      'aria-current',
      'page'
    );

    const comoFunciona = screen.getByRole('region', { name: 'Como funciona' });
    expect(within(comoFunciona).getByText('Passo 1')).toBeInTheDocument();
    expect(within(comoFunciona).getByText('Passo 2')).toBeInTheDocument();
    expect(within(comoFunciona).getByText('Passo 3')).toBeInTheDocument();
    expect(within(comoFunciona).getByText('Passo 4')).toBeInTheDocument();
    expect(within(comoFunciona).getByRole('heading', { level: 3, name: 'Separe' })).toBeInTheDocument();
    expect(within(comoFunciona).getByRole('heading', { level: 3, name: 'Agende' })).toBeInTheDocument();
    expect(
      within(comoFunciona).getByRole('heading', { level: 3, name: 'Receba o coletor' })
    ).toBeInTheDocument();
    expect(
      within(comoFunciona).getByRole('heading', { level: 3, name: 'Ganhe pontos' })
    ).toBeInTheDocument();
  });

  it('renderiza os 4 cards de materiais com cores da coleta seletiva e listas Pode / Não pode para Doador', () => {
    const { container } = renderGuia({ user: { id: 'd-1', nome: 'Laura', perfil: 'DOADOR' } });

    const materiais = screen.getByRole('region', { name: 'O que pode e o que não pode' });
    expect(
      within(materiais).getByText(
        'As cores seguem o padrão da coleta seletiva. Na dúvida sobre um item, deixe-o de fora.'
      )
    ).toBeInTheDocument();

    ['Papel', 'Plástico', 'Vidro', 'Metal'].forEach((nome) => {
      expect(within(materiais).getByRole('heading', { level: 3, name: nome })).toBeInTheDocument();
    });

    expect(container.querySelector('.gp-dot--papel')).toBeInTheDocument();
    expect(container.querySelector('.gp-dot--plastico')).toBeInTheDocument();
    expect(container.querySelector('.gp-dot--vidro')).toBeInTheDocument();
    expect(container.querySelector('.gp-dot--metal')).toBeInTheDocument();

    expect(within(materiais).getAllByText('Pode')).toHaveLength(4);
    expect(within(materiais).getAllByText('Não pode')).toHaveLength(4);

    expect(within(materiais).getByText('Jornais e revistas')).toBeInTheDocument();
    expect(within(materiais).getByText('Papel engordurado ou sujo de comida')).toBeInTheDocument();
    expect(within(materiais).getByText('Garrafas PET')).toBeInTheDocument();
    expect(within(materiais).getByText('Isopor')).toBeInTheDocument();
    expect(within(materiais).getByText('Garrafas e frascos')).toBeInTheDocument();
    expect(within(materiais).getByText('Vidro temperado, como o de box e de forno')).toBeInTheDocument();
    expect(within(materiais).getByText('Latas de alumínio e de aço')).toBeInTheDocument();
  });

  it('renderiza a versão completa do Coletor com Sidebar ativa em /guia', () => {
    renderGuia({ user: { id: 'c-1', nome: 'Carlos', perfil: 'COLETOR' } });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Colete com segurança e sem retrabalho' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'O que fazer em cada etapa da coleta, o que aceitar e o que fazer quando algo foge do combinado.'
      )
    ).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(nav).getByRole('link', { name: 'Guia prático' })).toHaveAttribute(
      'aria-current',
      'page'
    );

    const passos = screen.getByRole('region', { name: 'Passo a passo da coleta' });
    ['Veja o chamado', 'Vá até o doador', 'Confira e pese', 'Confirme a coleta'].forEach((titulo) => {
      expect(within(passos).getByRole('heading', { level: 3, name: titulo })).toBeInTheDocument();
    });

    const regras = screen.getByRole('region', { name: 'O que aceitar e o que recusar' });
    expect(within(regras).getByRole('heading', { level: 3, name: 'Aceite se' })).toBeInTheDocument();
    expect(within(regras).getByRole('heading', { level: 3, name: 'Recuse se' })).toBeInTheDocument();
    expect(within(regras).getByRole('heading', { level: 3, name: 'Segurança' })).toBeInTheDocument();
    expect(within(regras).getByText('O material está separado por tipo')).toBeInTheDocument();
    expect(within(regras).getByText('É óleo em embalagem aberta')).toBeInTheDocument();
    expect(within(regras).getByText('Use luvas e calçado fechado')).toBeInTheDocument();

    const problemas = screen.getByRole('region', { name: 'Se algo der errado' });
    expect(within(problemas).getByRole('heading', { level: 3, name: 'Doador não está' })).toBeInTheDocument();
    expect(
      within(problemas).getByRole('heading', { level: 3, name: 'Material diferente do agendado' })
    ).toBeInTheDocument();
    expect(
      within(problemas).getByRole('heading', { level: 3, name: 'Endereço não encontrado' })
    ).toBeInTheDocument();
  });

  it('bloqueia acesso anônimo e redireciona para /login', () => {
    renderGuia({ user: null });
    expect(screen.getByText('Tela de login')).toBeInTheDocument();
  });

  it('bloqueia perfil ADMINISTRADOR e redireciona para /admin-dashboard', () => {
    renderGuia({ user: { id: 'a-1', nome: 'Admin', perfil: 'ADMINISTRADOR' } });
    expect(screen.getByText('Painel admin')).toBeInTheDocument();
  });
});
