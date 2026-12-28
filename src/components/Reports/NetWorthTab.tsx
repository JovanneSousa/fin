import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import useReports from "../../Hooks/useReports";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import SkeletonCustom from "../SkeletonCustom";
import * as Shared from "../Transacoes/Phase0Styles";
import * as R from "./styles";

const NetWorthTab = () => {
  const { formatMoney, hideValues } = usePrivacy();
  const {
    netWorth,
    netWorthStatus,
    netWorthError,
    recalculating,
    loadNetWorth,
    recalculateSnapshot,
  } = useReports();
  const [months, setMonths] = useState<number>(12);

  useEffect(() => {
    void loadNetWorth(months);
  }, [loadNetWorth, months]);

  if (netWorthStatus === "loading" && !netWorth) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox aria-busy="true">
          <SkeletonCustom altura="20px" largura="240px" borderRadius="6px" />
          <SkeletonCustom altura="20px" largura="320px" borderRadius="6px" />
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  if (netWorthStatus === "failed" && !netWorth) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{netWorthError ?? "Erro ao carregar patrimônio líquido."}</span>
          <Shared.SecondaryActionButton
            type="button"
            onClick={() => void loadNetWorth(months)}
          >
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </Shared.SecondaryActionButton>
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  if (!netWorth) return null;

  return (
    <>
      <R.KpiGrid>
        <R.KpiCard $tone={netWorth.netWorth >= 0 ? "income" : "expense"}>
          <span className="kpi-label">Patrimônio líquido</span>
          <span className="kpi-value">{formatMoney(netWorth.netWorth)}</span>
          <span className="kpi-sub">Caixa total menos passivos de cartão</span>
        </R.KpiCard>
        <R.KpiCard>
          <span className="kpi-label">Caixa livre</span>
          <span className="kpi-value">
            {formatMoney(netWorth.availableCash)}
          </span>
          <span className="kpi-sub">
            Total em carteiras: {formatMoney(netWorth.totalCash)}
          </span>
        </R.KpiCard>
        <R.KpiCard>
          <span className="kpi-label">Caixinhas (reservas)</span>
          <span className="kpi-value">
            {formatMoney(netWorth.reservedCash)}
          </span>
          <span className="kpi-sub">Reservas virtuais ativas</span>
        </R.KpiCard>
        <R.KpiCard $tone={netWorth.creditCardPassives > 0 ? "expense" : "neutral"}>
          <span className="kpi-label">Passivos de cartão</span>
          <span className="kpi-value">
            {formatMoney(netWorth.creditCardPassives)}
          </span>
          <span className="kpi-sub">Faturas em aberto e parcelas futuras</span>
        </R.KpiCard>
      </R.KpiGrid>

      <R.ChartCard>
        <R.ChartHeader>
          <h3>Evolução patrimonial (Snapshots mensais)</h3>
          <R.ControlsRow>
            <Shared.SelectInput
              aria-label="Janela de meses da evolução patrimonial"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              <option value={6}>Últimos 6 meses</option>
              <option value={12}>Últimos 12 meses</option>
            </Shared.SelectInput>
            <Shared.SecondaryActionButton
              type="button"
              disabled={recalculating}
              onClick={() => void recalculateSnapshot(months)}
            >
              <FontAwesomeIcon
                icon={faRotateRight}
                spin={recalculating}
                aria-hidden="true"
              />
              Atualizar snapshot
            </Shared.SecondaryActionButton>
          </R.ControlsRow>
        </R.ChartHeader>

        <R.ChartBox>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={netWorth.history}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="competence" stroke="var(--text-secondary)" />
              <YAxis
                stroke="var(--text-secondary)"
                tickFormatter={(v) => (hideValues ? "•••" : `R$ ${v}`)}
              />
              <Tooltip
                formatter={(value: unknown) =>
                  formatMoney(typeof value === "number" ? value : Number(value ?? 0))
                }
              />
              <Area
                type="monotone"
                dataKey="netWorth"
                name="Patrimônio líquido"
                stroke="var(--color-income)"
                fill="var(--brand-soft)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="totalCash"
                name="Caixa total"
                stroke="var(--brand-accent)"
                fill="transparent"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </R.ChartBox>
      </R.ChartCard>

      {netWorth.walletBreakdown.length > 0 && (
        <Shared.PanelSurface>
          <Shared.PanelHeader>
            <Shared.PanelTitle>Distribuição por carteira</Shared.PanelTitle>
          </Shared.PanelHeader>
          <Shared.DesktopTableWrapper>
            <Shared.DataTable>
              <thead>
                <tr>
                  <th>Carteira</th>
                  <th className="col-right">Saldo real</th>
                  <th className="col-right">Caixinhas</th>
                  <th className="col-right">Saldo livre</th>
                </tr>
              </thead>
              <tbody>
                {netWorth.walletBreakdown.map((w) => (
                  <tr key={w.walletId}>
                    <td>
                      <Shared.ItemTitle>{w.name}</Shared.ItemTitle>
                    </td>
                    <td className="col-right">
                      <Shared.MoneyValue>{formatMoney(w.realBalance)}</Shared.MoneyValue>
                    </td>
                    <td className="col-right">
                      <Shared.ItemSub>{formatMoney(w.reservedBalance)}</Shared.ItemSub>
                    </td>
                    <td className="col-right">
                      <Shared.MoneyValue $tone="income">
                        {formatMoney(w.availableBalance)}
                      </Shared.MoneyValue>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Shared.DataTable>
          </Shared.DesktopTableWrapper>
        </Shared.PanelSurface>
      )}
    </>
  );
};

export default NetWorthTab;
