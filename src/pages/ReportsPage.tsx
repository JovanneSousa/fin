import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartPie } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import Button from "../components/Button";

const ReportsEmptySection = styled.section`
  width: 100%;
  display: flex;
  justify-content: center;
  padding: var(--space-6) 0;
`;

const ReportsEmptyCard = styled.div`
  width: 100%;
  max-width: 520px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-8) var(--space-6);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-4);

  .reports-icon-badge {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background-color: var(--brand-soft);
    color: var(--color-income);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  h2 {
    font-size: var(--fs-xl);
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.3;
  }

  p {
    font-size: var(--fs-md);
    line-height: 1.5;
    color: var(--text-secondary);
    max-width: 400px;
  }

  .reports-cta {
    width: auto;
    min-width: 200px;
    margin-top: var(--space-2);
  }
`;

const ReportsPage = () => {
  const navigate = useNavigate();

  return (
    <ReportsEmptySection aria-labelledby="reports-empty-title">
      <ReportsEmptyCard>
        <div className="reports-icon-badge" aria-hidden="true">
          <FontAwesomeIcon icon={faChartPie} size="lg" />
        </div>
        <h2 id="reports-empty-title">Relatórios em breve</h2>
        <p>
          Em breve você poderá acompanhar demonstrativos detalhados por
          categoria e evolução patrimonial em um só lugar.
        </p>
        <Button
          className="reports-cta"
          variant="primary"
          padding="small"
          type="button"
          onClick={() => navigate("/dashboard")}
        >
          Voltar ao Dashboard
        </Button>
      </ReportsEmptyCard>
    </ReportsEmptySection>
  );
};

export default ReportsPage;
