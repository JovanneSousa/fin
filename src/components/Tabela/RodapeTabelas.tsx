import { RodapeTabela } from "./styles";
import Button from "../Button";
import type { QtdRegistros } from "../../Hooks/usePaginacao";

interface RodapeProps {
  paginacao: {
    ultimaPagina: () => void;
    primeiraPagina: () => void;
    proximaPagina: () => void;
    paginaAnterior: () => void;
    changeQtdRegistros: (qtd: QtdRegistros) => void;
    qtdRegistros?: QtdRegistros;
    estaNaPrimeiraPagina: boolean;
    estaNaUltimaPagina: boolean;
    linhas: {
      linhasTotais: number;
      linhasAtuais: {
        inicio: number;
        fim: number;
      };
    };
  };
}

const RodapeTabelas = ({ paginacao }: RodapeProps) => {
  const {
    changeQtdRegistros,
    qtdRegistros = 5,
    paginaAnterior,
    primeiraPagina,
    proximaPagina,
    ultimaPagina,
    estaNaPrimeiraPagina,
    estaNaUltimaPagina,
    linhas,
  } = paginacao;

  return (
    <RodapeTabela>
      <div className="pag-wrapper">
        <div className="input-wrapper">
          <label htmlFor="row">Linhas por página</label>
          <select
            id="row"
            value={qtdRegistros}
            onChange={(e) =>
              changeQtdRegistros(Number(e.target.value) as QtdRegistros)
            }
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <p className="pag-counter tabular-nums">
          {`${linhas.linhasAtuais.inicio} - ${linhas.linhasAtuais.fim} de ${linhas.linhasTotais}`}
        </p>
      </div>

      <div className="pag-controls">
        <Button
          disabled={estaNaPrimeiraPagina}
          className="prev"
          type="button"
          variant="ghost"
          padding="small"
          icon="doubleLeft"
          aria-label="Primeira página"
          title="Primeira página"
          onClick={primeiraPagina}
        />
        <Button
          disabled={estaNaPrimeiraPagina}
          className="prev"
          type="button"
          variant="ghost"
          padding="small"
          icon="left"
          aria-label="Página anterior"
          title="Página anterior"
          onClick={paginaAnterior}
        />
        <Button
          disabled={estaNaUltimaPagina}
          className="next"
          type="button"
          variant="ghost"
          padding="small"
          icon="right"
          aria-label="Próxima página"
          title="Próxima página"
          onClick={proximaPagina}
        />
        <Button
          disabled={estaNaUltimaPagina}
          className="next"
          type="button"
          variant="ghost"
          padding="small"
          icon="doubleRight"
          aria-label="Última página"
          title="Última página"
          onClick={ultimaPagina}
        />
      </div>
    </RodapeTabela>
  );
};

export default RodapeTabelas;
