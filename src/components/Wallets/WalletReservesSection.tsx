import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPiggyBank,
  faPen,
  faPlus,
  faSpinner,
  faTrash,
  faArrowDown,
  faArrowUp,
} from "@fortawesome/free-solid-svg-icons";
import type {
  CreateWalletReservePayload,
  UpdateWalletReservePayload,
  WalletItem,
} from "../../Store/reducers/wallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import * as Shared from "../Transacoes/Phase0Styles";
import * as W from "./styles";

interface WalletReservesSectionProps {
  wallet: WalletItem;
  actionLoading: boolean;
  actionError: string | null;
  onCreateReserve: (payload: CreateWalletReservePayload) => Promise<boolean>;
  onUpdateReserve: (
    reserveId: string,
    payload: UpdateWalletReservePayload,
  ) => Promise<boolean>;
  onAllocate: (reserveId: string, amount: number) => Promise<boolean>;
  onRedeem: (reserveId: string, amount: number) => Promise<boolean>;
  onDeleteReserve: (reserveId: string) => Promise<boolean>;
}

const WalletReservesSection = ({
  wallet,
  actionLoading,
  actionError,
  onCreateReserve,
  onUpdateReserve,
  onAllocate,
  onRedeem,
  onDeleteReserve,
}: WalletReservesSectionProps) => {
  const { formatMoney } = usePrivacy();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [initialAmount, setInitialAmount] = useState("");
  const [editingReserveId, setEditingReserveId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [activeMovement, setActiveMovement] = useState<{
    reserveId: string;
    mode: "allocate" | "redeem";
  } | null>(null);
  const [movementAmount, setMovementAmount] = useState("");

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const target = targetAmount.trim()
      ? Number(targetAmount.replace(",", "."))
      : undefined;
    const initial = initialAmount.trim()
      ? Number(initialAmount.replace(",", "."))
      : 0;

    const ok = await onCreateReserve({
      name: name.trim(),
      targetAmount: target && target > 0 ? target : undefined,
      initialAmount: initial > 0 ? initial : 0,
    });
    if (ok) {
      setName("");
      setTargetAmount("");
      setInitialAmount("");
      setShowCreate(false);
    }
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingReserveId || !editName.trim()) return;
    const target = editTargetAmount.trim()
      ? Number(editTargetAmount.replace(",", "."))
      : null;

    const ok = await onUpdateReserve(editingReserveId, {
      name: editName.trim(),
      targetAmount: target && target > 0 ? target : null,
    });
    if (ok) {
      setEditingReserveId(null);
      setEditName("");
      setEditTargetAmount("");
    }
  };

  const handleMovementSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeMovement) return;
    const parsed = Number(movementAmount.replace(",", "."));
    if (!parsed || parsed <= 0) return;

    const ok =
      activeMovement.mode === "allocate"
        ? await onAllocate(activeMovement.reserveId, parsed)
        : await onRedeem(activeMovement.reserveId, parsed);
    if (ok) {
      setMovementAmount("");
      setActiveMovement(null);
    }
  };

  return (
    <Shared.PanelSurface>
      <Shared.PanelHeader>
        <Shared.PanelTitle>
          <FontAwesomeIcon icon={faPiggyBank} aria-hidden="true" /> Caixinhas de{" "}
          {wallet.nickname || wallet.name}
        </Shared.PanelTitle>
        <Shared.PrimaryActionButton
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          Nova caixinha
        </Shared.PrimaryActionButton>
      </Shared.PanelHeader>

      {showCreate && (
        <Shared.FormPanel onSubmit={handleCreate}>
          <Shared.FormFieldsGrid>
            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="reserve-name">
                Nome da caixinha
              </Shared.FieldLabel>
              <Shared.TextInput
                id="reserve-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Reserva de Emergência"
                required
              />
            </Shared.FieldGroup>

            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="reserve-target">
                Meta opcional (R$)
              </Shared.FieldLabel>
              <Shared.TextInput
                id="reserve-target"
                type="text"
                className="tabular-nums"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="Ex.: 10000,00"
              />
            </Shared.FieldGroup>

            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="reserve-initial">
                Aporte inicial (livre: {formatMoney(wallet.availableBalance)})
              </Shared.FieldLabel>
              <Shared.TextInput
                id="reserve-initial"
                type="text"
                className="tabular-nums"
                value={initialAmount}
                onChange={(e) => setInitialAmount(e.target.value)}
                placeholder="0,00"
              />
            </Shared.FieldGroup>
          </Shared.FormFieldsGrid>

          <Shared.FormFooter>
            <Shared.SecondaryActionButton
              type="button"
              onClick={() => setShowCreate(false)}
            >
              Cancelar
            </Shared.SecondaryActionButton>
            <Shared.PrimaryActionButton type="submit" disabled={actionLoading}>
              {actionLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
                  Criando...
                </>
              ) : (
                "Criar caixinha"
              )}
            </Shared.PrimaryActionButton>
          </Shared.FormFooter>
        </Shared.FormPanel>
      )}

      <W.ReservesBody>
        {actionError && (
          <Shared.FormErrorBanner role="alert">
            {actionError}
          </Shared.FormErrorBanner>
        )}

        {wallet.reserves.length === 0 ? (
          <Shared.StateBox>
            <FontAwesomeIcon icon={faPiggyBank} aria-hidden="true" />
            <span>
              Nenhuma caixinha criada nesta carteira. Separe parte do seu saldo
              livre para objetivos específicos.
            </span>
          </Shared.StateBox>
        ) : (
          <W.ReservesGrid>
            {wallet.reserves.map((reserve) => {
              const isMoving = activeMovement?.reserveId === reserve.id;
              const isEditing = editingReserveId === reserve.id;
              return (
                <W.ReserveCard key={reserve.id}>
                  <div className="reserve-head">
                    <h4>{reserve.name}</h4>
                    <strong>{formatMoney(reserve.currentAmount)}</strong>
                  </div>

                  {reserve.targetAmount && reserve.targetAmount > 0 && (
                    <>
                      <Shared.ProgressTrack>
                        <Shared.ProgressFill
                          $percent={reserve.progressPercentage ?? 0}
                        />
                      </Shared.ProgressTrack>
                      <div className="reserve-meta">
                        <span>Meta: {formatMoney(reserve.targetAmount)}</span>
                        <span>
                          {(reserve.progressPercentage ?? 0).toFixed(0)}%
                        </span>
                      </div>
                    </>
                  )}

                  <W.CardActionsRow>
                    <Shared.SecondaryActionButton
                      type="button"
                      onClick={() => {
                        setEditingReserveId(null);
                        setActiveMovement({
                          reserveId: reserve.id,
                          mode: "allocate",
                        });
                        setMovementAmount("");
                      }}
                    >
                      <FontAwesomeIcon icon={faArrowUp} aria-hidden="true" />
                      Guardar
                    </Shared.SecondaryActionButton>
                    <Shared.SecondaryActionButton
                      type="button"
                      disabled={reserve.currentAmount <= 0}
                      onClick={() => {
                        setEditingReserveId(null);
                        setActiveMovement({
                          reserveId: reserve.id,
                          mode: "redeem",
                        });
                        setMovementAmount("");
                      }}
                    >
                      <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" />
                      Resgatar
                    </Shared.SecondaryActionButton>
                    <Shared.GhostIconButton
                      type="button"
                      aria-label={`Editar caixinha ${reserve.name}`}
                      onClick={() => {
                        setActiveMovement(null);
                        if (isEditing) {
                          setEditingReserveId(null);
                        } else {
                          setEditingReserveId(reserve.id);
                          setEditName(reserve.name);
                          setEditTargetAmount(
                            reserve.targetAmount
                              ? String(reserve.targetAmount)
                              : "",
                          );
                        }
                      }}
                    >
                      <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                    </Shared.GhostIconButton>
                    {reserve.currentAmount === 0 && (
                      <Shared.GhostIconButton
                        type="button"
                        $danger
                        aria-label={`Excluir caixinha ${reserve.name}`}
                        onClick={() => void onDeleteReserve(reserve.id)}
                      >
                        <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                      </Shared.GhostIconButton>
                    )}
                  </W.CardActionsRow>

                  {isEditing && (
                    <Shared.FormPanel onSubmit={handleEditSubmit}>
                      <Shared.FormFieldsGrid>
                        <Shared.FieldGroup>
                          <Shared.FieldLabel htmlFor={`edit-reserve-name-${reserve.id}`}>
                            Nome da caixinha
                          </Shared.FieldLabel>
                          <Shared.TextInput
                            id={`edit-reserve-name-${reserve.id}`}
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            required
                          />
                        </Shared.FieldGroup>
                        <Shared.FieldGroup>
                          <Shared.FieldLabel htmlFor={`edit-reserve-target-${reserve.id}`}>
                            Meta opcional (R$)
                          </Shared.FieldLabel>
                          <Shared.TextInput
                            id={`edit-reserve-target-${reserve.id}`}
                            type="text"
                            className="tabular-nums"
                            value={editTargetAmount}
                            onChange={(e) =>
                              setEditTargetAmount(e.target.value)
                            }
                            placeholder="Sem meta"
                          />
                        </Shared.FieldGroup>
                      </Shared.FormFieldsGrid>
                      <Shared.FormFooter>
                        <Shared.SecondaryActionButton
                          type="button"
                          onClick={() => setEditingReserveId(null)}
                        >
                          Cancelar
                        </Shared.SecondaryActionButton>
                        <Shared.PrimaryActionButton
                          type="submit"
                          disabled={actionLoading}
                        >
                          {actionLoading ? (
                            <>
                              <FontAwesomeIcon
                                icon={faSpinner}
                                spin
                                aria-hidden="true"
                              />
                              Salvando...
                            </>
                          ) : (
                            "Salvar"
                          )}
                        </Shared.PrimaryActionButton>
                      </Shared.FormFooter>
                    </Shared.FormPanel>
                  )}

                  {isMoving && (
                    <W.InlineMovementForm onSubmit={handleMovementSubmit}>
                      <input
                        type="text"
                        aria-label={
                          activeMovement.mode === "allocate"
                            ? "Valor para guardar"
                            : "Valor para resgatar"
                        }
                        value={movementAmount}
                        onChange={(e) => setMovementAmount(e.target.value)}
                        placeholder="Valor (R$)"
                        required
                      />
                      <Shared.PrimaryActionButton
                        type="submit"
                        disabled={actionLoading}
                      >
                        {actionLoading && (
                          <FontAwesomeIcon
                            icon={faSpinner}
                            spin
                            aria-hidden="true"
                          />
                        )}
                        {activeMovement.mode === "allocate"
                          ? "Confirmar"
                          : "Resgatar"}
                      </Shared.PrimaryActionButton>
                    </W.InlineMovementForm>
                  )}
                </W.ReserveCard>
              );
            })}
          </W.ReservesGrid>
        )}
      </W.ReservesBody>
    </Shared.PanelSurface>
  );
};

export default WalletReservesSection;
