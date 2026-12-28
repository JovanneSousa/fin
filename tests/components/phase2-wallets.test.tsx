import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WalletsPage from "../../src/pages/WalletsPage";
import Header from "../../src/components/Header";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 2A — Múltiplas Carteiras, Transferências, Conciliação e Caixinhas", () => {
  it("renderiza carteiras, resumo Livre vs Reservado e caixinhas da carteira selecionada", async () => {
    renderWithProviders(<WalletsPage />);

    expect(await screen.findByText("Principal")).toBeInTheDocument();
    expect(screen.getByText("Nubank")).toBeInTheDocument();
    expect(screen.getByText("Reserva de Emergência")).toBeInTheDocument();
    expect(screen.getByText("Saldo livre")).toBeInTheDocument();
    expect(screen.getByText("Reservado em caixinhas")).toBeInTheDocument();
  });

  it("permite criar uma nova carteira e atualizar a listagem", async () => {
    const user = userEvent.setup();
    renderWithProviders(<WalletsPage />);

    expect(await screen.findByText("Principal")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Nova carteira/i }));

    await user.type(screen.getByLabelText(/^Nome$/i), "Inter Invest");
    await user.type(screen.getByLabelText(/Apelido/i), "Inter");
    await user.clear(screen.getByLabelText(/Saldo inicial/i));
    await user.type(screen.getByLabelText(/Saldo inicial/i), "800");
    await user.click(screen.getByRole("button", { name: /Criar carteira/i }));

    await waitFor(() => {
      expect(screen.getByText("Inter")).toBeInTheDocument();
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

    expect(await screen.findByText("Principal")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Ocultar valores/i }));

    expect(screen.getAllByText("R$ •••••").length).toBeGreaterThan(0);
    localStorage.removeItem("fin_privacy_mode");
  });
});
