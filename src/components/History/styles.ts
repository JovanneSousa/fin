import styled from "styled-components";
import { hexToRgb } from "../../Utils";
import { breakpoints } from "../../styles/utilStyles";
import { colors } from "../../styles/cores";

export const HistorySection = styled.section`
  background-color: ${({ theme }) => theme.defaultBackgroundColor};
  width: 100%;
  padding: 24px;
  border-radius: 16px;
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 80px;
  transition: max-height 0.5s ease;
  overflow: hidden;

  .content {
    overflow-y: scroll;
    display: flex;
    flex-direction: column;
    gap: 20px;
    border-top: 1px solid ${({ theme }) => theme.lightGray};
    border-bottom: 1px solid ${({ theme }) => theme.lightGray};
    scrollbar-width: thin;
  }

  &.is-active {
    max-height: 720px;
  }

  button {
    margin: 0;
    max-width: 80px;
  }

  .container-hist-title {
    display: flex;
    justify-content: space-between;

    .title-hist {
      font-weight: bold;
      font-size: var(--fs-2xl);

      @media (max-width: ${breakpoints.tablet}) {
        font-size: var(--fs-xl);
      }
    }

    select {
      background-color: ${({ theme }) => theme.lighterGray};
      border: 1px solid ${({ theme }) => theme.lightGray};
      padding: 8px 32px;
      border-radius: 8px;
      font-size: var(--fs-md);
      z-index: 0;

      &:focus {
        outline: 2px solid ${colors.verde};
      }

      @media (max-width: ${breakpoints.tablet}) {
        width: 100%;
      }
    }
  }

  .container-transacao {
    border-radius: 16px;
    border: 1px solid ${({ theme }) => theme.lightGray};
    padding: 16px;
    display: flex;
    justify-content: space-between;

    &:hover {
      background-color: ${({ theme }) => theme.lighterGray};
    }

    .icon-hist,
    .value-hist {
      display: flex;
      align-items: center;
      width: 100%;
      gap: 20px;
      text-align: center;
    }

    .value-hist {
      @media (max-width: ${breakpoints.tablet}) {
        gap: 0;
      }
    }

    .icon-hist {
      @media (max-width: ${breakpoints.tablet}) {
        padding-bottom: 10px;
        border-bottom: 1px solid ${({ theme }) => theme.lightGray};
      }
    }

    @media (max-width: ${breakpoints.tablet}) {
      flex-direction: column;
    }
  }

  p.value {
    color: ${colors.verde};
    font-weight: bold;
    font-size: var(--fs-lg);

    @media (max-width: ${breakpoints.tablet}) {
      font-size: var(--fs-lg);
    }
  }
  .container-titulo-nome {
    overflow: hidden;
    width: 80%;
  }

  .desc {
    text-overflow: ellipsis;
    overflow: hidden;
  }

  p.data {
    color: ${({ theme }) => theme.gray};
    font-weight: 300;
    font-size: var(--fs-md);

    @media (max-width: ${breakpoints.tablet}) {
      font-size: var(--fs-xs);
    }
  }

  p.cat {
    color: ${({ theme }) => theme.gray};
    font-weight: 300;
    font-size: var(--fs-xs);
  }

  .container-value {
    display: flex;
    gap: 20px;

    @media (max-width: ${breakpoints.tablet}) {
      display: block;
    }
  }

  .value-hist {
    justify-content: flex-end;

    @media (max-width: ${breakpoints.tablet}) {
      justify-content: space-around;
      padding-top: 8px;
    }
  }

  .button-container {
    display: flex;
    gap: 10px;
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: 16px;
  }

  p.despesa {
    color: ${colors.vermelho};
  }

  .end {
    align-self: flex-end;
  }
`;

export const CloseBox = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--fs-md);
  color: ${colors.vermelho};
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    background-color: rgba(${hexToRgb(colors.vermelho)}, 0.2);
  }
`;

export const DetailBox = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--fs-md);
  color: ${colors.azul};
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    background-color: rgba(${hexToRgb(colors.azul)}, 0.2);
  }
`;
