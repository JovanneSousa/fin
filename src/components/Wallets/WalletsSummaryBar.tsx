import type { WalletItem } from "../../Store/reducers/wallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import * as W from "./styles";

interface WalletsSummaryBarProps {
  wallets: WalletItem[];
}

const WalletsSummaryBar = ({ wallets }: WalletsSummaryBarProps) => {
  const { formatMoney } = usePrivacy();

  const totalReal = wallets.reduce((acc, w) => acc + w.realBalance, 0);
  const totalReserved = wallets.reduce((acc, w) => acc + w.reservedBalance, 0);
  const totalAvailable = wallets.reduce((acc, w) => acc + w.availableBalance, 0);
  const totalProjected = wallets.reduce((acc, w) => acc + w.projectedBalance, 0);

  return (
    <W.SummaryGrid>
      <W.SummaryCard>
        <span className="label">Saldo real total</span>
        <span className="value">{formatMoney(totalReal)}</span>
      </W.SummaryCard>
      <W.SummaryCard>
        <span className="label">Saldo livre</span>
        <span className="value">{formatMoney(totalAvailable)}</span>
      </W.SummaryCard>
      <W.SummaryCard>
        <span className="label">Reservado em caixinhas</span>
        <span className="value">{formatMoney(totalReserved)}</span>
      </W.SummaryCard>
      <W.SummaryCard>
        <span className="label">Saldo previsto</span>
        <span className="value">{formatMoney(totalProjected)}</span>
      </W.SummaryCard>
    </W.SummaryGrid>
  );
};

export default WalletsSummaryBar;
