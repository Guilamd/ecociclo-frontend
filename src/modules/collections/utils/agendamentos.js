export function montarEndereco(endereco) {
  if (!endereco) return { completo: "Endereço não informado" };

  const rua = [endereco.logradouro, endereco.numero].filter(Boolean).join(", ");
  const cidade = [endereco.cidade, endereco.estado].filter(Boolean).join("/");
  const completo = [rua, endereco.bairro, cidade].filter(Boolean).join(" - ");

  return { ...endereco, completo: completo || "Endereço não informado" };
}

export function mensagemDeErro(erro, padrao) {
  return erro?.response?.data?.message || erro?.response?.data?.error || padrao;
}

export async function buscarPorIds(ids, buscar) {
  const mapa = new Map();
  await Promise.all(
    ids.map(async (id) => {
      try {
        mapa.set(id, await buscar(id));
      } catch {
        mapa.set(id, null);
      }
    })
  );
  return mapa;
}
