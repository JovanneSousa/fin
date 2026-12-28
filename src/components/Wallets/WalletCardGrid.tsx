import type { WalletItem } from "../../Store/reducers/wallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { WALLET_TYPE_LABELS } from "./constants";
import * as W from "./styles";

interface WalletCardGridProps {
  wallets: WalletItem[];
  selectedWalletId?: string;
  onSelect: (walletId: string) => void;
}

const WalletCardGrid = ({
  wallets,
  selectedWalletId,
  onSelect,
}: WalletCardGridProps) => {
  const { formatMoney } = usePrivacy();

  return (
    <W.WalletListPanel aria-label="Lista de carteiras">
      <div className="list-header">Carteiras ({wallets.length})</div>
      {wallets.map((wallet) => (
        <W.WalletListItem
          key={wallet.id}
          type="button"
          $selected={selectedWalletId === wallet.id}
          aria-pressed={selectedWalletId === wallet.id}
          onClick={() => onSelect(wallet.id)}
        >
          <div className="item-info">
            <strong>
              {wallet.nickname || wallet.name}
              {wallet.isDefault && <W.DefaultBadge>Padrão</W.DefaultBadge>}
            </strong>
            <span>{WALLET_TYPE_LABELS[wallet.type]}</span>
          </div>
          <div className="item-balance">
            <strong>{formatMoney(wallet.availableBalance)}</strong>
            <small>Livre</small>
          </div>
        </W.WalletListItem>
      ))}
    </W.WalletListPanel>
  );
};

export default WalletCardGrid;
