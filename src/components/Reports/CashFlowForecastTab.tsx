import { useEffect, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleExclamation,
  faRotateRight,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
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

const CashFlowForecastTab = () => {
  const { formatMoney, hideValues } = usePrivacy();
  const { wallets } = useWallets();
  const { forecast, forecastStatus, forecastError, loadForecast } = useReports();
  const [months, setMonths] = useState<number>(6);
  const [walletId, setWalletId] = useState<string>("");

  useEffect(() => {
    void loadForecast(months, walletId || undefined);
  }, [loadForecast, months, walletId]);

  if (forecastStatus === "loading" && !forecast) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox aria-busy="true">
          <SkeletonCustom altura="20px" largura="240px" borderRadius="6px" />
          <SkeletonCustom altura="20px" largura="320px" borderRadius="6px" />
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  if (forecastStatus === "failed" && !forecast) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{forecastError ?? "Erro ao carregar fluxo projetado."}</span>
          <Shared.SecondaryActionButton
            type="button"
            onClick={() => void loadForecast(months, walletId || undefined)}
          >
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </Shared.SecondaryActionButton>
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  const isRefreshing = forecastStatus === "loading" && Boolean(forecast);

  return (
    <Plan.LockerRegion aria-busy={isRefreshing}>
      <LoadingLocker
        visible={isRefreshing}
        label="Atualizando fluxo projetado..."
      />

      {forecastStatus === "failed" && forecastError && (
        <Shared.FormErrorBanner role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{forecastError}</span>
        </Shared.FormErrorBanner>
      )}

      <R.ControlsRow>
        <Shared.FieldGroup>
          <Shared.FieldLabel htmlFor="forecast-horizon">
            Horizonte de projeção
          </Shared.FieldLabel>
          <Shared.SelectInput
            id="forecast-horizon"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
          >
            <option value={3}>3 meses</option>
            <option value={6}>6 meses</option>
            <option value={12}>12 meses</option>
          </Shared.SelectInput>
        </Shared.FieldGroup>

        {wallets.length > 0 && (
          <Shared.FieldGroup>
            <Shared.FieldLabel htmlFor="forecast-wallet">
              Carteira
            </Shared.FieldLabel>
            <Shared.SelectInput
              id="forecast-wallet"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
            >
              <option value="">Todas as carteiras</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.nickname || w.name}
                </option>
              ))}
            </Shared.SelectInput>
          </Shared.FieldGroup>
        )}
      </R.ControlsRow>

      {forecast && (
        <>
          <R.AlertBanner
            role={forecast.hasNegativeBalanceRisk ? "alert" : "status"}
            $variant={forecast.hasNegativeBalanceRisk ? "danger" : "ok"}
          >
            <FontAwesomeIcon
              icon={
                forecast.hasNegativeBalanceRisk
                  ? faTriangleExclamation
                  : faCircleCheck
              }
              aria-hidden="true"
            />
            {forecast.hasNegativeBalanceRisk ? (
              <span>
                Risco de saldo negativo projetado a partir de{" "}
                <strong>
                  {formatCompetenceShort(forecast.firstNegativeMonth)}
                </strong>{" "}
                (menor saldo:{" "}
                <strong>{formatMoney(forecast.lowestProjectedBalance)}</strong>).
              </span>
            ) : (
              <span>
                Fluxo saudável nos próximos {forecast.horizonMonths} meses
                (menor saldo:{" "}
                <strong>{formatMoney(forecast.lowestProjectedBalance)}</strong>).
              </span>
            )}
          </R.AlertBanner>

          <R.ChartCard>
            <R.ChartHeader>
              <h3>Fluxo acumulado projetado</h3>
            </R.ChartHeader>
            <R.ChartBox>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={forecast.months.map((m) => ({
                    ...m,
                    label: formatCompetenceShort(m.competence),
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
                    formatter={(value: unknown) =>
                      formatMoney(
                        typeof value === "number" ? value : Number(value ?? 0),
                      )
                    }
                  />
                  <Bar
                    dataKey="totalInflows"
                    name="Entradas previstas"
                    fill="var(--color-income)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="totalOutflows"
                    name="Saídas previstas"
                    fill="var(--color-expense)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="closingBalance"
                    name="Saldo projetado"
                    stroke="var(--brand-accent)"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </R.ChartBox>
          </R.ChartCard>

          <Shared.PanelSurface>
            <Shared.PanelHeader>
              <Shared.PanelTitle>Detalhamento mensal do fluxo</Shared.PanelTitle>
            </Shared.PanelHeader>
            <R.ResponsiveTableWrapper>
              <Shared.DataTable>
                <thead>
                  <tr>
                    <th>Competência</th>
                    <th className="col-right">Entradas</th>
                    <th className="col-right">Contas</th>
                    <th className="col-right">Faturas</th>
                    <th className="col-right">Recorrências</th>
                    <th className="col-right">Saldo final</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.months.map((m) => (
                    <tr key={m.competence}>
                      <td>
                        <Shared.ItemTitle>
                          {formatCompetenceShort(m.competence)}
                        </Shared.ItemTitle>
                      </td>
                      <td className="col-right">
                        <Shared.MoneyValue $tone="income">
                          {formatMoney(m.totalInflows)}
                        </Shared.MoneyValue>
                      </td>
                      <td className="col-right">
                        <Shared.ItemSub>
                          {formatMoney(m.scheduledExpense)}
                        </Shared.ItemSub>
                      </td>
                      <td className="col-right">
                        <Shared.ItemSub>
                          {formatMoney(m.invoicesDue)}
                        </Shared.ItemSub>
                      </td>
                      <td className="col-right">
                        <Shared.ItemSub>
                          {formatMoney(m.projectedRecurringExpense)}
                        </Shared.ItemSub>
                      </td>
                      <td className="col-right">
                        <Shared.MoneyValue
                          $tone={m.isNegativeRisk ? "expense" : "income"}
                        >
                          {formatMoney(m.closingBalance)}
                        </Shared.MoneyValue>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Shared.DataTable>
            </R.ResponsiveTableWrapper>

            <R.ReportMobileList aria-label="Detalhamento mensal do fluxo">
              {forecast.months.map((m) => (
                <R.ReportMobileRow key={m.competence}>
                  <div className="row-main">
                    <span className="row-title">
                      {formatCompetenceShort(m.competence)}
                    </span>
                    <Shared.MoneyValue
                      $tone={m.isNegativeRisk ? "expense" : "income"}
                    >
                      {formatMoney(m.closingBalance)}
                    </Shared.MoneyValue>
                  </div>
                  <R.ReportMobileMetaGrid>
                    <div className="meta-item">
                      <span>Entradas</span>
                      <strong>{formatMoney(m.totalInflows)}</strong>
                    </div>
                    <div className="meta-item">
                      <span>Contas</span>
                      <strong>{formatMoney(m.scheduledExpense)}</strong>
                    </div>
                    <div className="meta-item">
                      <span>Faturas</span>
                      <strong>{formatMoney(m.invoicesDue)}</strong>
                    </div>
                    <div className="meta-item">
                      <span>Recorrências</span>
                      <strong>
                        {formatMoney(m.projectedRecurringExpense)}
                      </strong>
                    </div>
                  </R.ReportMobileMetaGrid>
                </R.ReportMobileRow>
              ))}
            </R.ReportMobileList>
          </Shared.PanelSurface>
        </>
      )}
    </Plan.LockerRegion>
  );
};

export default CashFlowForecastTab;
