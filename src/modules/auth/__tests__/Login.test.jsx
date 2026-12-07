import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { api } from '../../../shared/services/api';
import Login from '../pages/login';

vi.mock('../../../shared/services/api', () => ({
  api: { post: vi.fn(), get: vi.fn() },
}));

function renderLogin() {
  const login = vi.fn();
  render(
    <AuthContext.Provider value={{ user: null, login, logout: vi.fn(), loading: false }}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<p>Início doador</p>} />
          <Route path="/dashboard-coletor" element={<p>Início coletor</p>} />
          <Route path="/admin-dashboard" element={<p>Início admin</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return { login };
}

async function preencher(user, email, senha) {
  if (email) await user.type(screen.getByLabelText('E-mail'), email);
  if (senha) await user.type(screen.getByLabelText('Senha'), senha);
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('Login (CT-001)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('mostra os elementos do Figma e não tem botão Voltar', () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByText('Acesse sua conta para continuar')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('placeholder', 'seu@email.com');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('placeholder', 'Mínimo 6 caracteres');
    expect(screen.getByLabelText('Lembrar meu acesso')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toHaveAttribute('href', '/recuperar-senha');
    expect(screen.getByRole('link', { name: 'Criar agora' })).toHaveAttribute('href', '/criar-conta');
    expect(screen.queryByRole('button', { name: /voltar/i })).not.toBeInTheDocument();
  });

  it('valida e-mail e senha no próprio campo antes de enviar', async () => {
    const user = userEvent.setup();
    renderLogin();

    await preencher(user, 'email-invalido', '123');

    expect(screen.getByText('Digite um e-mail válido (ex: nome@email.com).')).toBeInTheDocument();
    expect(screen.getByText('A senha deve ter no mínimo 6 caracteres.')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(api.post).not.toHaveBeenCalled();
  });

  it('mostra o erro de login dentro do card, abaixo do formulário', async () => {
    api.post.mockRejectedValue({ response: { status: 401 } });
    const user = userEvent.setup();
    renderLogin();

    await preencher(user, 'ana@email.com', 'senhaerrada');

    const alerta = await screen.findByText('E-mail ou senha incorretos.');
    const card = screen.getByLabelText('E-mail').closest('form');
    expect(within(card).getByText('E-mail ou senha incorretos.')).toBe(alerta);
    expect(localStorage.getItem('ecoCicloToken')).toBeNull();
  });

  it('desabilita o botão e mostra loading enquanto envia', async () => {
    let resolver;
    api.post.mockReturnValue(new Promise((r) => { resolver = r; }));
    api.get.mockResolvedValue({ data: { perfil: 'DOADOR' } });
    const user = userEvent.setup();
    renderLogin();

    await preencher(user, 'ana@email.com', '123456');

    const botao = screen.getByRole('button', { name: 'Entrando...' });
    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');

    resolver({ data: { token: 'abc' } });
    expect(await screen.findByText('Início doador')).toBeInTheDocument();
  });

  it.each([
    ['DOADOR', 'Início doador'],
    ['COLETOR', 'Início coletor'],
    ['ADMINISTRADOR', 'Início admin'],
  ])('após login como %s vai para o início do perfil', async (perfil, destino) => {
    api.post.mockResolvedValue({ data: { token: 'abc' } });
    api.get.mockResolvedValue({ data: { id: 1, perfil } });
    const user = userEvent.setup();
    const { login } = renderLogin();

    await preencher(user, 'ana@email.com', '123456');

    expect(await screen.findByText(destino)).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/api/usuarios/login', { email: 'ana@email.com', senha: '123456' });
    expect(api.get).toHaveBeenCalledWith('/api/usuarios/me');
    expect(login).toHaveBeenCalledWith({ id: 1, perfil });
    expect(localStorage.getItem('ecoCicloToken')).toBe('abc');
  });

  it('lembra o e-mail quando "Lembrar meu acesso" está marcado', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc' } });
    api.get.mockResolvedValue({ data: { perfil: 'DOADOR' } });
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByLabelText('Lembrar meu acesso'));
    await preencher(user, 'ana@email.com', '123456');

    await waitFor(() => expect(localStorage.getItem('ecoCicloEmailLembrado')).toBe('ana@email.com'));
  });
});
