const TIPOS_FOTO = ['image/png', 'image/jpeg'];
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

const inteiro = (valor) => /^\d+$/.test(String(valor).trim());

export function validarRecompensa(form) {
  const erros = {};

  if (!form.nome.trim()) erros.nome = 'Informe o nome da recompensa.';
  if (!form.descricao.trim()) erros.descricao = 'Informe a descrição.';

  if (!inteiro(form.custoPontos) || Number(form.custoPontos) <= 0) {
    erros.custoPontos = 'Informe um número inteiro maior que zero.';
  }

  if (!inteiro(form.quantidade)) {
    erros.quantidade = 'Informe um número inteiro, 0 ou mais.';
  }

  return erros;
}

export function validarFoto(arquivo) {
  if (!TIPOS_FOTO.includes(arquivo.type)) return 'A foto precisa ser PNG ou JPG.';
  if (arquivo.size > TAMANHO_MAXIMO_FOTO) return 'A foto pode ter no máximo 5 MB.';
  return null;
}
