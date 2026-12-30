import type { ReactNode } from "react";
import type { ToneVariant } from "./constants";
import * as S from "./styles";

interface PlanningMetricCardProps {
  title: string;
  subSlot: ReactNode;
  headerRight: ReactNode;
  heroAmount: string;
  heroTone: ToneVariant;
  referenceText: string;
  progressPercent: number;
  progressDisplayPercent: string;
  barTone: ToneVariant;
  percentTone: ToneVariant;
  ariaProgressLabel: string;
  footerLeft: ReactNode;
  footerRight: ReactNode;
}

const PlanningMetricCard = ({
  title,
  subSlot,
  headerRight,
  heroAmount,
  heroTone,
  referenceText,
  progressPercent,
  progressDisplayPercent,
  barTone,
  percentTone,
  ariaProgressLabel,
  footerLeft,
  footerRight,
}: PlanningMetricCardProps) => (
  <S.ItemCard>
    <S.CardTopRow>
      <S.CardIdentity>
        <S.TruncatedTitle title={title}>{title}</S.TruncatedTitle>
        <S.CardSubSlot>{subSlot}</S.CardSubSlot>
      </S.CardIdentity>
      {headerRight}
    </S.CardTopRow>

    <S.CardHeroRow>
      <S.HeroAmount $tone={heroTone}>{heroAmount}</S.HeroAmount>
      <S.MutedText>
        de <S.TabularValue>{referenceText}</S.TabularValue>
      </S.MutedText>
    </S.CardHeroRow>

    <S.ProgressRow>
      <S.ProgressTrack
        role="progressbar"
        aria-valuenow={Math.min(100, Math.round(progressPercent))}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaProgressLabel}
      >
        <S.ProgressFill $percent={progressPercent} $tone={barTone} />
      </S.ProgressTrack>
      <S.PercentLabel $tone={percentTone}>
        {progressDisplayPercent}
      </S.PercentLabel>
    </S.ProgressRow>

    <S.CardFooterRow>
      {footerLeft}
      {footerRight}
    </S.CardFooterRow>
  </S.ItemCard>
);

export default PlanningMetricCard;
