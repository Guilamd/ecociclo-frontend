import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { FormField } from '../FormField/FormField';
import { Input, Select } from '../FormField/Input';
import { buscarCep } from '../../services/viaCep';
import { ESTADOS } from './validarEndereco';
import './EnderecoForm.css';

const mascaraCep = (valor) => {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
};

export function EnderecoForm({
  value,
  onChange,
  errors = {},
  idPrefix = 'endereco',
  showNome = true,
  showComplemento = true,
  cepRowPrefix = null,
}) {
  const [buscando, setBuscando] = useState(false);
  const [erroCep, setErroCep] = useState('');

  const id = (campo) => `${idPrefix}-${campo}`;
  const alterar = (campo) => (e) => onChange({ ...value, [campo]: e.target.value });

  const alterarCep = async (e) => {
    const cep = mascaraCep(e.target.value);
    const atualizado = { ...value, cep };
    onChange(atualizado);
    setErroCep('');

    if (cep.length !== 9) return;

    setBuscando(true);
    try {
      const encontrado = await buscarCep(cep);
      if (encontrado) onChange({ ...atualizado, ...encontrado });
      else setErroCep('CEP não encontrado.');
    } catch {
      setErroCep('Não foi possível buscar o CEP. Preencha o endereço manualmente.');
    } finally {
      setBuscando(false);
    }
  };

  const campo = (nome, label, props = {}) => (
    <FormField label={label} id={id(nome)} required={props.required ?? true} error={errors[nome]}>
      <Input
        id={id(nome)}
        value={value[nome]}
        onChange={alterar(nome)}
        invalid={!!errors[nome]}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
      />
    </FormField>
  );

  const campoCep = (
    <FormField
      label="CEP"
      id={id('cep')}
      required
      error={errors.cep || erroCep}
      hint={buscando ? 'Buscando endereço...' : 'Usado para localizar o endereço.'}
    >
      <Input
        id={id('cep')}
        icon={<MapPin size={16} />}
        value={value.cep}
        onChange={alterarCep}
        invalid={!!(errors.cep || erroCep)}
        placeholder="00000-000"
        inputMode="numeric"
      />
    </FormField>
  );

  const primeiroPrefixo = cepRowPrefix ?? (showNome ? campo('nome', 'Nome do endereço', { placeholder: 'Ex.: Casa, Trabalho', maxLength: 40 }) : null);

  return (
    <div className="endereco-form">
      {primeiroPrefixo ? (
        <div className="endereco-form__row endereco-form__row--2">
          {primeiroPrefixo}
          {campoCep}
        </div>
      ) : (
        campoCep
      )}

      {showComplemento ? (
        <>
          {campo('logradouro', 'Logradouro', { placeholder: 'Ex.: Rua das Flores' })}

          <div className="endereco-form__row endereco-form__row--2">
            {campo('numero', 'Número', { placeholder: 'Ex.: 120', maxLength: 10 })}
            {campo('complemento', 'Complemento', { placeholder: 'Apto, bloco', required: false })}
          </div>
        </>
      ) : (
        <div className="endereco-form__row endereco-form__row--2">
          {campo('logradouro', 'Logradouro', { placeholder: 'Ex.: Rua das Flores' })}
          {campo('numero', 'Número', { placeholder: 'Ex.: 210', maxLength: 10 })}
        </div>
      )}

      <div className="endereco-form__row endereco-form__row--3">
        {campo('bairro', 'Bairro', { placeholder: 'Ex.: Centro' })}
        {campo('cidade', 'Cidade', { placeholder: 'Ex.: Salvador' })}
        <FormField label="Estado" id={id('estado')} required error={errors.estado}>
          <Select id={id('estado')} value={value.estado} onChange={alterar('estado')} invalid={!!errors.estado}>
            <option value="">UF</option>
            {ESTADOS.map((uf) => (
              <option key={uf} value={uf}>{uf}</option>
            ))}
          </Select>
        </FormField>
      </div>
    </div>
  );
}
