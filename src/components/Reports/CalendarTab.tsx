import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faChevronLeft,
  faChevronRight,
  faCircleExclamation,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import useReports from "../../Hooks/useReports";
import { usePrivacy } from "../../contexts/Privacy/usePrivacy";
import SkeletonCustom from "../SkeletonCustom";
import LoadingLocker from "../Planning/LoadingLocker";
import * as Plan from "../Planning/styles";
import * as Shared from "../Transacoes/Phase0Styles";
import * as R from "./styles";

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const eventTypeLabel = (type: string) => {
  if (type === "InvoiceDue") return "Vencimento de fatura";
  if (type === "ProjectedRecurrence") return "Recorrência prevista";
  return "Conta pendente";
};

const CalendarTab = () => {
  const { formatMoney } = usePrivacy();
  const { calendar, calendarStatus, calendarError, loadCalendar } = useReports();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    void loadCalendar(year, month);
  }, [loadCalendar, year, month]);

  const navigateMonth = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
    setSelectedDay(null);
  };

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const dayMap = new Map(calendar?.days.map((d) => [d.day, d]) ?? []);
  const activeDayNumber =
    selectedDay ?? calendar?.days[0]?.day ?? null;
  const activeDayData = activeDayNumber ? dayMap.get(activeDayNumber) : undefined;

  if (calendarStatus === "loading" && !calendar) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox aria-busy="true">
          <SkeletonCustom altura="20px" largura="240px" borderRadius="6px" />
          <SkeletonCustom altura="20px" largura="320px" borderRadius="6px" />
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  if (calendarStatus === "failed" && !calendar) {
    return (
      <Shared.PanelSurface>
        <Shared.StateBox role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{calendarError ?? "Erro ao carregar calendário financeiro."}</span>
          <Shared.SecondaryActionButton
            type="button"
            onClick={() => void loadCalendar(year, month)}
          >
            <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
            Tentar novamente
          </Shared.SecondaryActionButton>
        </Shared.StateBox>
      </Shared.PanelSurface>
    );
  }

  const isRefreshing = calendarStatus === "loading" && Boolean(calendar);

  return (
    <Plan.LockerRegion aria-busy={isRefreshing}>
      <LoadingLocker
        visible={isRefreshing}
        label="Atualizando calendário..."
      />

      {calendarStatus === "failed" && calendarError && (
        <Shared.FormErrorBanner role="alert">
          <FontAwesomeIcon icon={faCircleExclamation} aria-hidden="true" />
          <span>{calendarError}</span>
        </Shared.FormErrorBanner>
      )}

      <R.TopBar>
        <R.CalendarNavRow>
          <Shared.SecondaryActionButton
            type="button"
            aria-label="Mês anterior"
            onClick={() => navigateMonth(-1)}
          >
            <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
          </Shared.SecondaryActionButton>
          <strong>
            {MONTH_NAMES[month - 1]} de {year}
          </strong>
          <Shared.SecondaryActionButton
            type="button"
            aria-label="Próximo mês"
            onClick={() => navigateMonth(1)}
          >
            <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
          </Shared.SecondaryActionButton>
        </R.CalendarNavRow>

        {calendar && (
          <R.CalendarBadgesRow>
            <Shared.StatusBadge $variant="active">
              Entradas: {formatMoney(calendar.totalInflows)}
            </Shared.StatusBadge>
            <Shared.StatusBadge $variant="cancelled">
              Saídas: {formatMoney(calendar.totalOutflows)}
            </Shared.StatusBadge>
          </R.CalendarBadgesRow>
        )}
      </R.TopBar>

      <R.CalendarWeekHeader aria-hidden="true">
        {WEEKDAYS.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </R.CalendarWeekHeader>

      <R.CalendarGrid aria-label="Grade mensal de vencimentos">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <R.CalendarEmptySlot key={`empty-${i}`} aria-hidden="true" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
          const info = dayMap.get(dayNum);
          return (
            <R.CalendarCell
              key={dayNum}
              type="button"
              $selected={activeDayNumber === dayNum}
              $hasEvents={Boolean(info && info.events.length > 0)}
              aria-label={`Dia ${dayNum}`}
              onClick={() => setSelectedDay(dayNum)}
            >
              <span className="day-num">{dayNum}</span>
              {info && (
                <>
                  <div className="day-totals">
                    {info.totalInflows > 0 && (
                      <span className="inflow">
                        +{formatMoney(info.totalInflows)}
                      </span>
                    )}
                    {info.totalOutflows > 0 && (
                      <span className="outflow">
                        -{formatMoney(info.totalOutflows)}
                      </span>
                    )}
                  </div>
                  <div className="day-dots" aria-hidden="true">
                    {info.totalInflows > 0 && <span className="dot inflow" />}
                    {info.totalOutflows > 0 && <span className="dot outflow" />}
                  </div>
                </>
              )}
            </R.CalendarCell>
          );
        })}
      </R.CalendarGrid>

      <Shared.PanelSurface>
        <Shared.PanelHeader>
          <Shared.PanelTitle>
            <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />{" "}
            {activeDayNumber
              ? `Compromissos do dia ${String(activeDayNumber).padStart(2, "0")}/${String(month).padStart(2, "0")}`
              : "Compromissos do mês"}
          </Shared.PanelTitle>
        </Shared.PanelHeader>

        {!activeDayData || activeDayData.events.length === 0 ? (
          <Shared.StateBox>
            Nenhum vencimento ou lançamento previsto para esta data.
          </Shared.StateBox>
        ) : (
          <>
          <R.ResponsiveTableWrapper>
            <Shared.DataTable>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Origem</th>
                  <th>Carteira / Cartão</th>
                  <th className="col-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {activeDayData.events.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <Shared.ItemTitle>{ev.title}</Shared.ItemTitle>
                    </td>
                    <td>
                      <Shared.ItemSub>{eventTypeLabel(ev.eventType)}</Shared.ItemSub>
                    </td>
                    <td>
                      <Shared.ItemSub>
                        {ev.creditCardName || ev.walletName || "—"}
                      </Shared.ItemSub>
                    </td>
                    <td className="col-right">
                      <Shared.MoneyValue $tone={ev.isInflow ? "income" : "expense"}>
                        {ev.isInflow ? "+" : "-"}
                        {formatMoney(ev.amount)}
                      </Shared.MoneyValue>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Shared.DataTable>
          </R.ResponsiveTableWrapper>

          <R.ReportMobileList aria-label="Compromissos do dia">
            {activeDayData.events.map((ev) => (
              <R.ReportMobileRow key={ev.id}>
                <div className="row-main">
                  <div className="row-left">
                    <span className="row-title">{ev.title}</span>
                    <span className="row-sub">
                      {eventTypeLabel(ev.eventType)}
                      {ev.creditCardName || ev.walletName
                        ? ` · ${ev.creditCardName || ev.walletName}`
                        : ""}
                    </span>
                  </div>
                  <Shared.MoneyValue $tone={ev.isInflow ? "income" : "expense"}>
                    {ev.isInflow ? "+" : "-"}
                    {formatMoney(ev.amount)}
                  </Shared.MoneyValue>
                </div>
              </R.ReportMobileRow>
            ))}
          </R.ReportMobileList>
        </>
        )}
      </Shared.PanelSurface>
    </Plan.LockerRegion>
  );
};

export default CalendarTab;
