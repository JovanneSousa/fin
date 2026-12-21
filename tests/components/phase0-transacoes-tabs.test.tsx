import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransacaoPage from "../../src/pages/TransacaoPage";
import { renderWithProviders } from "../helpers/renderWithProviders";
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
    expect(await screen.findByText("Netflix")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Pausar Netflix/i }));
    await waitFor(() => {
      expect(screen.getByText("Pausada")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("tab", { name: /Parcelamentos/i }));
    expect(await screen.findByText("Notebook")).toBeInTheDocument();
    expect(screen.getByText(/2\/10 pagas/i)).toBeInTheDocument();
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
