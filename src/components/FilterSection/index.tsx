import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../Button";
import ButtonPill from "../ButtonPill";
import useTransactions, { type Filters } from "../../Hooks/useTransactions";
import { FilterContainer } from "./styles";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { Category } from "../../Store/reducers/categories";
import { fetchTags } from "../../Store/reducers/tags";
import type { AppDispatch, RootReducer } from "../../Store";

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
  const dispatch = useDispatch<AppDispatch>();
  const { items: tags, status: tagsStatus } = useSelector(
    (state: RootReducer) => state.tags,
  );
  const [filterType, setFilterType] = useState<string>(() =>
    inferirTipoInicial(activeFilters.categories, receita, despesa),
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    () => activeFilters.categories,
  );
  const [isRecurring, setIsRecurring] = useState<boolean>(
    () => activeFilters.recurring,
  );
  const [statusFilter, setStatusFilter] = useState<"all" | "settled" | "pending">(
    () => activeFilters.status ?? "all",
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    () => activeFilters.tagIds ?? [],
  );

  useEffect(() => {
    if (tagsStatus === "idle") {
      dispatch(fetchTags());
    }
  }, [dispatch, tagsStatus]);

  const handleTagToggle = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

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
      <div className="filter-group">
        <p className="filter-label">Tipos</p>
        <div className="filtros">
          <ButtonPill
            aria-pressed={filterType === "receita"}
            className={filterType === "receita" ? "is-active" : ""}
            onClick={() =>
              setFilterType(filterType === "receita" ? "" : "receita")
            }
          >
            Receitas
          </ButtonPill>
          <ButtonPill
            aria-pressed={filterType === "despesa"}
            className={filterType === "despesa" ? "is-active" : ""}
            onClick={() =>
              setFilterType(filterType === "despesa" ? "" : "despesa")
            }
          >
            Despesas
          </ButtonPill>
        </div>
      </div>

      {filterType !== "" && (
        <div className="filter-group">
          <p className="filter-label">Categorias</p>
          <div className="container-cat-filter">
            {filterType === "receita" &&
              receitaFiltrada.map((r) => (
                <ButtonPill
                  aria-pressed={selectedCategories.includes(r.id)}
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
                  aria-pressed={selectedCategories.includes(d.id)}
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
        </div>
      )}

      <div className="container-recorrencia">
        <div className="recorrencia-info">
          <p className="filter-label">Recorrência</p>
          <span className="filter-hint">
            Inclui lançamentos fixos e compras parceladas
          </span>
        </div>
        <ButtonPill
          aria-pressed={isRecurring}
          className={isRecurring ? "is-active" : ""}
          onClick={() => setIsRecurring(!isRecurring)}
        >
          {filterType === "despesa" ? "Parcelada" : "Recorrente"}
        </ButtonPill>
      </div>

      <div className="filter-group">
        <p className="filter-label">Status</p>
        <div className="filtros">
          <ButtonPill
            aria-pressed={statusFilter === "settled"}
            className={statusFilter === "settled" ? "is-active" : ""}
            onClick={() =>
              setStatusFilter(statusFilter === "settled" ? "all" : "settled")
            }
          >
            Efetivadas
          </ButtonPill>
          <ButtonPill
            aria-pressed={statusFilter === "pending"}
            className={statusFilter === "pending" ? "is-active" : ""}
            onClick={() =>
              setStatusFilter(statusFilter === "pending" ? "all" : "pending")
            }
          >
            Pendentes
          </ButtonPill>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="filter-group">
          <p className="filter-label">Tags</p>
          <div className="container-cat-filter">
            {tags.map((tag) => (
              <ButtonPill
                key={tag.id}
                aria-pressed={selectedTagIds.includes(tag.id)}
                className={selectedTagIds.includes(tag.id) ? "is-active" : ""}
                onClick={() => handleTagToggle(tag.id)}
              >
                #{tag.name}
              </ButtonPill>
            ))}
          </div>
        </div>
      )}

      <div className="buttons-container">
        <Button
          padding="small"
          type="button"
          variant="secondary"
          onClick={() => {
            setFilterType("");
            setSelectedCategories([]);
            setIsRecurring(false);
            setStatusFilter("all");
            setSelectedTagIds([]);
          }}
        >
          Limpar
        </Button>
        <Button
          padding="small"
          type="button"
          variant="primary"
          onClick={() => {
            onApplyFilters({
              categories: selectedCategories,
              recurring: isRecurring,
              status: statusFilter,
              tagIds: selectedTagIds,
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
