import { useState } from "react";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../helpers/renderWithProviders";
import Modal from "../../src/components/ModalContainer";
import Feedback from "../../src/components/Feedback";
import FormDespesa from "../../src/components/FormNew/FormDespesa";
import FormCategoria from "../../src/components/FormNew/FormCategoria";
import InputToggle from "../../src/components/InputToggle";
import { mockCategorias, mockCores, mockIcones } from "../mocks/fixtures";
import { initialState as catInitialState } from "../../src/Store/reducers/categories";
import { TransactionType } from "../../src/Utils/Enums/Transacao";

const ModalHarness = () => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir Modal
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Nova Despesa">
        <p>Conteúdo do modal</p>
        <button type="button">Ação Interna</button>
      </Modal>
    </div>
  );
};

describe("Onda 1 — Acessibilidade de Modais, Feedback, Formulários e InputToggle", () => {
  it("ModalContainer: aplica role=dialog, aria-modal, aria-labelledby, fecha com Escape e restaura foco", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ModalHarness />);

    const trigger = screen.getByRole("button", { name: "Abrir Modal" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Nova Despesa" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      screen.getByRole("button", { name: "Fechar modal" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("Feedback (type=form): renderiza banner com role=alert e botão fechar acessível", async () => {
    renderWithProviders(
      <Feedback
        type="form"
        error="Erro ao salvar transação"
        typeMessage={{ transactions: "create" }}
      />,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Erro ao salvar transação");
    expect(
      screen.getByRole("button", { name: "Fechar aviso" }),
    ).toBeInTheDocument();
  });

  it("FormDespesa: todos os campos possuem associação label/id acessível", () => {
    renderWithProviders(<FormDespesa size="small" />, {
      preloadedState: {
        categories: {
          ...catInitialState,
          items: {
            despesa: mockCategorias.filter(
              (c) => c.type === TransactionType.Despesa,
            ),
            receita: [],
            status: "succeeded",
            error: null,
          },
        },
      },
    });

    expect(screen.getByLabelText("Descrição")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor")).toHaveClass("tabular-nums");
    expect(screen.getByLabelText("Categoria")).toBeInTheDocument();
    expect(screen.getByLabelText("Data")).toBeInTheDocument();
  });

  it("FormCategoria: seletores de cor/ícone e botões '+' são acessíveis por teclado", async () => {
    const user = userEvent.setup();
    renderWithProviders(<FormCategoria />, {
      preloadedState: {
        categories: {
          ...catInitialState,
          cores: { item: mockCores, status: "succeeded", error: null },
          icone: { item: mockIcones, status: "succeeded", error: null },
        },
      },
    });

    const corBtn = screen.getAllByRole("button", {
      name: `Selecionar cor ${mockCores[0].url}`,
    })[0];
    expect(corBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(corBtn);
    expect(corBtn).toHaveAttribute("aria-pressed", "true");

    expect(
      screen.getByRole("button", { name: "Mais opções de cor" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mais opções de ícone" }),
    ).toBeInTheDocument();
  });

  it("InputToggle: expõe checkbox com aria-label acessível e alterna o tema na store", async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(
      <InputToggle label="" background="transparent" />,
    );

    const toggle = screen.getByRole("checkbox", {
      name: /alternar modo escuro/i,
    });
    expect(store.getState().theme.dark).toBe(false);

    await user.click(toggle);
    expect(store.getState().theme.dark).toBe(true);
  });
});
