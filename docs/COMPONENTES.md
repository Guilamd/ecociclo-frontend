# Componentes base

Componentes do Figma prontos para usar. **Antes de criar um componente ou uma cor nova, veja se já existe aqui.**

```jsx
// De dentro de src/modules/<modulo>/pages/
import { AppLayout, PageHeader, Button } from '../../../shared/components';
```

Ícones: sempre do `lucide-react` (nada de emoji). Ex.: `import { Plus } from 'lucide-react'`.

---

## Cores e estilos

Ficam em [`src/shared/styles/tokens.css`](../src/shared/styles/tokens.css). Use as variáveis, nunca cores soltas:

```css
.meu-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  color: var(--color-text);
}
```

| Variável | Uso |
|---|---|
| `--color-primary` / `--color-primary-hover` | Botões e destaques verdes |
| `--color-primary-strong` | Texto verde (links, eyebrow) |
| `--color-primary-soft` | Fundo verde claro |
| `--color-bg` / `--color-surface` | Fundo da página / fundo dos cards |
| `--color-text` / `--color-text-muted` | Texto principal / secundário |
| `--color-success`, `--color-warning`, `--color-danger`, `--color-info` (+ `-soft`) | Feedback e status |
| `--space-1` … `--space-6` | 4, 8, 12, 16, 24, 32 px |
| `--radius-sm` / `-md` / `-lg` | 8, 12, 16 px |

---

## AppLayout — estrutura da tela

Toda tela interna fica dentro dele. Já inclui o menu lateral certo para o perfil e o botão Sair.

```jsx
export default function Historico() {
  return (
    <AppLayout>
      <PageHeader ... />
      {/* conteúdo */}
    </AppLayout>
  );
}
```

Os itens do menu ficam em [`Sidebar/menuConfig.js`](../src/shared/components/Sidebar/menuConfig.js). Se sua tela for uma subpágina (ex.: `/detalhes-coleta`), adicione a rota no `match` do item que deve ficar ativo.

## PageHeader — topo da tela

```jsx
<PageHeader
  eyebrow="Coletas"
  title="Histórico de coletas"
  subtitle="Acompanhe o que já foi aceito, concluído ou cancelado."
  actions={
    <>
      <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>Atualizar</Button>
      <Button icon={<Plus size={16} />} onClick={() => navigate('/agendar-doacao')}>Nova coleta</Button>
    </>
  }
/>
```

## StatCard — cards de número

`tone`: `green`, `blue`, `purple`, `yellow`, `teal`, `red`. `highlight` deixa o card todo colorido.

```jsx
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
  <StatCard icon={<Leaf size={20} />} value={200} label="Pontos" tone="purple" />
  <StatCard icon={<Package size={20} />} value={2} label="Concluídas" tone="green" />
  <StatCard icon={<Package size={20} />} value={3} label="Retiradas pendentes" tone="yellow" highlight />
</div>
```

## Button

`variant`: `primary` (padrão), `secondary`, `danger`, `ghost`. `loading` desabilita e mostra o ícone girando.

```jsx
<Button onClick={salvar} loading={salvando}>Salvar</Button>
<Button variant="secondary" onClick={() => navigate(-1)}>Voltar</Button>
<Button variant="danger" icon={<Trash2 size={16} />}>Excluir</Button>
<Button type="submit">Criar conta</Button>
```

## FormField + Input / Select / Textarea

O `id` do `FormField` tem que ser igual ao do campo. Quando tem `error`, a dica some e o erro aparece em vermelho.

```jsx
<FormField label="CPF" id="cpf" required error={erros.cpf}>
  <Input id="cpf" placeholder="000.000.000-00" value={cpf} onChange={...} invalid={!!erros.cpf} />
</FormField>

<FormField label="CEP" id="cep" required hint="Usado para localizar o endereço.">
  <Input id="cep" icon={<MapPin size={16} />} placeholder="00000-000" />
</FormField>

<FormField label="Peso estimado" id="peso" required>
  <Input id="peso" type="number" suffix="kg" placeholder="Ex.: 2,5" />
</FormField>

<FormField label="Estado" id="uf" required>
  <Select id="uf">
    <option value="">UF</option>
    <option value="BA">BA</option>
  </Select>
</FormField>

<FormField label="Descrição" id="descricao" required>
  <Textarea id="descricao" placeholder="Descreva a recompensa" />
</FormField>
```

## EnderecoForm — formulário de endereço

