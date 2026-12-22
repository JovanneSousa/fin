import styled from "styled-components";

export const DeleteSection = styled.div`
  background-color: var(--bg-surface);
  padding: var(--space-5) var(--space-6) var(--space-6);
  width: 100%;

  .title-delete {
    font-size: var(--fs-md);
    color: var(--text-secondary);
    padding-bottom: var(--space-2);
  }

  .desp-name {
    font-size: var(--fs-lg);
    font-weight: 600;
    color: var(--text-primary);
    padding: var(--space-2) 0 var(--space-5);
    word-break: break-word;
  }

  .button-container {
    display: flex;
    gap: var(--space-3);

    button {
      margin-top: 0;
    }
  }
`;
