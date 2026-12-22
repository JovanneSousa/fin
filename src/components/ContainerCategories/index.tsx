import { tiposCard } from "../../Utils";
import CardCategories from "../CardCategories";

interface ContainerCategoriesProps {
  mobileSlimPeriod?: boolean;
}

const ContainerCategories = ({
  mobileSlimPeriod = false,
}: ContainerCategoriesProps) => {
  return (
    <div className={`grid-card${mobileSlimPeriod ? " is-mobile-slim" : ""}`}>
      <CardCategories type={tiposCard.saldoAtual} />
      <CardCategories type={tiposCard.receita} />
      <CardCategories type={tiposCard.despesa} />
      <CardCategories type={tiposCard.balanco} />
    </div>
  );
};

export default ContainerCategories;
