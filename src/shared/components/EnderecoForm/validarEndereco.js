export const ENDERECO_VAZIO = {
  nome: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: '',
};

export const ESTADOS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

const temNumero = (texto) => /\d/.test(texto);

export function validarEndereco(endereco, opcoes = {}) {
  const { exigirNome = true } = opcoes;
  const erros = {};
  const { nome, cep, logradouro, numero, bairro, cidade, estado } = endereco;

  if (exigirNome && !nome.trim()) erros.nome = 'Informe um nome para o endereço.';

  if (!cep.trim()) erros.cep = 'Informe o CEP.';
  else if (cep.replace(/\D/g, '').length !== 8) erros.cep = 'CEP inválido.';

  if (!logradouro.trim()) erros.logradouro = 'Informe o logradouro.';

  if (!numero.trim()) erros.numero = 'Informe o número.';
  else if (!temNumero(numero) && numero.trim().toUpperCase() !== 'S/N') erros.numero = 'Número inválido.';

  if (!bairro.trim()) erros.bairro = 'Informe o bairro.';
  else if (temNumero(bairro)) erros.bairro = 'O bairro não pode ter números.';

  if (!cidade.trim()) erros.cidade = 'Informe a cidade.';
  else if (temNumero(cidade)) erros.cidade = 'A cidade não pode ter números.';

  if (!ESTADOS.includes(estado)) erros.estado = 'Selecione o estado.';

  return erros;
}
