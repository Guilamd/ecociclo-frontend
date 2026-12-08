import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import MinhasAvaliacoes from "../pages/MinhasAvaliacoes";
import { listarAvaliacoes } from "../services/avaliacaoService";
import { api } from "../../../shared/services/api";

vi.mock("../services/avaliacaoService", () => ({
  listarAvaliacoes: vi.fn(),
}));

vi.mock("../../../shared/services/api", () => ({
  api: { get: vi.fn() },
}));

const AVALIACOES_MOCK = [
  {
    id: "av-1",
    nota: 4,
    comentario: "",
    data: "2026-12-01T10:00:00.000Z",
    agendamentoId: "ag-11111111",
    doadorId: "doador-1",
    coletorId: "coletor-1",
  },
  {
    id: "av-2",
    nota: 5,
    comentario: "Excelente atendimento e pontualidade!",
    data: "2026-12-03T14:30:00.000Z",
    agendamentoId: "ag-22222222",
    doadorId: "doador-2",
    coletorId: "coletor-1",
  },
  {
    id: "av-3",
    nota: 3,
    comentario: "Coleta realizada dentro do combinado.",
    data: "2026-12-02T09:15:00.000Z",
    agendamentoId: "ag-33333333",
    doadorId: "doador-3",
    coletorId: "coletor-1",
  },
  {
    id: "av-outro",
    nota: 1,
    comentario: "Avaliação de outro coletor",
    data: "2026-12-03T18:00:00.000Z",
    agendamentoId: "ag-99999999",
    doadorId: "doador-4",
    coletorId: "coletor-2",
  },
];

