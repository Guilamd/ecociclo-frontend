import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import VisualizarRota from "../pages/VisualizarRota";

function renderVisualizarRota(initialEntries = ["/visualizar-rota"]) {
  return render(
    <AuthContext.Provider
      value={{
        user: { id: "coletor-1", nome: "Carlos Coletor", perfil: "COLETOR" },
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/minhas-coletas" element={<p>Minhas coletas</p>} />
          <Route path="/visualizar-rota" element={<VisualizarRota />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("VisualizarRota", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza com AppLayout, Sidebar do Coletor com Histórico ativo, PageHeader e dados padrão", () => {
    renderVisualizarRota();

    const historicoLink = screen.getByRole("link", { name: /Histórico/i });
    expect(historicoLink).toHaveAttribute("aria-current", "page");

    expect(
      screen.getByRole("heading", { level: 1, name: "Visualizar rota" })
    ).toBeInTheDocument();
    expect(screen.getByText("Coletas / Rota")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();

    expect(screen.getByText("Rua do Comércio, 789")).toBeInTheDocument();
    expect(screen.getByText("Centro, São Paulo")).toBeInTheDocument();
    expect(screen.getByText("3.5 km")).toBeInTheDocument();
    expect(screen.getByText("12 min")).toBeInTheDocument();
    expect(screen.getByText("Ana Costa")).toBeInTheDocument();
    expect(screen.getByText("(11) 99876-5432")).toBeInTheDocument();
  });

  it("exibe dados dinâmicos recebidos via location.state", () => {
    renderVisualizarRota([
      {
        pathname: "/visualizar-rota",
        state: {
          destino: { rua: "Av. Central, 100", bairro: "Bela Vista" },
          distancia: "2.1 km",
          tempo: "8 min",
          contato: { nome: "João Doador", telefone: "(74) 99999-0000" },
        },
      },
    ]);

    expect(screen.getByText("Av. Central, 100")).toBeInTheDocument();
    expect(screen.getByText("Bela Vista")).toBeInTheDocument();
    expect(screen.getByText("2.1 km")).toBeInTheDocument();
    expect(screen.getByText("8 min")).toBeInTheDocument();
    expect(screen.getByText("João Doador")).toBeInTheDocument();
    expect(screen.getByText("(74) 99999-0000")).toBeInTheDocument();
  });

  it("abre Google Maps em nova aba ao clicar em Iniciar navegação", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    renderVisualizarRota();

    await user.click(screen.getByRole("button", { name: "Iniciar navegação" }));

    const enderecoCodificado = encodeURIComponent(
      "Rua do Comércio, 789, Centro, São Paulo"
    );
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(
      `https://www.google.com/maps/dir/?api=1&destination=${enderecoCodificado}`,
      "_blank",
      "noopener,noreferrer"
    );
  });

  it("navega para a tela anterior ao clicar em Voltar", async () => {
    const user = userEvent.setup();
    renderVisualizarRota(["/minhas-coletas", "/visualizar-rota"]);

    await user.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByText("Minhas coletas")).toBeInTheDocument();
  });

  it("aciona o botão Ligar para contato sem lançar exceções", async () => {
    const user = userEvent.setup();
    renderVisualizarRota();

    const ligarBtn = screen.getByRole("button", { name: "Ligar para contato" });
    expect(ligarBtn).toBeInTheDocument();

    await expect(user.click(ligarBtn)).resolves.not.toThrow();
  });

  it("não renderiza emojis no conteúdo textual da página (MEL-019)", () => {
    const { container } = renderVisualizarRota();
    const texto = container.textContent || "";

    expect(texto).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(texto).not.toMatch(/[🌿★📍📞]/u);
  });
});
