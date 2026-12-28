import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBoxArchive,
  faPen,
  faScaleBalanced,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import type { WalletItem } from "../../Store/reducers/wallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { WALLET_TYPE_LABELS } from "./constants";
import * as Shared from "../Transacoes/Phase0Styles";
import * as W from "./styles";

interface WalletCardGridProps {
  wallets: WalletItem[];
  selectedWalletId?: string;
  actionLoading: boolean;
  onSelect: (walletId: string) => void;
  onSetDefault: (walletId: string) => void;
  onAdjust: (wallet: WalletItem) => void;
  onEdit: (wallet: WalletItem) => void;
  onArchive: (walletId: string) => void;
}

const WalletCardGrid = ({
  wallets,
  selectedWalletId,
  actionLoading,
  onSelect,
  onSetDefault,
  onAdjust,
  onEdit,
  onArchive,
}: WalletCardGridProps) => {
  const { formatMoney } = usePrivacy();

  return (
    <W.WalletsGrid>
      {wallets.map((wallet) => (
        <W.WalletCard
          key={wallet.id}
          $selected={selectedWalletId === wallet.id}
          onClick={() => onSelect(wallet.id)}
        >
          <W.WalletCardHeader>
            <div className="title-block">
              <h3>
                {wallet.nickname || wallet.name}
                {wallet.isDefault && <W.DefaultBadge>Padrão</W.DefaultBadge>}
              </h3>
              <span>{WALLET_TYPE_LABELS[wallet.type]}</span>
            </div>
          </W.WalletCardHeader>

          <W.BalanceBreakdown>
            <div className="metric">
              <small>Saldo real</small>
              <strong>{formatMoney(wallet.realBalance)}</strong>
            </div>
            <div className="metric">
              <small>Livre</small>
              <strong>{formatMoney(wallet.availableBalance)}</strong>
            </div>
            <div className="metric">
              <small>Caixinhas</small>
              <strong>{formatMoney(wallet.reservedBalance)}</strong>
            </div>
            <div className="metric">
              <small>Previsto</small>
              <strong>{formatMoney(wallet.projectedBalance)}</strong>
            </div>
          </W.BalanceBreakdown>

          <W.CardActionsRow onClick={(e) => e.stopPropagation()}>
            {!wallet.isDefault && (
              <Shared.SecondaryActionButton
                type="button"
                disabled={actionLoading}
                onClick={() => onSetDefault(wallet.id)}
              >
                <FontAwesomeIcon icon={faStar} aria-hidden="true" />
                Padrão
              </Shared.SecondaryActionButton>
            )}
            <Shared.SecondaryActionButton
              type="button"
              onClick={() => onAdjust(wallet)}
            >
              <FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" />
              Conciliar
            </Shared.SecondaryActionButton>
            <Shared.SecondaryActionButton
              type="button"
              aria-label={`Editar carteira ${wallet.name}`}
              onClick={() => onEdit(wallet)}
            >
              <FontAwesomeIcon icon={faPen} aria-hidden="true" />
            </Shared.SecondaryActionButton>
            {!wallet.isDefault && (
              <Shared.SecondaryActionButton
                type="button"
                aria-label={`Arquivar carteira ${wallet.name}`}
                disabled={actionLoading}
                onClick={() => onArchive(wallet.id)}
              >
                <FontAwesomeIcon icon={faBoxArchive} aria-hidden="true" />
              </Shared.SecondaryActionButton>
            )}
          </W.CardActionsRow>
        </W.WalletCard>
      ))}
    </W.WalletsGrid>
  );
};

export default WalletCardGrid;