function renderMinhasAvaliacoes(initialEntries = ["/minhas-avaliacoes"]) {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: "coletor-1", nome: "Carlos Coletor", perfil: "COLETOR" },
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/minhas-avaliacoes" element={<MinhasAvaliacoes />} />
          <Route path="/perfil" element={<p>Página de Perfil</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("MinhasAvaliacoes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe estado de carregamento e Sidebar do Coletor com Perfil ativo enquanto busca avaliações", () => {
    listarAvaliacoes.mockReturnValue(new Promise(() => {}));

    renderMinhasAvaliacoes();

    const perfilLink = screen.getByRole("link", { name: /Perfil/i });
    expect(perfilLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Carregando avaliações...")).toBeInTheDocument();
  });

  it("filtra pelo coletor autenticado, exibe PageHeader, StatCards, ResumoEstrelas e ordena mais recente primeiro", async () => {
    listarAvaliacoes.mockResolvedValue(AVALIACOES_MOCK);

    renderMinhasAvaliacoes();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Minhas avaliações" })
    ).toBeInTheDocument();

    // Garante que avaliação de outro coletor não é exibida
    expect(screen.queryByText("Agendamento #ag-99999")).not.toBeInTheDocument();

    const statsSection = screen.getByLabelText("Resumo das avaliações");
    expect(within(statsSection).getByText("3")).toBeInTheDocument();
    expect(within(statsSection).getByText("Avaliações recebidas")).toBeInTheDocument();
    expect(within(statsSection).getByText("4.0")).toBeInTheDocument();
    expect(within(statsSection).getByText("Nota média")).toBeInTheDocument();
    expect(within(statsSection).getByText("2")).toBeInTheDocument();
    expect(within(statsSection).getByText("Com comentário")).toBeInTheDocument();

    expect(screen.getByText("3 avaliações")).toBeInTheDocument();

    // Ordenação mais recente primeiro: av-2 (03/12), av-3 (02/12), av-1 (01/12)
    const titulosCards = screen
      .getAllByRole("heading", { level: 3 })
      .map((el) => el.textContent);
    expect(titulosCards).toEqual([
      "Agendamento #ag-22222",
      "Agendamento #ag-33333",
      "Agendamento #ag-11111",
    ]);
  });

  it("expande e recolhe comentário no CardAvaliacao", async () => {
    const user = userEvent.setup();
    listarAvaliacoes.mockResolvedValue([AVALIACOES_MOCK[1]]);

    renderMinhasAvaliacoes();

    const toggleBtn = await screen.findByRole("button", { name: "Ver comentário" });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText('"Excelente atendimento e pontualidade!"')
    ).not.toBeInTheDocument();

    await user.click(toggleBtn);

    const ocultarBtn = screen.getByRole("button", { name: "Ocultar comentário" });
    expect(ocultarBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText('"Excelente atendimento e pontualidade!"')
    ).toBeInTheDocument();

    await user.click(ocultarBtn);

    expect(
      screen.getByRole("button", { name: "Ver comentário" })
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText('"Excelente atendimento e pontualidade!"')
    ).not.toBeInTheDocument();
  });

  it("filtra por estrelas e 'Com comentário', exibe EmptyState sem resultados e restaura com Limpar filtro", async () => {
    const user = userEvent.setup();
    listarAvaliacoes.mockResolvedValue(AVALIACOES_MOCK);

    renderMinhasAvaliacoes();

    await screen.findByText("Agendamento #ag-22222");

    await user.click(screen.getByRole("button", { name: "5 estrelas" }));
    expect(screen.getByText("Agendamento #ag-22222")).toBeInTheDocument();
    expect(screen.queryByText("Agendamento #ag-33333")).not.toBeInTheDocument();
    expect(screen.queryByText("Agendamento #ag-11111")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Com comentário" }));
    expect(screen.getByText("Agendamento #ag-22222")).toBeInTheDocument();
    expect(screen.getByText("Agendamento #ag-33333")).toBeInTheDocument();
    expect(screen.queryByText("Agendamento #ag-11111")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "1 estrela" }));
    expect(
      screen.getByText("Nenhuma avaliação encontrada para este filtro")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtro" }));
    expect(screen.getByText("Agendamento #ag-22222")).toBeInTheDocument();
    expect(screen.getByText("Agendamento #ag-33333")).toBeInTheDocument();
    expect(screen.getByText("Agendamento #ag-11111")).toBeInTheDocument();
  });

  it("exibe EmptyState inicial quando não há avaliações recebidas", async () => {
    listarAvaliacoes.mockResolvedValue([]);

    renderMinhasAvaliacoes();

    expect(
      await screen.findByText("Nenhuma avaliação recebida ainda")
    ).toBeInTheDocument();
  });

  it("exibe EmptyState de erro amigável sem vazar termos técnicos e recarrega ao clicar em Tentar novamente (SEC-05)", async () => {
    const user = userEvent.setup();
    listarAvaliacoes
      .mockRejectedValueOnce({
        response: {
          status: 500,
          data: { message: "SQL exception in Hibernate JPA query" },
        },
      })
      .mockResolvedValueOnce([AVALIACOES_MOCK[1]]);

    renderMinhasAvaliacoes();

    expect(
      await screen.findByText("Não foi possível carregar as avaliações")
    ).toBeInTheDocument();

    const erroTexto = screen.getByText(
      "Não foi possível carregar as avaliações. Tente novamente em instantes."
    );
    expect(erroTexto).toBeInTheDocument();
    expect(erroTexto.textContent).not.toMatch(/sql|hibernate|jpa|exception/i);

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => {
      expect(screen.getByText("Agendamento #ag-22222")).toBeInTheDocument();
    });
  });

  it("não renderiza emojis ou símbolos Unicode decorativos no DOM (MEL-019)", async () => {
    listarAvaliacoes.mockResolvedValue(AVALIACOES_MOCK);

    const { container } = renderMinhasAvaliacoes();
    await screen.findByText("Agendamento #ag-22222");

    const texto = container.textContent || "";
    expect(texto).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(texto).not.toMatch(/[🌿★☆▲▼⭐📍📞]/u);
  });

  it("sem permissão para a lista, mostra a média e o total do perfil", async () => {
    listarAvaliacoes.mockRejectedValue({ response: { status: 403 } });
    api.get.mockResolvedValue({ data: { avaliacaoMedia: 4.5, totalAvaliacoes: 2 } });

    renderMinhasAvaliacoes();

    expect(await screen.findByText("Comentários indisponíveis")).toBeInTheDocument();
    const resumo = screen.getByLabelText("Resumo das avaliações");
    expect(within(resumo).getByText("2")).toBeInTheDocument();
    expect(within(resumo).getByText("4.5")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/api/usuarios/me");
  });
});
