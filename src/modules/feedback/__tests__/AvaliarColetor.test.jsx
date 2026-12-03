import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../../../context/AuthContext";
import AvaliarColetor from "../pages/Avaliarcoletor";
import { criarAvaliacao } from "../services/avaliacaoService";

vi.mock("../services/avaliacaoService", () => ({
  criarAvaliacao: vi.fn(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderAvaliarColetor(
  initialEntries = [
    "/avaliar-coletor?agendamentoId=ag-12345678&coletorId=coletor-1&coletorNome=Carlos%20Coletor",
  ]
) {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: "doador-1", nome: "Maria Doadora", perfil: "DOADOR" },
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/avaliar-coletor" element={<AvaliarColetor />} />
          <Route path="/historico" element={<p>Página de Histórico</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("AvaliarColetor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe Sidebar do Doador com Histórico ativo, PageHeader e dados do coletor via query params", () => {
    renderAvaliarColetor();

    const historicoLink = screen.getByRole("link", { name: /Histórico/i });
    expect(historicoLink).toHaveAttribute("aria-current", "page");

    expect(
      screen.getByRole("heading", { level: 1, name: "Avaliar coletor" })
    ).toBeInTheDocument();
    expect(screen.getByText("Carlos Coletor")).toBeInTheDocument();
    expect(screen.getByText("Agendamento #ag-12345")).toBeInTheDocument();
  });

  it("exibe EmptyState quando acessado sem agendamentoId e redireciona para o histórico", async () => {
    const user = userEvent.setup();
    renderAvaliarColetor(["/avaliar-coletor"]);

    expect(
      screen.getByText("Nenhuma coleta selecionada")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ir para o histórico" }));
    expect(screen.getByText("Página de Histórico")).toBeInTheDocument();
  });

  it("envia avaliação com nota e comentário, exibe Modal de sucesso e navega ao histórico", async () => {
    const user = userEvent.setup();
    criarAvaliacao.mockResolvedValue({ id: "av-1" });

    renderAvaliarColetor();

    const enviarBtn = screen.getByRole("button", { name: "Enviar avaliação" });
    expect(enviarBtn).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "5 estrelas" }));
    expect(enviarBtn).toBeEnabled();

    const comentarioInput = screen.getByLabelText(/Comentário/i);
    await user.type(comentarioInput, "Coletor muito pontual e educado.");

    await user.click(enviarBtn);

    await waitFor(() => {
      expect(criarAvaliacao).toHaveBeenCalledTimes(1);
    });
    expect(criarAvaliacao).toHaveBeenCalledWith({
      nota: 5,
      comentario: "Coletor muito pontual e educado.",
      agendamentoId: "ag-12345678",
    });

    expect(toast.success).toHaveBeenCalledWith("Avaliação enviada com sucesso!");
    expect(
      screen.getByRole("heading", { name: "Avaliação enviada!" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Voltar ao histórico" }));
    expect(screen.getByText("Página de Histórico")).toBeInTheDocument();
  });

  it("exibe mensagem amigável em role=alert sem vazar termos SQL/JPA quando ocorre erro técnico (SEC-05)", async () => {
    const user = userEvent.setup();
    criarAvaliacao.mockRejectedValue({
      response: {
        status: 500,
        data: {
          message:
            "could not execute statement; SQL [insert into avaliacoes]; constraint [uk_agendamento]; Hibernate JPA exception",
        },
      },
    });

    renderAvaliarColetor();

    await user.click(screen.getByRole("radio", { name: "4 estrelas" }));
    await user.click(screen.getByRole("button", { name: "Enviar avaliação" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(
      "Não foi possível enviar sua avaliação. Tente novamente em instantes."
    );
    expect(alert.textContent).not.toMatch(/sql|constraint|hibernate|jpa/i);
  });

  it("retorna para o histórico ao clicar em Cancelar ou Voltar sem enviar avaliação", async () => {
    const user = userEvent.setup();
    renderAvaliarColetor([
      "/historico",
      "/avaliar-coletor?agendamentoId=ag-12345678&coletorId=coletor-1&coletorNome=Carlos%20Coletor",
    ]);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(criarAvaliacao).not.toHaveBeenCalled();
    expect(screen.getByText("Página de Histórico")).toBeInTheDocument();
  });
});
