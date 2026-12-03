import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { listarResgates } from "../services/recompensaService";
import MinhasRecompensas from "../pages/MinhasRecompensas";

vi.mock("../services/recompensaService", () => ({
  listarResgates: vi.fn(),
}));

const resgatesMock = [
  {
    id: "res-antigo",
    data: "2026-09-02T10:00:00",
    pontosGastos: 100,
    status: "CANCELADO",
    doadorId: "doador-1",
    doadorNome: "Maria Silva",
    recompensaId: "rec-3",
    recompensaNome: "Desconto parceiro",
  },
  {
    id: "res-recente",
    data: "2026-11-12T14:30:00",
    pontosGastos: 50,
    status: "PENDENTE",
    doadorId: "doador-1",
    doadorNome: "Maria Silva",
    recompensaId: "rec-1",
    recompensaNome: "Muda de planta",
  },
  {
    id: "res-meio",
    data: "2026-10-28T09:15:00",
    pontosGastos: 30,
    status: "CONCLUIDO",
    doadorId: "doador-1",
    doadorNome: "Maria Silva",
    recompensaId: "rec-2",
    recompensaNome: "Sacola retornável",
  },
];

function DetalhesStub() {
  const location = useLocation();
  return (
    <div>
      <p>Tela de detalhes</p>
      <p data-testid="detalhes-url">{`${location.pathname}${location.search}`}</p>
      <p data-testid="detalhes-state-nome">{location.state?.resgate?.recompensaNome || ""}</p>
    </div>
  );
}

function renderPagina() {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: "doador-1", nome: "Maria Silva", perfil: "DOADOR" },
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={["/minhas-recompensas"]}>
        <Routes>
          <Route path="/minhas-recompensas" element={<MinhasRecompensas />} />
          <Route path="/detalhes-recompensas" element={<DetalhesStub />} />
          <Route path="/recompensas" element={<p>Catálogo de recompensas</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("MinhasRecompensas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listarResgates.mockResolvedValue(resgatesMock);
  });

  it("exibe loading inicial, PageHeader correto, status e ordenação mais recentes primeiro", async () => {
    let resolver;
    listarResgates.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve;
        })
    );

    renderPagina();

    expect(screen.getByText("Carregando resgates...")).toBeInTheDocument();
    expect(listarResgates).toHaveBeenCalledWith({ doadorId: "doador-1" });

    resolver(resgatesMock);

    await waitFor(() => {
      expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    });

    expect(screen.getByText("Recompensas / Minhas recompensas")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Minhas recompensas" })).toBeInTheDocument();

    expect(screen.getByText("Aguardando retirada", { selector: ".badge" })).toBeInTheDocument();
    expect(screen.getByText("Retirada")).toBeInTheDocument();
    expect(screen.getByText("Cancelada")).toBeInTheDocument();

    expect(screen.getByText(/Resgatada em 12\/11\/2026 · 50 pontos/)).toBeInTheDocument();
    expect(screen.getByText(/Resgatada em 28\/10\/2026 · 30 pontos/)).toBeInTheDocument();
    expect(screen.getByText(/Resgatada em 02\/09\/2026 · 100 pontos/)).toBeInTheDocument();

    const titulos = screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent);
    expect(titulos).toEqual(["Muda de planta", "Sacola retornável", "Desconto parceiro"]);
  });

  it("permite alternar ordenação para mais antigas, filtrar por aba e buscar sem acento", async () => {
    renderPagina();

    await waitFor(() => {
      expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    });

    await userEvent.selectOptions(screen.getByLabelText("Ordenar resgates"), "antigas");
    const titulosAntigos = screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent);
    expect(titulosAntigos).toEqual(["Desconto parceiro", "Sacola retornável", "Muda de planta"]);

    await userEvent.click(screen.getByRole("tab", { name: /Aguardando retirada/ }));
    expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    expect(screen.queryByText("Sacola retornável")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: /Todas/ }));
    const inputBusca = screen.getByLabelText("Buscar nas minhas recompensas");
    await userEvent.type(inputBusca, "retornavel");

    expect(screen.getByText("Sacola retornável")).toBeInTheDocument();
    expect(screen.queryByText("Muda de planta")).not.toBeInTheDocument();

    await userEvent.clear(inputBusca);
    await userEvent.type(inputBusca, "inexistente");
    expect(screen.getByText("Nenhum resgate encontrado")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    expect(screen.getByText("Sacola retornável")).toBeInTheDocument();
  });

  it("abre detalhes da recompensa ao clicar no card", async () => {
    renderPagina();

    await waitFor(() => {
      expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "Ver detalhes de Muda de planta" }));

    expect(screen.getByText("Tela de detalhes")).toBeInTheDocument();
    expect(screen.getByTestId("detalhes-url")).toHaveTextContent(
      "/detalhes-recompensas?id=rec-1&resgateId=res-recente"
    );
    expect(screen.getByTestId("detalhes-state-nome")).toHaveTextContent("Muda de planta");
  });

  it("exibe EmptyState com botão Ver recompensas quando não há resgates", async () => {
    listarResgates.mockResolvedValue([]);

    renderPagina();

    await waitFor(() => {
      expect(screen.getByText("Você ainda não resgatou nenhuma recompensa")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "Ver recompensas" }));
    expect(screen.getByText("Catálogo de recompensas")).toBeInTheDocument();
  });

  it("exibe estado de erro e permite tentar novamente", async () => {
    listarResgates.mockRejectedValueOnce(new Error("Falha de rede"));

    renderPagina();

    await waitFor(() => {
      expect(screen.getByText("Não foi possível carregar suas recompensas")).toBeInTheDocument();
    });

    listarResgates.mockResolvedValueOnce(resgatesMock);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => {
      expect(screen.getByText("Muda de planta")).toBeInTheDocument();
    });
  });
});
