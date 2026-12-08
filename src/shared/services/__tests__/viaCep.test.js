import { buscarCep } from '../viaCep';

describe('buscarCep', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('retorna o endereço do CEP', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        logradouro: 'Rua das Flores',
        bairro: 'Centro',
        localidade: 'Irecê',
        uf: 'BA',
      }),
    });

    const endereco = await buscarCep('44900-000');

    expect(fetch).toHaveBeenCalledWith('https://viacep.com.br/ws/44900000/json/');
    expect(endereco).toEqual({
      logradouro: 'Rua das Flores',
      bairro: 'Centro',
      cidade: 'Irecê',
      estado: 'BA',
    });
  });

  it('retorna null quando o CEP não existe', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ erro: true }),
    });

    expect(await buscarCep('00000000')).toBeNull();
  });

  it('retorna null sem chamar a API quando o CEP não tem 8 dígitos', async () => {
    vi.spyOn(globalThis, 'fetch');

    expect(await buscarCep('1234')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('lança erro quando a API falha', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false });

    await expect(buscarCep('44900000')).rejects.toThrow();
  });
});
