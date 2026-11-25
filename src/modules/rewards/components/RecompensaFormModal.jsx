import { useId } from 'react';
import { Image, Package, Star, Trash2, Upload } from 'lucide-react';
import { Button, FormField, Input, Modal, Textarea } from '../../../shared/components';
import '../styles/RecompensaFormModal.css';

export function RecompensaFormModal({
  open,
  editando,
  form,
  setForm,
  erros,
  salvando,
  onClose,
  onSalvar,
  onFoto,
  onRemoverFoto,
}) {
  const fotoId = useId();
  const alterar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editando ? 'Atualizar recompensa' : 'Cadastrar recompensa'}
      subtitle={
        editando
          ? 'Campos com * são obrigatórios.'
          : 'Adicione um brinde para os doadores resgatarem com pontos. Campos com * são obrigatórios.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={salvando}>
            Cancelar
          </Button>
          <Button onClick={onSalvar} loading={salvando}>
            {editando ? 'Atualizar recompensa' : 'Cadastrar recompensa'}
          </Button>
        </>
      }
    >
      <div className="recompensa-form">
        <div className={`recompensa-form__foto ${erros.foto ? 'recompensa-form__foto--erro' : ''}`}>
          {form.imagemPreview ? (
            <img src={form.imagemPreview} alt="" className="recompensa-form__preview" />
          ) : (
            <span className="recompensa-form__foto-icone" aria-hidden="true">
              <Image size={22} />
            </span>
          )}
          <div className="recompensa-form__foto-texto">
            <strong>Foto da recompensa</strong>
            <span>{erros.foto ?? 'PNG ou JPG, até 5 MB. Opcional.'}</span>
          </div>
          <div className="recompensa-form__foto-acoes">
            {form.imagemPreview && (
              <Button variant="ghost" icon={<Trash2 size={16} />} onClick={onRemoverFoto}>
                Remover
              </Button>
            )}
            <label htmlFor={fotoId} className="btn btn--secondary">
              <Upload size={16} aria-hidden="true" />
              {form.imagemPreview ? 'Trocar foto' : 'Enviar foto'}
            </label>
            <input
              id={fotoId}
              type="file"
              accept="image/png,image/jpeg"
              className="recompensa-form__arquivo"
              onChange={onFoto}
            />
          </div>
        </div>

        <FormField label="Nome da recompensa" id="recompensa-nome" required error={erros.nome}>
          <Input
            id="recompensa-nome"
            value={form.nome}
            onChange={alterar('nome')}
            invalid={!!erros.nome}
            placeholder="Ex.: Garrafa térmica EcoCiclo"
            maxLength={100}
          />
        </FormField>

        <FormField label="Descrição" id="recompensa-descricao" required error={erros.descricao}>
          <Textarea
            id="recompensa-descricao"
            value={form.descricao}
            onChange={alterar('descricao')}
            invalid={!!erros.descricao}
            placeholder="Descreva a recompensa em detalhes"
            maxLength={255}
          />
        </FormField>

        <div className="recompensa-form__linha">
          <FormField
            label="Pontos necessários"
            id="recompensa-pontos"
            required
            error={erros.custoPontos}
            hint="Pontos que o doador gasta para resgatar."
          >
            <Input
              id="recompensa-pontos"
              type="number"
              min="1"
              step="1"
              icon={<Star size={16} />}
              value={form.custoPontos}
              onChange={alterar('custoPontos')}
              invalid={!!erros.custoPontos}
              placeholder="500"
            />
          </FormField>

          <FormField
            label="Estoque"
            id="recompensa-estoque"
            required
            error={erros.quantidade}
            hint="Quantas unidades estão disponíveis."
          >
            <Input
              id="recompensa-estoque"
              type="number"
              min="0"
              step="1"
              icon={<Package size={16} />}
              value={form.quantidade}
              onChange={alterar('quantidade')}
              invalid={!!erros.quantidade}
              placeholder="10"
            />
          </FormField>
        </div>
      </div>
    </Modal>
  );
}
