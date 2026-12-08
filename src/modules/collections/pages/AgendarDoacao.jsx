import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, Upload, X } from 'lucide-react';
import {
  AppLayout,
  Button,
  EnderecoForm,
  FormField,
  Input,
  Modal,
  PageHeader,
} from '../../../shared/components';
import useAgendarDoacao from '../hooks/useAgendarDoacao';
import '../styles/AgendarDoacao.css';

function FotoPreview({ foto, index, onRemover }) {
  const previewUrl = useMemo(() => (foto ? URL.createObjectURL(foto) : ''), [foto]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!previewUrl) return null;

  return (
    <div className="ac-foto-item">
      <img src={previewUrl} alt={`Foto ${index + 1}`} />
      <button
        type="button"
        className="ac-foto-remove"
        onClick={() => onRemover(index)}
        aria-label={`Remover foto ${index + 1}`}
      >
        <X size={12} />
      </button>
    </div>
  );
}

export default function AgendarDoacao() {
  const fileInputRef = useRef(null);
  const [dragAtivo, setDragAtivo] = useState(false);

  const {
    form,
    erros,
    fotos,
    loading,
    tiposMaterial,
    enderecos,
    dataMinima,
    resumo,
    selecionarMaterial,
    handleChange,
    handleBlur,
    handleSubmit,
    handleCancelar,
    handleFotosChange,
    handleRemoverFoto,
    modalEnderecoAberto,
    novoEndereco,
    errosNovoEndereco,
    salvandoEndereco,
    abrirModalEndereco,
    fecharModalEndereco,
    handleNovoEnderecoChange,
    salvarNovoEndereco,
  } = useAgendarDoacao();

  function handleDragOver(e) {
    e.preventDefault();
    setDragAtivo(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setDragAtivo(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragAtivo(false);
    const arquivos = Array.from(e.dataTransfer?.files || []);
    if (arquivos.length > 0) {
      handleFotosChange(arquivos);
    }
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Agendar coleta"
        title="Nova Coleta"
        subtitle="Preencha os dados para agendar a coleta dos seus resíduos."
      />

      <form className="ac-layout" onSubmit={handleSubmit} noValidate>
        <div className="ac-form-col">
          {/* Bloco 1: Material */}
          <section className="ac-card" aria-labelledby="bloco-material-titulo">
            <div className="ac-card__header">
              <span className="ac-step-badge" aria-hidden="true">1</span>
              <h2 id="bloco-material-titulo" className="ac-card__title">Material</h2>
            </div>

            <FormField label="Tipo de material" id="tipoMaterial" required error={erros.tipoMaterial}>
              <div
                id="tipoMaterial"
                className="ac-chips"
                role="radiogroup"
                aria-label="Tipo de material"
              >
                {tiposMaterial.map((material) => {
                  const ativo = form.tipoMaterial === material;
                  return (
                    <button
                      key={material}
                      type="button"
                      role="radio"
                      aria-checked={ativo}
                      className={`ac-chip ${ativo ? 'ac-chip--active' : ''}`}
                      onClick={() => selecionarMaterial(material)}
                    >
                      {material}
                    </button>
                  );
                })}
              </div>
            </FormField>

            <div className="ac-peso-wrap">
              <FormField label="Peso estimado" id="pesoEstimado" required error={erros.pesoEstimado}>
                <Input
                  id="pesoEstimado"
                  type="text"
                  inputMode="decimal"
                  suffix="kg"
                  placeholder="Ex.: 2,5"
                  value={form.pesoEstimado}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  invalid={!!erros.pesoEstimado}
                />
              </FormField>
            </div>
          </section>

          {/* Bloco 2: Agendamento */}
          <section className="ac-card" aria-labelledby="bloco-agendamento-titulo">
            <div className="ac-card__header">
              <span className="ac-step-badge" aria-hidden="true">2</span>
              <h2 id="bloco-agendamento-titulo" className="ac-card__title">Agendamento</h2>
            </div>

            <div className="ac-grid-2">
              <FormField label="Data" id="data" required error={erros.data}>
                <Input
                  id="data"
                  type="date"
                  min={dataMinima}
                  icon={<Calendar size={16} />}
                  placeholder="dd/mm/aaaa"
                  value={form.data}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  invalid={!!erros.data}
                />
              </FormField>

              <FormField label="Horário" id="horario" required error={erros.horario}>
                <Input
                  id="horario"
                  type="time"
                  min="08:00"
                  max="18:00"
                  icon={<Clock size={16} />}
                  placeholder="--:--"
                  value={form.horario}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  invalid={!!erros.horario}
                />
              </FormField>
            </div>
          </section>

          {/* Bloco 3: Endereço */}
          <section className="ac-card" aria-labelledby="bloco-endereco-titulo">
            <div className="ac-card__header">
              <span className="ac-step-badge" aria-hidden="true">3</span>
              <h2 id="bloco-endereco-titulo" className="ac-card__title">Endereço</h2>
            </div>

            <FormField label="Endereço de coleta" id="endereco" required error={erros.endereco}>
              <div className={`input-wrap ac-select-icon-wrap ${erros.endereco ? 'input-wrap--invalid' : ''}`}>
                <span className="input-wrap__icon" aria-hidden="true">
                  <MapPin size={16} />
                </span>
                <select
                  id="endereco"
                  className="input-wrap__control"
                  value={form.endereco}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={!!erros.endereco || undefined}
                >
                  <option value="">Rua, número, bairro</option>
                  {enderecos.map((end) => (
                    <option key={end.id} value={end.id}>
                      {end.exibicao ||
                        [end.logradouro, end.numero, end.bairro].filter(Boolean).join(', ') ||
                        end.completo}
                    </option>
                  ))}
                </select>
              </div>
            </FormField>

            <div className="ac-endereco-actions">
              <button
                type="button"
                className="ac-link-novo-endereco"
                onClick={abrirModalEndereco}
              >
                <Plus size={15} aria-hidden="true" />
                Cadastrar novo endereço
              </button>
            </div>
          </section>

          {/* Bloco 4: Fotos dos materiais */}
          <section className="ac-card" aria-labelledby="bloco-fotos-titulo">
            <div className="ac-card__header">
              <span className="ac-step-badge" aria-hidden="true">4</span>
              <h2 id="bloco-fotos-titulo" className="ac-card__title">
                Fotos dos materiais <span className="ac-card__optional">(opcional)</span>
              </h2>
            </div>

            <div
              className={`ac-dropzone ${dragAtivo ? 'ac-dropzone--active' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                id="fotos"
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                multiple
                className="ac-dropzone__input"
                onChange={handleFotosChange}
                aria-label="Escolher fotos"
              />
              <div className="ac-dropzone__icon" aria-hidden="true">
                <Upload size={22} />
              </div>
              <p className="ac-dropzone__text">Arraste as fotos aqui ou</p>
              <button
                type="button"
                className="ac-dropzone__btn"
                onClick={() => fileInputRef.current?.click()}
              >
                Escolher fotos
              </button>
              <span className="ac-dropzone__hint">PNG ou JPG</span>
            </div>

            {erros.fotos && (
              <p className="form-field__error" role="alert">
                {erros.fotos}
              </p>
            )}

            {fotos.length > 0 && (
              <div className="ac-fotos-grid">
                {fotos.map((foto, index) => (
                  <FotoPreview
                    key={`${foto.name}-${index}`}
                    foto={foto}
                    index={index}
                    onRemover={handleRemoverFoto}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Coluna Direita: Resumo da coleta */}
        <aside className="ac-summary-col" aria-label="Resumo da coleta">
          <div className="ac-summary-card">
            <h2 className="ac-summary-card__title">Resumo da coleta</h2>

            <dl className="ac-summary-list">
              <div className="ac-summary-row">
                <dt>Material</dt>
                <dd data-testid="resumo-material">{resumo.material}</dd>
              </div>
              <div className="ac-summary-row">
                <dt>Peso</dt>
                <dd data-testid="resumo-peso">{resumo.peso}</dd>
              </div>
              <div className="ac-summary-row">
                <dt>Data e horário</dt>
                <dd data-testid="resumo-data-horario">{resumo.dataHorario}</dd>
              </div>
              <div className="ac-summary-row">
                <dt>Endereço</dt>
                <dd data-testid="resumo-endereco">{resumo.endereco}</dd>
              </div>
            </dl>

            <div className="ac-summary-actions">
              <Button
                type="submit"
                variant="primary"
                className="ac-btn-block"
                loading={loading}
              >
                Agendar coleta
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="ac-btn-block ac-btn-cancelar"
                onClick={handleCancelar}
                disabled={loading}
              >
                Cancelar
              </Button>
            </div>

            <p className="ac-summary-footnote">
              <span className="ac-required-star">*</span> Campos obrigatórios
            </p>
          </div>
        </aside>
      </form>

      <Modal
        open={modalEnderecoAberto}
        onClose={fecharModalEndereco}
        title="Cadastrar novo endereço"
        subtitle="Campos com * são obrigatórios."
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={fecharModalEndereco}
              disabled={salvandoEndereco}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={salvarNovoEndereco}
              loading={salvandoEndereco}
            >
              Salvar endereço
            </Button>
          </>
        }
      >
        <EnderecoForm
          idPrefix="novo-endereco"
          value={novoEndereco}
          onChange={handleNovoEnderecoChange}
          errors={errosNovoEndereco}
        />
      </Modal>
    </AppLayout>
  );
}
