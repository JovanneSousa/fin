import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowTrendUp,
  faBabyCarriage,
  faBagShopping,
  faBarcode,
  faBone,
  faBook,
  faBookBookmark,
  faBriefcase,
  faBuildingColumns,
  faBus,
  faCakeCandles,
  faCalculator,
  faCamera,
  faCapsules,
  faCar,
  faCartShopping,
  faEllipsis,
  faGift,
  faMoneyBill1Wave,
  faPersonBiking,
  faPlaneUp,
  faShirt,
  faStar,
  faUmbrellaBeach,
  faUtensils,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { faHouse } from "@fortawesome/free-regular-svg-icons";
import { BackgroundIcon } from "./styles";

export type IconType = keyof typeof tipos;

interface IconeProps {
  tipoIcone: IconType;
  background?: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

const tipos = {
  faCar: <FontAwesomeIcon icon={faCar} aria-hidden="true" />,
  faShirt: <FontAwesomeIcon icon={faShirt} aria-hidden="true" />,
  faUtensils: <FontAwesomeIcon icon={faUtensils} aria-hidden="true" />,
  faCapsules: <FontAwesomeIcon icon={faCapsules} aria-hidden="true" />,
  faHouse: <FontAwesomeIcon icon={faHouse} aria-hidden="true" />,
  faBook: <FontAwesomeIcon icon={faBook} aria-hidden="true" />,
  faGift: <FontAwesomeIcon icon={faGift} aria-hidden="true" />,
  faMoneyBill1Wave: <FontAwesomeIcon icon={faMoneyBill1Wave} aria-hidden="true" />,
  faArrowTrendUp: <FontAwesomeIcon icon={faArrowTrendUp} aria-hidden="true" />,
  faStar: <FontAwesomeIcon icon={faStar} aria-hidden="true" />,
  faBarCode: <FontAwesomeIcon icon={faBarcode} aria-hidden="true" />,
  faUmbrellaBeach: <FontAwesomeIcon icon={faUmbrellaBeach} aria-hidden="true" />,
  faPlaneUp: <FontAwesomeIcon icon={faPlaneUp} aria-hidden="true" />,
  faBuildingColumns: <FontAwesomeIcon icon={faBuildingColumns} aria-hidden="true" />,
  faBagShopping: <FontAwesomeIcon icon={faBagShopping} aria-hidden="true" />,
  faBabyCarriage: <FontAwesomeIcon icon={faBabyCarriage} aria-hidden="true" />,
  faEllipsis: <FontAwesomeIcon icon={faEllipsis} aria-hidden="true" />,
  faPersonBiking: <FontAwesomeIcon icon={faPersonBiking} aria-hidden="true" />,
  faBone: <FontAwesomeIcon icon={faBone} aria-hidden="true" />,
  faBookBookmark: <FontAwesomeIcon icon={faBookBookmark} aria-hidden="true" />,
  faCakeCandles: <FontAwesomeIcon icon={faCakeCandles} aria-hidden="true" />,
  faBus: <FontAwesomeIcon icon={faBus} aria-hidden="true" />,
  faBriefCase: <FontAwesomeIcon icon={faBriefcase} aria-hidden="true" />,
  faVideo: <FontAwesomeIcon icon={faVideo} aria-hidden="true" />,
  faCamera: <FontAwesomeIcon icon={faCamera} aria-hidden="true" />,
  faCartShopping: <FontAwesomeIcon icon={faCartShopping} aria-hidden="true" />,
  faCalculator: <FontAwesomeIcon icon={faCalculator} aria-hidden="true" />,
  null: "Sem ícone",
};

const Icone = ({
  tipoIcone,
  background,
  onClick,
  className,
  ariaLabel,
}: IconeProps) => {
  const isInteractive = Boolean(onClick);
  const isActive = className === "is-active";

  return (
    <BackgroundIcon
      as={isInteractive ? "button" : "span"}
      type={isInteractive ? "button" : undefined}
      aria-label={
        isInteractive ? (ariaLabel ?? `Selecionar ícone ${tipoIcone}`) : undefined
      }
      aria-pressed={isInteractive ? isActive : undefined}
      onClick={onClick}
      $interactive={isInteractive}
      background={background}
      className={className}
    >
      {tipos[tipoIcone]}
    </BackgroundIcon>
  );
};

export default Icone;
