import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import * as S from "./styles";

interface LoadingLockerProps {
  visible: boolean;
  label: string;
}

const LoadingLocker = ({ visible, label }: LoadingLockerProps) => {
  if (!visible) return null;

  return (
    <S.LockerOverlay role="status" aria-live="polite">
      <S.LockerPill>
        <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" />
        {label}
      </S.LockerPill>
    </S.LockerOverlay>
  );
};

export default LoadingLocker;
