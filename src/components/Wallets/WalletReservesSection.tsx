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
  faCircleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type {
  CreateWalletReservePayload,
  UpdateWalletReservePayload,
  WalletItem,
  WalletReserveItem,
} from "../../Store/reducers/wallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import Modal from "../ModalContainer";
import Button from "../Button";
import { DeleteSection } from "../Delete/styles";
import * as Shared from "../Transacoes/Phase0Styles";
import * as W from "./styles";

interface WalletReservesSectionProps {
  wallet: WalletItem;
  actionLoading: boolean;
  actionError: string | null;
  onDismissError?: () => void;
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
  onDismissError,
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
  const [createLocalError, setCreateLocalError] = useState<string | null>(null);
  const [createNameInvalid, setCreateNameInvalid] = useState(false);

  const [editingReserveId, setEditingReserveId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editLocalError, setEditLocalError] = useState<string | null>(null);

  const [activeMovement, setActiveMovement] = useState<{
    reserveId: string;
    mode: "allocate" | "redeem";
  } | null>(null);
  const [movementAmount, setMovementAmount] = useState("");
  const [movementLocalError, setMovementLocalError] = useState<string | null>(
    null,
  );
  const [reserveToDelete, setReserveToDelete] =
    useState<WalletReserveItem | null>(null);

  const resetCreateForm = () => {
    setName("");
    setTargetAmount("");
    setInitialAmount("");
    setCreateLocalError(null);
    setCreateNameInvalid(false);
  };

  const handleCloseCreate = () => {
    if (actionLoading) return;
    resetCreateForm();
    setShowCreate(false);
    onDismissError?.();
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreateLocalError(null);
    setCreateNameInvalid(false);

    if (name.trim().length < 2) {
      setCreateNameInvalid(true);
      setCreateLocalError("Informe o nome da caixinha (mínimo 2 caracteres).");
      return;
    }

    const target = targetAmount.trim()
      ? Number(targetAmount.replace(",", "."))
      : undefined;
    if (target !== undefined && (!Number.isFinite(target) || target <= 0)) {
      setCreateLocalError("A meta deve ser um valor numérico maior que zero.");
      return;
    }

    const initial = initialAmount.trim()
      ? Number(initialAmount.replace(",", "."))
      : 0;
    if (!Number.isFinite(initial) || initial < 0) {
      setCreateLocalError("O aporte inicial deve ser maior ou igual a zero.");
      return;
    }

    const ok = await onCreateReserve({
      name: name.trim(),
      targetAmount: target,
      initialAmount: initial,
    });
    if (ok) {
      resetCreateForm();
      setShowCreate(false);
    }
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEditLocalError(null);
    if (!editingReserveId) return;

    if (editName.trim().length < 2) {
      setEditLocalError("Informe o nome da caixinha (mínimo 2 caracteres).");
      return;
    }

    const target = editTargetAmount.trim()
      ? Number(editTargetAmount.replace(",", "."))
      : null;
    if (target !== null && (!Number.isFinite(target) || target <= 0)) {
      setEditLocalError("A meta deve ser um valor numérico maior que zero.");
      return;
    }

    const ok = await onUpdateReserve(editingReserveId, {
      name: editName.trim(),
      targetAmount: target,
    });
    if (ok) {
      setEditingReserveId(null);
      setEditName("");
      setEditTargetAmount("");
      setEditLocalError(null);
    }
  };

  const handleMovementSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMovementLocalError(null);
    if (!activeMovement) return;

    const parsed = Number(movementAmount.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setMovementLocalError("Informe um valor maior que zero.");
      return;
    }

