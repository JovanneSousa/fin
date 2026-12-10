import { useState } from "react";
import Button from "../Button";
import ButtonPill from "../ButtonPill";
import useTransactions, { type Filters } from "../../Hooks/useTransactions";
import { FilterContainer } from "./styles";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { Category } from "../../Store/reducers/categories";
import { colors } from "../../styles/cores";
import { useTheme } from "styled-components";

interface FilterSectionProps {
  onClose: () => void;
  onApplyFilters: (filters: Filters) => void;
  receita: Category[];
  despesa: Category[];
  activeFilters: Filters;
}

const inferirTipoInicial = (
  selectedCategories: string[],
  receita: Category[],
  despesa: Category[],
): string => {
  if (selectedCategories.length === 0) return "";
  if (receita.some((r) => selectedCategories.includes(r.id))) return "receita";
  if (despesa.some((d) => selectedCategories.includes(d.id))) return "despesa";
  return "";
};

const FilterSection = ({
  onClose,
  onApplyFilters,
  despesa,
  receita,
  activeFilters,
}: FilterSectionProps) => {
  const theme = useTheme();

  const [filterType, setFilterType] = useState<string>(() =>
    inferirTipoInicial(activeFilters.categories, receita, despesa),
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    () => activeFilters.categories,
  );
  const [isRecurring, setIsRecurring] = useState<boolean>(
    () => activeFilters.recurring,
  );

  const {
    itemsPeriodo: { todosItemsPeriodo: items },
  } = useTransactions();

  const receitaFiltrada = receita.filter((c) => {
    return items.some(
      (i) => i.type === TransactionType.Renda && i.categoriaId === c.id,
    );
  });

  const despesaFiltrada = despesa.filter((d) => {
    return items.some(
      (i) => i.type === TransactionType.Despesa && i.categoriaId === d.id,
    );
  });

  const handleCategoryToggle = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  return (
    <FilterContainer>
      <div className="container-title-filter">
        <p>Filtros e Ordenação</p>
        <Button
          bgColor={colors.transparent}
          padding="small"
          children="X"
          type="button"
          onClick={onClose}
        />
      </div>

      <div>
        <p>Tipos</p>
        <div className="filtros">
          <ButtonPill
            className={filterType === "receita" ? "is-active" : ""}
            onClick={() =>
              setFilterType(filterType === "receita" ? "" : "receita")
            }
          >
            Receitas
          </ButtonPill>
          <ButtonPill
            className={filterType === "despesa" ? "is-active" : ""}
            onClick={() =>
              setFilterType(filterType === "despesa" ? "" : "despesa")
            }
          >
            Despesas
          </ButtonPill>
        </div>
      </div>

      {filterType != "" && (
        <>
          <p>Categorias</p>
          <div className="container-cat-filter">
            {filterType === "receita" &&
              receitaFiltrada.map((r) => (
                <ButtonPill
                  className={
                    selectedCategories.includes(r.id) ? "is-active" : ""
                  }
                  key={r.id}
                  onClick={() => handleCategoryToggle(r.id)}
                >
                  {r.name}
                </ButtonPill>
              ))}

            {filterType === "despesa" &&
              despesaFiltrada.map((d) => (
                <ButtonPill
                  className={
                    selectedCategories.includes(d.id) ? "is-active" : ""
                  }
                  key={d.id}
                  onClick={() => handleCategoryToggle(d.id)}
                >
                  {d.name}
                </ButtonPill>
              ))}
          </div>
        </>
      )}

      <div className="container-recorrencia">
        <p>Recorrência</p>
        <ButtonPill
          className={isRecurring ? "is-active" : ""}
          onClick={() => setIsRecurring(!isRecurring)}
        >
          {filterType === "despesa" ? "Parcelada" : "Recorrente"}
        </ButtonPill>
      </div>

      <div className="buttons-container">
        <Button
          padding="small"
          type="button"
          bgColor={theme.lightGray}
          onClick={() => {
            setFilterType("");
            setSelectedCategories([]);
            setIsRecurring(false);
          }}
        >
          Limpar
        </Button>
        <Button
          padding="small"
          type="button"
          bgColor={colors.verde}
          onClick={() => {
            onApplyFilters({
              // type: filterType,
              categories: selectedCategories,
              recurring: isRecurring,
            });
            onClose();
          }}
        >
          Aplicar
        </Button>
      </div>
    </FilterContainer>
  );
};

export default FilterSection;
