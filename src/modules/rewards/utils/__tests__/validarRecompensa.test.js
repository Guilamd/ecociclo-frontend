import { validarFoto, validarRecompensa } from '../validarRecompensa';

const valida = {
  nome: 'Garrafa térmica',
  descricao: 'Garrafa de inox',
  custoPontos: '500',
  quantidade: '10',
};

describe('validarRecompensa', () => {
  it('não retorna erros para uma recompensa válida', () => {
    expect(validarRecompensa(valida)).toEqual({});
  });

  it('exige nome e descrição', () => {
    const erros = validarRecompensa({ ...valida, nome: ' ', descricao: '' });
    expect(erros.nome).toBe('Informe o nome da recompensa.');
    expect(erros.descricao).toBe('Informe a descrição.');
  });

  it.each(['0', '-5', '2.5', 'abc', ''])('recusa pontos "%s"', (custoPontos) => {
    expect(validarRecompensa({ ...valida, custoPontos }).custoPontos).toBe(
      'Informe um número inteiro maior que zero.'
    );
  });

  it('aceita estoque 0', () => {
    expect(validarRecompensa({ ...valida, quantidade: '0' }).quantidade).toBeUndefined();
  });

  it.each(['-1', '1.5', ''])('recusa estoque "%s"', (quantidade) => {
    expect(validarRecompensa({ ...valida, quantidade }).quantidade).toBe(
      'Informe um número inteiro, 0 ou mais.'
    );
  });
});

describe('validarFoto', () => {
  const arquivo = (type, size) => ({ type, size });

  it('aceita PNG e JPG até 5 MB', () => {
    expect(validarFoto(arquivo('image/png', 1024))).toBeNull();
    expect(validarFoto(arquivo('image/jpeg', 5 * 1024 * 1024))).toBeNull();
  });

  it('recusa outros formatos', () => {
    expect(validarFoto(arquivo('image/gif', 1024))).toBe('A foto precisa ser PNG ou JPG.');
  });

  it('recusa acima de 5 MB', () => {
    expect(validarFoto(arquivo('image/png', 5 * 1024 * 1024 + 1))).toBe(
      'A foto pode ter no máximo 5 MB.'
    );
  });
});
