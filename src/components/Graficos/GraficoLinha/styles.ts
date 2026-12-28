import styled from "styled-components";
import { breakpoints } from "../../../styles/utilStyles";
import { ChartCard } from "../styles";

export const GraficoLinhaContainer = styled(ChartCard)`
  grid-area: c;

  .line-header {
    align-items: center;

    @media (max-width: ${breakpoints.tablet}) {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  .comparativo-controls {
    display: flex;
    align-items: center;
    max-width: 100%;

    @media (max-width: ${breakpoints.tablet}) {
      width: 100%;
    }
  }

  .infos-container {
    width: 100%;
    min-height: 240px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .line-chart-wrapper {
    width: 100%;
    min-width: 0;
  }
`;
