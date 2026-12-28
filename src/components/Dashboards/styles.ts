import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

type DashboardsProp = {
  isComparison?: boolean;
};

export const DashboardsSection = styled.div.withConfig({
  shouldForwardProp: (prop) => !["isComparison"].includes(prop),
})<DashboardsProp>`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  .container-analysis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "a b"
      "c c";
    gap: var(--space-4);

    > * {
      min-width: 0;
      width: 100%;
    }

    @media (max-width: ${breakpoints.tablet}) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas:
        "a"
        "b"
        "c";
      gap: var(--space-3);
    }
  }
`;
