import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import TransacaoPage from "../../src/pages/TransacaoPage";
import { renderWithProviders } from "../helpers/renderWithProviders";
import { server } from "../mocks/server";
import { API_URL } from "../mocks/fixtures";
import {
  createRefund,
  fetchBalanceSummary,
  settleTransaction,
} from "../../src/Store/reducers/transactions";
import { createTag, fetchTags } from "../../src/Store/reducers/tags";

describe("Fase 0 — TransacaoPage (Abas Lançamentos, Recorrências e Parcelamentos)", () => {
  it("alterna entre abas e permite gerenciar recorrências e parcelamentos", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TransacaoPage />);

    expect(screen.getByRole("tab", { name: /Lançamentos/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.click(screen.getByRole("tab", { name: /Recorrências/i }));
    const netflixItems = await screen.findAllByText("Netflix");
    expect(netflixItems.length).toBeGreaterThan(0);

    // Botão Nova recorrência some ao abrir formulário e reaparece ao cancelar
    await user.click(screen.getByRole("button", { name: /Nova recorrência/i }));
    expect(screen.queryByRole("button", { name: /Nova recorrência/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Cancelar$/i }));
    expect(screen.getByRole("button", { name: /Nova recorrência/i })).toBeInTheDocument();

    const pauseButtons = screen.getAllByRole("button", { name: /Pausar Netflix/i });
    await user.click(pauseButtons[0]);
    await waitFor(() => {
      expect(screen.getAllByText("Pausada").length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole("tab", { name: /Parcelamentos/i }));
    const notebookItems = await screen.findAllByText("Notebook");
    expect(notebookItems.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/2\/10 pagas/i).length).toBeGreaterThan(0);
  });

  it("em erro 403 de permissão exibe apenas o estado de erro sem empty state nem botão de criação", async () => {
    server.use(
      http.get(`${API_URL}/api/recurrences`, () =>
        HttpResponse.json(
          {
            success: false,
            errors: ["Usuário autenticado não possui permissão para acessar este recurso."],
          },
          { status: 403 },
        ),
      ),
    );

    const user = userEvent.setup();
    renderWithProviders(<TransacaoPage />);
    await user.click(screen.getByRole("tab", { name: /Recorrências/i }));

    expect(
      await screen.findByText(/Usuário autenticado não possui permissão/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Nenhuma recorrência cadastrada/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Nova recorrência/i })).not.toBeInTheDocument();
  });

  it("executa thunks da Fase 0 (balanceSummary, settle, refund e tags)", async () => {
    const { store } = renderWithProviders(<TransacaoPage />);

    const summary = await store.dispatch(fetchBalanceSummary()).unwrap();
    expect(summary.realBalance).toBe(3950);
    expect(summary.projectedBalance).toBe(3650);

    const settled = await store.dispatch(settleTransaction("tx-1")).unwrap();
    expect(settled.status).toBe(1);

    const refund = await store
      .dispatch(
        createRefund({
          relatedTransactionId: "tx-1",
          amount: 50,
          refundDate: "2026-12-21",
          description: "Estorno parcial",
        }),
      )
      .unwrap();
    expect(refund.nature).toBe(5);
    expect(refund.relatedTransactionId).toBe("tx-1");

    const tags = await store.dispatch(fetchTags()).unwrap();
    expect(tags.length).toBeGreaterThanOrEqual(2);

    const createdTag = await store.dispatch(createTag({ name: "Projeto X" })).unwrap();
    expect(createdTag.name).toBe("Projeto X");
  });
});
