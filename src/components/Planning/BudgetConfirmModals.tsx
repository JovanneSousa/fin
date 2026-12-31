import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import Modal from "../ModalContainer";
import type { CategoryBudgetItem } from "../../Store/reducers/planning";
import * as S from "./styles";

interface CopyPreviousBudgetModalProps {
  isOpen: boolean;
  competence: string;
  overwrite: boolean;
  isBusy: boolean;
  error?: string | null;
  onChangeOverwrite: (checked: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const CopyPreviousBudgetModal = ({
  isOpen,
  competence,
  overwrite,
  isBusy,
  error,
  onChangeOverwrite,
  onClose,
  onConfirm,
}: CopyPreviousBudgetModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={() => {
      if (!isBusy) onClose();
    }}
    title="Copiar mês anterior"
    maxWidth="440px"
  >
    <S.ModalConfirmBody>
      <p>
        Copiar os orçamentos da competência anterior para{" "}
        <strong>{competence}</strong>?
      </p>
      <S.CheckboxLabel>
        <input
          type="checkbox"
          checked={overwrite}
          disabled={isBusy}
          onChange={(e) => onChangeOverwrite(e.target.checked)}
        />
        Sobrescrever orçamentos existentes
      </S.CheckboxLabel>
      {error && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {error}
          </span>
        </S.Banner>
      )}
      <S.ModalFooterActions>
        <S.SecondaryButton type="button" disabled={isBusy} onClick={onClose}>
          Cancelar
        </S.SecondaryButton>
        <S.PrimaryButton type="button" disabled={isBusy} onClick={onConfirm}>
          {isBusy && (
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
          )}
          Confirmar
        </S.PrimaryButton>
      </S.ModalFooterActions>
    </S.ModalConfirmBody>
  </Modal>
);

interface DeleteBudgetModalProps {
  budget: CategoryBudgetItem | null;
  isBusy: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteBudgetModal = ({
  budget,
  isBusy,
  error,
  onClose,
  onConfirm,
}: DeleteBudgetModalProps) => (
  <Modal
    isOpen={budget !== null}
    onClose={() => {
      if (!isBusy) onClose();
    }}
    title="Excluir orçamento"
    maxWidth="420px"
  >
    <S.ModalConfirmBody>
      <p>
        Excluir o orçamento de <strong>{budget?.categoryName}</strong>?
      </p>
      {error && (
        <S.Banner $tone="expense" role="alert">
          <span>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />{" "}
            {error}
          </span>
        </S.Banner>
      )}
      <S.ModalFooterActions>
        <S.SecondaryButton type="button" disabled={isBusy} onClick={onClose}>
          Cancelar
        </S.SecondaryButton>
        <S.DangerButton type="button" disabled={isBusy} onClick={onConfirm}>
          {isBusy && (
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
          )}
          Excluir
        </S.DangerButton>
      </S.ModalFooterActions>
    </S.ModalConfirmBody>
  </Modal>
);
