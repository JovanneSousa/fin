import { useState } from "react";
import Button from "../Button";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { receitaSchema } from "../../validations/receitaSchema";
import { obterDataHojeLocal } from "../../Utils/Datas";
import Formulario from "../Formulario";
import type { ChildrenFormProps } from ".";
import { StyledIconForm } from "../Formulario/styles";
import { faCalculator, faTags } from "@fortawesome/free-solid-svg-icons";
import { faNewspaper } from "@fortawesome/free-regular-svg-icons";
import useTransactions from "../../Hooks/useTransactions";
import { TransactionType } from "../../Utils/Enums/Transacao";
import type { CreateTransactionRequest } from "../../Store/reducers/transactions";
import TagPicker from "./TagPicker";
import { InlineFieldRow, SegmentedGroup, SegmentedOption } from "./styles";

type ReceitaFormData = {
  description: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  isRecurring: boolean;
  type?: number;
};

const FormReceita = ({ size }: ChildrenFormProps) => {
  const {
    categorias: { receita },
    transacaoCreate: { criaTransacao },
  } = useTransactions();

  const [isRecurringMode, setIsRecurringMode] = useState(false);
  const [status, setStatus] = useState<number>(1);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ReceitaFormData>({
    resolver: yupResolver(receitaSchema),
    defaultValues: {
      transactionDate: obterDataHojeLocal(),
      isRecurring: false,
    },
  });

  const onSubmit = (data: ReceitaFormData) => {
    const payload: CreateTransactionRequest = {
      ...data,
      isRecurring: isRecurringMode,
      type: TransactionType.Renda,
      status,
      tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
    };
    criaTransacao(payload).then(() => {
      reset({ transactionDate: obterDataHojeLocal(), isRecurring: false });
      setIsRecurringMode(false);
      setSelectedTagIds([]);
      setValue("transactionDate", obterDataHojeLocal());
    });
  };

  return (
    <Formulario size="small" onSubmit={handleSubmit(onSubmit)}>
      <div className="input-wrapper">
        <label htmlFor="descript">Descrição</label>
        <input id="descript" type="text" {...register("description")} />
        <StyledIconForm size={size} icon={faNewspaper} />
        <span>{errors.description?.message}</span>
      </div>
      <div className="input-wrapper">
        <label htmlFor="value">Valor</label>
        <input
          id="value"
          className="tabular-nums"
          type="text"
          {...register("amount")}
        />
        <StyledIconForm size={size} icon={faCalculator} />
        <span>{errors.amount?.message}</span>
      </div>
      <div className="input-wrapper">
        <label htmlFor="cat-receita">Categoria</label>
        <select id="cat-receita" {...register("categoryId")}>
          <option value="">Selecione uma categoria</option>
          {receita.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <StyledIconForm size={size} icon={faTags} />
        <span>{errors.categoryId?.message}</span>
      </div>
      <InlineFieldRow>
        <div className="input-wrapper">
          <label htmlFor="transactionDate">Data</label>
          <input
            id="transactionDate"
            type="date"
            {...register("transactionDate")}
          />
          <span>{errors.transactionDate?.message}</span>
        </div>
        <div className="input-wrapper">
          <label htmlFor="receita-status">Status</label>
          <select
            id="receita-status"
            value={status}
            onChange={(e) => setStatus(Number(e.target.value))}
          >
            <option value={1}>Efetivada</option>
            <option value={0}>Pendente</option>
          </select>
        </div>
      </InlineFieldRow>
      <div className="input-wrapper">
        <label>Forma de lançamento</label>
        <SegmentedGroup role="radiogroup" aria-label="Forma de lançamento">
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={!isRecurringMode}
            $active={!isRecurringMode}
            onClick={() => {
              setIsRecurringMode(false);
              setValue("isRecurring", false);
            }}
          >
            Única
          </SegmentedOption>
          <SegmentedOption
            type="button"
            role="radio"
            aria-checked={isRecurringMode}
            $active={isRecurringMode}
            onClick={() => {
              setIsRecurringMode(true);
              setValue("isRecurring", true);
            }}
          >
            Recorrente
          </SegmentedOption>
        </SegmentedGroup>
      </div>
      <TagPicker selectedTagIds={selectedTagIds} onChange={setSelectedTagIds} />
      <Button padding="small" variant="primary" type="submit">
        Adicionar Transação
      </Button>
    </Formulario>
  );
};

export default FormReceita;
