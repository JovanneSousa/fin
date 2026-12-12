import Skeleton from "react-loading-skeleton";
import { SkeletonWrapper, type SkeletonProps } from "./styles";

const SkeletonCustom = ({
  altura,
  largura,
  circle,
  borderRadius,
  className,
}: SkeletonProps) => {
  return (
    <SkeletonWrapper
      altura={altura}
      largura={largura}
      circle={circle}
      borderRadius={borderRadius}
    >
      <Skeleton
        circle={circle}
        className={className}
        baseColor="var(--skeleton-base)"
        highlightColor="var(--skeleton-highlight)"
      />
    </SkeletonWrapper>
  );
};

export default SkeletonCustom;