Campos do Figma (nome, CEP, logradouro, número, complemento, bairro, cidade e UF). Ao completar o CEP, busca no ViaCEP e preenche o endereço. Use no Cadastro, em Gerenciar endereços e no Agendar coleta.

A tela guarda o estado e valida no envio com `validarEndereco`, que devolve os erros por campo.

```jsx
import { EnderecoForm, ENDERECO_VAZIO, validarEndereco } from '../../../shared/components';

const [endereco, setEndereco] = useState(ENDERECO_VAZIO);
const [erros, setErros] = useState({});

const salvar = async () => {
  const novosErros = validarEndereco(endereco);
  setErros(novosErros);
  if (Object.keys(novosErros).length > 0) return;
  await api.post('/api/enderecos', { ...endereco, usuarioId: user.id });
};

<EnderecoForm value={endereco} onChange={setEndereco} errors={erros} />
```

Se a tela tiver dois formulários de endereço ao mesmo tempo, passe `idPrefix` diferente em cada um.

Regras de validação: todos os campos são obrigatórios menos o complemento; CEP com 8 dígitos; bairro e cidade sem números; número com pelo menos um dígito ou `S/N`.

## Modal — formulários em janela

Fecha no ✕, no Esc e clicando fora. `size`: `sm`, `md` (padrão), `lg`.

```jsx
const [aberto, setAberto] = useState(false);

<Modal
  open={aberto}
  onClose={() => setAberto(false)}
  title="Cadastrar recompensa"
  subtitle="Campos com * são obrigatórios."
  footer={
    <>
      <Button variant="secondary" onClick={() => setAberto(false)}>Cancelar</Button>
      <Button onClick={salvar} loading={salvando}>Cadastrar recompensa</Button>
    </>
  }
>
  {/* FormFields aqui */}
</Modal>
```

## ConfirmDialog — "Tem certeza?"

```jsx
<ConfirmDialog
  open={!!itemParaExcluir}
  title="Excluir recompensa"
  message={<>Tem certeza que deseja excluir a recompensa <strong>{itemParaExcluir?.nome}</strong>?</>}
  confirmLabel="Sim, excluir"
  onConfirm={excluir}
  onCancel={() => setItemParaExcluir(null)}
  loading={excluindo}
/>
```

## StatusBadge — etiquetas de status

Aceita direto o status que vem do back-end.

| `status` | Texto | Cor |
|---|---|---|
| `PENDENTE` | Pendente | azul |
| `CONFIRMADO` | Em andamento | amarelo |
| `CONCLUIDO` | Coletada | verde |
| `CANCELADO` | Cancelada | vermelho |
| `DISPONIVEL` | Disponível | verde |
| `SEM_ESTOQUE` | Sem estoque | amarelo |
| `HOJE` | Hoje | amarelo |
| `EM_BREVE` | Em breve | cinza |

```jsx
<StatusBadge status={coleta.status} />
<StatusBadge status="CONCLUIDO">Retirada</StatusBadge>  {/* troca o texto, mantém a cor */}
```

## DataTable — tabelas

```jsx
const colunas = [
  { key: 'material', header: 'Material' },
  { key: 'data', header: 'Data', render: (c) => new Date(c.data).toLocaleDateString('pt-BR') },
  { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
];

<DataTable columns={colunas} rows={coletas} itemLabel="coletas" emptyMessage="Nenhuma coleta ainda." />
```

## Tabs — abas

```jsx
const [aba, setAba] = useState('catalogo');

<Tabs
  tabs={[
    { id: 'catalogo', label: 'Catálogo', count: recompensas.length },
    { id: 'retirada', label: 'Para retirada', count: pendentes.length },
  ]}
  active={aba}
  onChange={setAba}
/>
{aba === 'catalogo' && <Catalogo />}
```

## EmptyState — lista vazia

```jsx
<EmptyState
  icon={<Building2 size={24} />}
  title="Nenhuma associação cadastrada"
  description="Cadastre a primeira associação para acompanhar cooperativas e seus coletores aqui."
  action={<Button icon={<Plus size={16} />} onClick={abrirModal}>Cadastrar associação</Button>}
/>
```

## Loading — carregando

Padrão para todas as telas (MEL-013). Sempre "Carregando {o quê}...".

```jsx
if (carregando) return <AppLayout><Loading what="recompensas" /></AppLayout>;
```

---

## Testes

Os testes dos componentes ficam em `src/shared/components/__tests__/`. Rode com:

```bash
npm test          # uma vez
npm run test:watch  # fica rodando enquanto você edita
```
