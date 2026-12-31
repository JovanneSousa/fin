import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Bar,
  BarChart,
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
import type { RootReducer } from "../../Store";
import type { AccountingRegime } from "../../Store/reducers/reports";
import useReports from "../../Hooks/useReports";
import useWallets from "../../Hooks/useWallets";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import { formatCompetenceShort } from "../../Utils/Datas";
import {
  CHART_TOOLTIP_CONTENT_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  formatCompactCurrencyAxis,
} from "../../Utils/chartFormatters";
import SkeletonCustom from "../SkeletonCustom";
import LoadingLocker from "../Planning/LoadingLocker";
import * as Plan from "../Planning/styles";
import * as Shared from "../Transacoes/Phase0Styles";
import * as R from "./styles";

const HealthComparativeTab = () => {
  const { formatMoney, hideValues } = usePrivacy();
  const { wallets } = useWallets();
  const cards = useSelector((state: RootReducer) => state.cards.items);
  const {
    health,
    healthStatus,
    comparative,
    comparativeStatus,
    comparativeError,
    loadHealth,
    loadComparative,
  } = useReports();

  const [regime, setRegime] = useState<AccountingRegime>(0);
  const [walletId, setWalletId] = useState<string>("");
  const [creditCardId, setCreditCardId] = useState<string>("");

  useEffect(() => {
    void loadHealth();
  }, [loadHealth]);

  useEffect(() => {
    void loadComparative({
      regime,
      walletId: walletId || undefined,
      creditCardId: creditCardId || undefined,
    });
  }, [loadComparative, regime, walletId, creditCardId]);

  const isLoading =
    (healthStatus === "loading" && !health) ||
    (comparativeStatus === "loading" && !comparative);

  if (isLoading) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox aria-busy="true">
          <SkeletonCustom altura="20px" largura="240px" borderRadius="6px" />
          <SkeletonCustom altura="20px" largura="320px" borderRadius="6px" />
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  if (comparativeStatus === "failed" && !comparative) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{comparativeError ?? "Erro ao carregar comparativos."}</span>
          <Shared.SecondaryActionButton
            type="button"
            onClick={() => void loadComparative({ regime })}
          >
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </Shared.SecondaryActionButton>
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  const isRefreshing =
    (healthStatus === "loading" && Boolean(health)) ||
    (comparativeStatus === "loading" && Boolean(comparative));

  return (
    <Plan.LockerRegion aria-busy={isRefreshing}>
      <LoadingLocker
        visible={isRefreshing}
        label="Atualizando comparativos..."
      />

      {comparativeStatus === "failed" && comparativeError && (
        <Shared.FormErrorBanner role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{comparativeError}</span>
        </Shared.FormErrorBanner>
      )}

      {health && (
        <R.KpiGrid>
          <R.KpiCard $tone={health.savingsRate >= 0 ? "income" : "expense"}>
            <span className="kpi-label">Taxa de poupança</span>
            <span className="kpi-value">
              {hideValues ? "••%" : `${health.savingsRate.toFixed(1)}%`}
            </span>
          </R.KpiCard>
          <R.KpiCard>
            <span className="kpi-label">Despesas fixas</span>
            <span className="kpi-value">
              {formatMoney(health.fixedExpenses)}
            </span>
          </R.KpiCard>
          <R.KpiCard>
            <span className="kpi-label">Despesas variáveis</span>
            <span className="kpi-value">
              {formatMoney(health.variableExpenses)}
            </span>
          </R.KpiCard>
          <R.KpiCard
            $tone={health.committedIncomeRatio > 60 ? "expense" : "neutral"}
          >
            <span className="kpi-label">Renda comprometida</span>
            <span className="kpi-value">
              {hideValues
                ? "••%"
                : `${health.committedIncomeRatio.toFixed(1)}%`}
            </span>
          </R.KpiCard>
        </R.KpiGrid>
      )}

      <R.ControlsRow>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="comp-regime">Regime</Shared.FieldLabel>
          <Shared.SelectInput
            id="comp-regime"
            value={regime}
            onChange={(e) => setRegime(Number(e.target.value) as AccountingRegime)}
          >
            <option value={0}>Competência</option>
            <option value={1}>Caixa</option>
          </Shared.SelectInput>
        </Shared.FieldGroup>

        {wallets.length > 0 && (
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="comp-wallet">Carteira</Shared.FieldLabel>
            <Shared.SelectInput
              id="comp-wallet"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
            >
              <option value="">Todas</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.nickname || w.name}
                </option>
              ))}
            </Shared.SelectInput>
          </Shared.FieldGroup>
        )}

        {cards.length > 0 && (
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="comp-card">Cartão</Shared.FieldLabel>
            <Shared.SelectInput
              id="comp-card"
              value={creditCardId}
              onChange={(e) => setCreditCardId(e.target.value)}
            >
              <option value="">Todos</option>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nickname || c.name}
                </option>
              ))}
            </Shared.SelectInput>
          </Shared.FieldGroup>
        )}
      </R.ControlsRow>

      {comparative && (
        <>
          <R.ChartCard>
            <R.ChartHeader>
              <h3>Comparativo mensal (Receitas × Despesas)</h3>
            </R.ChartHeader>
            <R.ChartBox>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparative.monthlySeries.map((pt) => ({
                    ...pt,
                    label: formatCompetenceShort(pt.competence),
                  }))}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-subtle)"
                  />
                  <XAxis dataKey="label" stroke="var(--text-secondary)" />
                  <YAxis
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    width={68}
                    tickFormatter={(v) =>
                      formatCompactCurrencyAxis(Number(v) || 0, hideValues)
                    }
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_CONTENT_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                    cursor={{ fill: "var(--bg-elevated)", opacity: 0.45 }}
                    formatter={(value: unknown) =>
                      formatMoney(
                        typeof value === "number" ? value : Number(value ?? 0),
                      )
                    }
                  />
                  <Bar
                    dataKey="income"
                    name="Receitas"
                    fill="var(--color-income)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Despesas"
                    fill="var(--color-expense)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </R.ChartBox>
          </R.ChartCard>

          <Shared.PanelSurface>
            <Shared.PanelHeader>
              <Shared.PanelTitle>DRE Pessoal por categoria</Shared.PanelTitle>
            </Shared.PanelHeader>
            {comparative.categoryDre.length === 0 ? (
              <Shared.StateBox>
                Nenhuma movimentação encontrada para os filtros selecionados.
              </Shared.StateBox>
            ) : (
              <>
              <R.ResponsiveTableWrapper>
                <Shared.DataTable>
                  <thead>
                    <tr>
                      <th>Categoria</th>
                      <th>Tipo</th>
                      <th className="col-right">Participação</th>
                      <th className="col-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparative.categoryDre.map((row) => (
                      <tr key={`${row.categoryId}-${row.type}`}>
                        <td>
                          <Shared.ItemTitle>{row.categoryName}</Shared.ItemTitle>
                        </td>
                        <td>
                          <Shared.StatusBadge
                            $variant={row.type === 0 ? "active" : "paused"}
                          >
                            {row.type === 0 ? "Receita" : "Despesa"}
                          </Shared.StatusBadge>
                        </td>
                        <td className="col-right">
                          <Shared.ItemSub>
                            {hideValues
                              ? "••%"
                              : `${row.sharePercent.toFixed(1)}%`}
                          </Shared.ItemSub>
                        </td>
                        <td className="col-right">
                          <Shared.MoneyValue
                            $tone={row.type === 0 ? "income" : "expense"}
                          >
                            {formatMoney(row.amount)}
                          </Shared.MoneyValue>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Shared.DataTable>
              </R.ResponsiveTableWrapper>

              <R.ReportMobileList aria-label="DRE Pessoal por categoria">
                {comparative.categoryDre.map((row) => (
                  <R.ReportMobileRow key={`${row.categoryId}-${row.type}`}>
                    <div className="row-main">
                      <div className="row-left">
                        <span className="row-title">{row.categoryName}</span>
                        <span className="row-sub">
                          {row.type === 0 ? "Receita" : "Despesa"} ·{" "}
                          {hideValues ? "••%" : `${row.sharePercent.toFixed(1)}%`}
                        </span>
                      </div>
                      <Shared.MoneyValue
                        $tone={row.type === 0 ? "income" : "expense"}
                      >
                        {formatMoney(row.amount)}
                      </Shared.MoneyValue>
                    </div>
                  </R.ReportMobileRow>
                ))}
              </R.ReportMobileList>
            </>
            )}
          </Shared.PanelSurface>
        </>
      )}
    </Plan.LockerRegion>
  );
};

export default HealthComparativeTab;