    const ok =
      activeMovement.mode === "allocate"
        ? await onAllocate(activeMovement.reserveId, parsed)
        : await onRedeem(activeMovement.reserveId, parsed);
    if (ok) {
      setMovementAmount("");
      setMovementLocalError(null);
      setActiveMovement(null);
    }
  };

  const handleConfirmDeleteReserve = async () => {
    if (!reserveToDelete) return;
    const ok = await onDeleteReserve(reserveToDelete.id);
    if (ok) {
      setReserveToDelete(null);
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
          disabled={actionLoading}
          onClick={() => {
            if (showCreate) {
              handleCloseCreate();
            } else {
              onDismissError?.();
              resetCreateForm();
              setShowCreate(true);
            }
          }}
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          Nova caixinha
        </Shared.PrimaryActionButton>
      </Shared.PanelHeader>

      {showCreate && (
        <Shared.FormPanel onSubmit={handleCreate} noValidate>
          <Shared.FormFieldsGrid>
            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="reserve-name">
                Nome da caixinha
              </Shared.FieldLabel>
              <Shared.TextInput
                id="reserve-name"
                type="text"
                aria-invalid={createNameInvalid}
                disabled={actionLoading}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (createNameInvalid) setCreateNameInvalid(false);
                }}
                placeholder="Ex.: Reserva de Emergência"
              />
            </Shared.FieldGroup>

            <Shared.FieldGroup>
              <Shared.FieldLabel htmlFor="reserve-target">
                Meta opcional (R$)
              </Shared.FieldLabel>
              <Shared.TextInput
                id="reserve-target"
                type="text"
                inputMode="decimal"
                className="tabular-nums"
                disabled={actionLoading}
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
                inputMode="decimal"
                className="tabular-nums"
                disabled={actionLoading}
                value={initialAmount}
                onChange={(e) => setInitialAmount(e.target.value)}
                placeholder="0,00"
              />
            </Shared.FieldGroup>
          </Shared.FormFieldsGrid>

          {createLocalError && (
            <Shared.FormErrorBanner role="alert">
              <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
              <span>{createLocalError}</span>
            </Shared.FormErrorBanner>
          )}

          <Shared.FormFooter>
            <Shared.SecondaryActionButton
              type="button"
              disabled={actionLoading}
              onClick={handleCloseCreate}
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
          <Shared.FormErrorBanner
            role="alert"
            style={{ justifyContent: "space-between" }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
              {actionError}
            </span>
            {onDismissError && (
              <Shared.GhostIconButton
                type="button"
                aria-label="Fechar aviso de erro"
                title="Fechar"
                onClick={onDismissError}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </Shared.GhostIconButton>
            )}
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
                      disabled={actionLoading}
                      onClick={() => {
                        onDismissError?.();
                        setEditingReserveId(null);
                        setMovementLocalError(null);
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
                      disabled={actionLoading || reserve.currentAmount <= 0}
                      onClick={() => {
                        onDismissError?.();
                        setEditingReserveId(null);
                        setMovementLocalError(null);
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
                      disabled={actionLoading}
                      aria-label={`Editar caixinha ${reserve.name}`}
                      onClick={() => {
                        onDismissError?.();
                        setActiveMovement(null);
                        setEditLocalError(null);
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
                        disabled={actionLoading}
                        aria-label={`Excluir caixinha ${reserve.name}`}
                        onClick={() => setReserveToDelete(reserve)}
                      >
                        <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                      </Shared.GhostIconButton>
                    )}
                  </W.CardActionsRow>

                  {isEditing && (
                    <Shared.FormPanel onSubmit={handleEditSubmit} noValidate>
                      <Shared.FormFieldsGrid>
                        <Shared.FieldGroup>
                          <Shared.FieldLabel
                            htmlFor={`edit-reserve-name-${reserve.id}`}
                          >
                            Nome da caixinha
                          </Shared.FieldLabel>
                          <Shared.TextInput
                            id={`edit-reserve-name-${reserve.id}`}
                            type="text"
                            disabled={actionLoading}
                            aria-invalid={Boolean(editLocalError) && editName.trim().length < 2}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                          />
                        </Shared.FieldGroup>
                        <Shared.FieldGroup>
                          <Shared.FieldLabel
                            htmlFor={`edit-reserve-target-${reserve.id}`}
                          >
                            Meta opcional (R$)
                          </Shared.FieldLabel>
                          <Shared.TextInput
                            id={`edit-reserve-target-${reserve.id}`}
                            type="text"
                            inputMode="decimal"
                            className="tabular-nums"
                            disabled={actionLoading}
                            value={editTargetAmount}
                            onChange={(e) =>
                              setEditTargetAmount(e.target.value)
                            }
                            placeholder="Sem meta"
                          />
                        </Shared.FieldGroup>
                      </Shared.FormFieldsGrid>
                      {editLocalError && (
                        <Shared.FormErrorBanner role="alert">
                          <FontAwesomeIcon
                            icon={faCircleExclamation}
                            aria-hidden="true"
                          />
                          <span>{editLocalError}</span>
                        </Shared.FormErrorBanner>
                      )}
                      <Shared.FormFooter>
                        <Shared.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setEditingReserveId(null);
                            setEditLocalError(null);
                          }}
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
                    <>
                      <W.InlineMovementForm
                        onSubmit={handleMovementSubmit}
                        noValidate
                      >
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={
                            activeMovement.mode === "allocate"
                              ? "Valor para guardar"
                              : "Valor para resgatar"
                          }
                          aria-invalid={Boolean(movementLocalError)}
                          disabled={actionLoading}
                          value={movementAmount}
                          onChange={(e) => {
                            setMovementAmount(e.target.value);
                            if (movementLocalError) setMovementLocalError(null);
                          }}
                          placeholder="Valor (R$)"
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
                        <Shared.SecondaryActionButton
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setActiveMovement(null);
                            setMovementAmount("");
                            setMovementLocalError(null);
                          }}
                        >
                          Cancelar
                        </Shared.SecondaryActionButton>
                      </W.InlineMovementForm>
                      {movementLocalError && (
                        <Shared.FormErrorBanner role="alert">
                          <FontAwesomeIcon
                            icon={faCircleExclamation}
                            aria-hidden="true"
                          />
                          <span>{movementLocalError}</span>
                        </Shared.FormErrorBanner>
                      )}
                    </>
                  )}
                </W.ReserveCard>
              );
            })}
          </W.ReservesGrid>
        )}
      </W.ReservesBody>

      <Modal
        isOpen={reserveToDelete !== null}
        onClose={() => {
          if (!actionLoading) setReserveToDelete(null);
        }}
        title="Excluir caixinha"
        maxWidth="420px"
      >
        <DeleteSection>
          {reserveToDelete && (
            <>
              <p className="title-delete">Deseja excluir a caixinha:</p>
              <p className="desp-name">{reserveToDelete.name}?</p>
              <div className="button-container">
                <Button
                  type="button"
                  variant="secondary"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => setReserveToDelete(null)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  padding="small"
                  disabled={actionLoading}
                  onClick={() => void handleConfirmDeleteReserve()}
                >
                  {actionLoading ? "Excluindo..." : "Excluir"}
                </Button>
              </div>
            </>
          )}
        </DeleteSection>
      </Modal>
    </Shared.PanelSurface>
  );
};

export default WalletReservesSection;
