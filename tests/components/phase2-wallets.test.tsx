import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import WalletsPage from "../../src/pages/WalletsPage";
import Header from "../../src/components/Header";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";
import { server } from "../mocks/server";
import { API_URL } from "../mocks/fixtures";

describe("Fase 2A — Múltiplas Carteiras, Transferências, Conciliação e Caixinhas", () => {
  it("renderiza carteiras, resumo Livre vs Reservado e caixinhas da carteira selecionada", async () => {
    renderWithProviders(<WalletsPage />);

    expect(
      await screen.findByRole("heading", { name: /^Principal/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Nubank")).toBeInTheDocument();
    expect(screen.getByText("Reserva de Emergência")).toBeInTheDocument();
    expect(screen.getByText("Saldo livre")).toBeInTheDocument();
    expect(screen.getByText("Reservado em caixinhas")).toBeInTheDocument();
  });

  it("permite criar uma nova carteira e atualizar a listagem", async () => {
    const user = userEvent.setup();
    renderWithProviders(<WalletsPage />);

    expect(
      await screen.findByRole("heading", { name: /^Principal/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Nova carteira/i }));

    await user.type(screen.getByLabelText(/^Nome$/i), "Inter Invest");
    await user.type(screen.getByLabelText(/Apelido/i), "Inter");
    await user.clear(screen.getByLabelText(/Saldo inicial/i));
    await user.type(screen.getByLabelText(/Saldo inicial/i), "800");
    await user.click(screen.getByRole("button", { name: /Criar carteira/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /^Inter/i }),
      ).toBeInTheDocument();
    });
  });

  it("mascara saldos de carteiras e caixinhas no Modo Privacidade", async () => {
    localStorage.removeItem("fin_privacy_mode");
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Header activeTabs={Tabs.CARTEIRAS} />
        <WalletsPage />
      </>,
    );

    expect(
      await screen.findByRole("heading", { name: /^Principal/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Ocultar valores/i }));

    expect(screen.getAllByText("R$ •••••").length).toBeGreaterThan(0);
    localStorage.removeItem("fin_privacy_mode");
  });

  it("preserva formulário de caixinha aberto e preenchido quando a API retorna erro", async () => {
    server.use(
      http.post(`${API_URL}/api/wallets/:id/reserves`, () =>
        HttpResponse.json(
          { success: false, errors: ["Saldo livre insuficiente na carteira"] },
          { status: 400 },
        ),
      ),
    );

    const user = userEvent.setup();
    renderWithProviders(<WalletsPage />);

    expect(
      await screen.findByRole("heading", { name: /^Principal/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Nova caixinha/i }));

    const nameInput = screen.getByLabelText(/Nome da caixinha/i);
    const initialInput = screen.getByLabelText(/Aporte inicial/i);
    await user.type(nameInput, "Viagem 2027");
    await user.type(initialInput, "9999");
    await user.click(screen.getByRole("button", { name: /Criar caixinha/i }));

    expect(
      (await screen.findAllByText(/Saldo livre insuficiente na carteira/i)).length,
    ).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Nome da caixinha/i)).toHaveValue(
      "Viagem 2027",
    );
    expect(screen.getByLabelText(/Aporte inicial/i)).toHaveValue("9999");
  });

  it("permite abrir edição de caixinha existente e salvar alterações", async () => {
    const user = userEvent.setup();
    renderWithProviders(<WalletsPage />);

    expect(await screen.findByText("Reserva de Emergência")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Editar caixinha Reserva de Emergência/i }),
    );

    const editNameInput = screen.getByDisplayValue("Reserva de Emergência");
    await user.clear(editNameInput);
    await user.type(editNameInput, "Reserva Atualizada");
    await user.click(screen.getByRole("button", { name: /^Salvar$/i }));

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /^Salvar$/i }),
      ).not.toBeInTheDocument();
    });
  });
});
