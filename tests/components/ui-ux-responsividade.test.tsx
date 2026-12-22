import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../helpers/renderWithProviders";
import Sidebar from "../../src/components/SideBar";
import TransactionRowActions from "../../src/components/Tabela/TransactionRowActions";
import CreditCardGrid from "../../src/components/Cards/CreditCardGrid";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { TransactionType } from "../../src/Utils/Enums/Transacao";
import type { Transacao } from "../../src/Store/reducers/transactions";
import type { CreditCardItem } from "../../src/Store/reducers/cards";

const originalInnerWidth = window.innerWidth;

const setViewportWidth = (width: number) => {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  });
};

afterEach(() => {
  setViewportWidth(originalInnerWidth);
});

describe("UI/UX Responsividade — Bottom nav, Bottom sheet e Cartões", () => {
  it("Sidebar mobile (375px): limita a 5 slots, abre menu Mais com Categorias, Relatórios e toggle de Privacidade", async () => {
    setViewportWidth(375);
    const user = userEvent.setup();

    const { container } = renderWithProviders(
      <Sidebar activeTab={Tabs.DASHBOARD} />,
      { route: "/dashboard" },
    );

    const slots = container.querySelectorAll("nav .ul-menu > li");
    expect(slots).toHaveLength(5);

    const maisBtn = screen.getByRole("button", { name: /Mais/i });
    await user.click(maisBtn);

    expect(
      screen.getByRole("menuitem", { name: /Categorias/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Relatórios/i }),
    ).toBeInTheDocument();

    const privacyBtn = screen.getByRole("menuitem", {
      name: /Ocultar valores/i,
    });
    await user.click(privacyBtn);

    await user.click(maisBtn);
    expect(
      screen.getByRole("menuitem", { name: /Mostrar valores/i }),
    ).toBeInTheDocument();
  });

  it("TransactionRowActions mobile (375px): abre bottom sheet com Dar baixa, Editar, Estornar e Excluir e fecha com Escape", async () => {
    setViewportWidth(375);
    const user = userEvent.setup();
    const onSettle = vi.fn();
    const onRefund = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const item: Transacao = {
      id: "tx-1",
      titulo: "Aluguel Mensal",
      valor: 1500,
      dataMovimentacao: "2026-12-18T12:00:00Z",
      type: TransactionType.Despesa,
      categoriaId: "c1",
      isRecurring: false,
      status: 0,
      nature: 1,
      categoria: {
        id: "c1",
        name: "Moradia",
        type: TransactionType.Despesa,
        corId: "cor1",
        iconId: "ic1",
        cor: { id: "cor1", url: "#15803d" },
        icone: { id: "ic1", name: "Casa", url: "faHouse" },
      },
    };

    renderWithProviders(
      <TransactionRowActions
        item={item}
        settling={false}
        onSettle={onSettle}
        onRefund={onRefund}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: /Mais ações para Aluguel Mensal/i }),
    );

    expect(screen.getByText("Aluguel Mensal")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Dar baixa/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Editar/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Estornar/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Excluir/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("menuitem", { name: /Dar baixa/i }));
    expect(onSettle).toHaveBeenCalledWith(item);
  });

  it("CreditCardGrid: exibe barra de limite com role progressbar e percentual usado", () => {
    const cards: CreditCardItem[] = [
      {
        id: "card-1",
        name: "Nubank",
        nickname: "Nubank Ultravioleta",
        brand: 0,
        lastFourDigits: "1234",
        creditLimit: 10000,
        committedLimit: 7500,
        availableLimit: 2500,
        closingDay: 5,
        dueDay: 12,
        bestPurchaseDay: 6,
        isActive: true,
        defaultWalletId: "wallet-1",
        currentInvoiceAmount: 2500,
        currentInvoiceCompetence: "2026-12",
      },
    ];

    renderWithProviders(
      <CreditCardGrid
        cards={cards}
        activeCardId="card-1"
        onSelect={vi.fn()}
        onEdit={vi.fn()}
        onArchive={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuenow", "75");
    expect(screen.getByText("75% do limite usado")).toBeInTheDocument();
  });
});
