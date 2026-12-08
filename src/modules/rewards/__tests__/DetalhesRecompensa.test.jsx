import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { buscarRecompensaPorId, listarResgates } from "../services/recompensaService";
import DetalhesRecompensa from "../pages/DetalhesRecompensa";

vi.mock("../services/recompensaService", () => ({
  buscarRecompensaPorId: vi.fn(),
  listarResgates: vi.fn(),
}));

const recompensaMock = {
  id: "rec-1",
  nome: "Muda de planta",
  descricao: "Muda nativa para plantar em casa ou na escola.",
  custoPontos: 50,
  quantidadeDisponivel: 5,
  disponivel: true,
  imagem: "https://exemplo.com/muda.png",
};

const resgateMock = {
  id: "res-1",
  data: "2026-11-12T14:30:00",
  pontosGastos: 50,
  status: "PENDENTE",
  doadorId: "doador-1",
  doadorNome: "Maria Silva",
  recompensaId: "rec-1",
  recompensaNome: "Muda de planta",
};

function renderDetalhes(
  initialEntries = [
    {
      pathname: "/detalhes-recompensas",
      search: "?id=rec-1&resgateId=res-1",
      state: { resgate: resgateMock },
    },
  ]
) {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: "doador-1", nome: "Maria Silva", perfil: "DOADOR" },
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/minhas-recompensas" element={<p>Lista de minhas recompensas</p>} />
          <Route path="/detalhes-recompensas" element={<DetalhesRecompensa />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("DetalhesRecompensa", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    buscarRecompensaPorId.mockResolvedValue(recompensaMock);
    listarResgates.mockResolvedValue([resgateMock]);
  });

  it("carrega recompensa via API e exibe imagem, nome, descrição, custo, detalhes do resgate e botão Voltar", async () => {
    let resolver;
    buscarRecompensaPorId.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve;
        })
    );

    renderDetalhes();

    expect(screen.getByText("Carregando recompensa...")).toBeInTheDocument();
    expect(buscarRecompensaPorId).toHaveBeenCalledWith("rec-1");

    resolver(recompensaMock);

    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1, name: "Muda de planta" })).toBeInTheDocument();
    });

    const img = screen.getByRole("img", { name: "Muda de planta" });
    expect(img).toHaveAttribute("src", "https://exemplo.com/muda.png");
    expect(screen.getByText("Muda nativa para plantar em casa ou na escola.")).toBeInTheDocument();
    expect(screen.getAllByText("50 pontos").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Como retirar?")).toBeInTheDocument();
    expect(screen.getAllByText("Aguardando retirada").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
  });

  it("exibe fallback visual quando imagem falha ao carregar", async () => {
    renderDetalhes();

    await waitFor(() => {
      expect(screen.getByRole("img", { name: "Muda de planta" })).toBeInTheDocument();
    });

    fireEvent.error(screen.getByRole("img", { name: "Muda de planta" }));

    expect(screen.queryByRole("img", { name: "Muda de planta" })).not.toBeInTheDocument();
  });

  it("recupera os dados do resgate via listarResgates quando aberto direto pela URL sem state", async () => {
    renderDetalhes(["/detalhes-recompensas?id=rec-1&resgateId=res-1"]);

    await waitFor(() => {
      expect(screen.getByText("Detalhes do resgate")).toBeInTheDocument();
    });

    expect(listarResgates).toHaveBeenCalledWith({ doadorId: "doador-1" });
    expect(screen.getAllByText("Aguardando retirada").length).toBeGreaterThanOrEqual(1);
  });

  it("volta para a tela anterior ao clicar em Voltar", async () => {
    renderDetalhes([
      "/minhas-recompensas",
      {
        pathname: "/detalhes-recompensas",
        search: "?id=rec-1&resgateId=res-1",
        state: { resgate: resgateMock },
      },
    ]);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByText("Lista de minhas recompensas")).toBeInTheDocument();
  });

  it("exibe Recompensa não encontrada sem id ou em erro 404", async () => {
    renderDetalhes(["/detalhes-recompensas"]);

    await waitFor(() => {
      expect(screen.getByText("Recompensa não encontrada")).toBeInTheDocument();
    });

    buscarRecompensaPorId.mockRejectedValueOnce({ response: { status: 404 } });
    renderDetalhes(["/detalhes-recompensas?id=inexistente"]);

    await waitFor(() => {
      expect(screen.getAllByText("Recompensa não encontrada").length).toBeGreaterThanOrEqual(1);
    });
  });

  it("exibe estado de erro em falha da API e permite tentar novamente", async () => {
    buscarRecompensaPorId.mockRejectedValueOnce(new Error("Erro 500"));

    renderDetalhes(["/detalhes-recompensas?id=rec-1"]);

    await waitFor(() => {
      expect(screen.getByText("Não foi possível carregar a recompensa")).toBeInTheDocument();
    });

    buscarRecompensaPorId.mockResolvedValueOnce(recompensaMock);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1, name: "Muda de planta" })).toBeInTheDocument();
    });
  });
});
