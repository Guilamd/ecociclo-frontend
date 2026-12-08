import { FileText } from 'lucide-react';
import {
  Button,
  EnderecoForm,
  FormField,
  Input,
  Modal,
  Select,
} from '../../../shared/components';

export function AssociacaoFormModal({
  open,
  editando,
  form,
  erros,
  salvando,
  onClose,
  onSalvar,
  onChangeCampo,
  onChangeEndereco,
  totalColetores = 0,
  totalMembros = 0,
  coletoresDisponiveis = [],
  coletorSelecionadoId = '',
  onSelectColetor,
  onVincularColetor,
  atribuindo = false,
}) {
  const campoCnpj = (
    <FormField
      label="CNPJ"
      id="associacao-cnpj"
      required
      error={erros.cnpj}
      hint="Identifica a associação no sistema."
    >
      <Input
        id="associacao-cnpj"
        icon={<FileText size={16} />}
        value={form.cnpj}
        onChange={(e) => onChangeCampo('cnpj', e.target.value)}
        invalid={!!erros.cnpj}
        placeholder="00.000.000/0000-00"
        inputMode="numeric"
        maxLength={18}
      />
    </FormField>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editando ? 'Atualizar associação' : 'Cadastrar associação'}
      subtitle={
        editando
          ? 'Campos com * são obrigatórios.'
          : 'Cadastre uma cooperativa para acompanhar seus coletores. Campos com * são obrigatórios.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={salvando}>
            Cancelar
          </Button>
          <Button onClick={onSalvar} loading={salvando}>
            {editando ? 'Atualizar associação' : 'Cadastrar associação'}
          </Button>
        </>
      }
    >
      <div className="ga-form">
        {editando && (
          <div className="ga-mini-stats">
            <span>
              <strong>{totalColetores}</strong> coletores
            </span>
            <span>
              <strong>{totalMembros}</strong> membros
            </span>
          </div>
        )}

        <FormField label="Nome da associação" id="associacao-nome" required error={erros.nome}>
          <Input
            id="associacao-nome"
            value={form.nome}
            onChange={(e) => onChangeCampo('nome', e.target.value)}
            invalid={!!erros.nome}
            placeholder="Ex.: Cooperativa Recicla Bahia"
            maxLength={120}
          />
        </FormField>

        <EnderecoForm
          value={form.endereco}
          onChange={onChangeEndereco}
          errors={erros}
          idPrefix="associacao-endereco"
          showNome={false}
          showComplemento={false}
          cepRowPrefix={campoCnpj}
        />

        {editando && (
          <section className="ga-vinculo-card" aria-label="Vincular coletor">
            <h3 className="ga-vinculo-card__titulo">Vincular coletor</h3>
            <div className="ga-vinculo-card__linha">
              <Select
                aria-label="Selecionar coletor"
                value={coletorSelecionadoId}
                onChange={(e) => onSelectColetor?.(e.target.value)}
                disabled={atribuindo || coletoresDisponiveis.length === 0}
              >
                <option value="">Selecione um coletor</option>
                {coletoresDisponiveis.map((coletor) => (
                  <option key={coletor.id} value={coletor.id}>
                    {coletor.nome}
                    {coletor.associacao?.nome ? ` (${coletor.associacao.nome})` : ''}
                  </option>
                ))}
              </Select>
              <Button
                variant="secondary"
                onClick={onVincularColetor}
                loading={atribuindo}
                disabled={!coletorSelecionadoId}
              >
                Vincular
              </Button>
            </div>
            {coletoresDisponiveis.length === 0 && (
              <p className="ga-vinculo-card__aviso">
                Nenhum coletor disponível para vincular no momento.
              </p>
            )}
          </section>
        )}
      </div>
    </Modal>
  );
}
