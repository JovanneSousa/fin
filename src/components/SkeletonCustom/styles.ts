import styled from "styled-components";

export interface SkeletonProps {
  altura?: string;
  largura?: string;
  circle?: boolean;
  borderRadius?: string;
  className?: string;
}

export const SkeletonWrapper = styled.div.withConfig({
  shouldForwardProp: (props) =>
    !["altura", "largura", "circle", "borderRadius"].includes(props),
})<SkeletonProps>`
  display: block;
  line-height: 1;
  width: ${({ largura }) => largura ?? "100%"};
  height: ${({ altura }) => altura ?? "16px"};
  min-width: 0;
  flex-shrink: ${({ circle, largura }) => (circle || largura ? 0 : 1)};

  > span {
    display: block;
    width: 100%;
    height: 100%;
    line-height: 1;
  }

  .react-loading-skeleton {
    display: block;
    width: 100%;
    height: 100%;
    line-height: 1;
    ${({ borderRadius, circle }) =>
      !circle && borderRadius ? `border-radius: ${borderRadius};` : ""}
  }
`;
