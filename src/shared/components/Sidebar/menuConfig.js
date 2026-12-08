import { Home, Truck, BookOpen, Gift, Clock, User, UserCheck, Users } from 'lucide-react';

export const MENU_POR_PERFIL = {
  DOADOR: [
    { label: 'Início', to: '/dashboard', icon: Home },
    { label: 'Agendar coleta', to: '/agendar-doacao', icon: Truck },
    { label: 'Guia prático', to: '/guia', icon: BookOpen },
    {
      label: 'Recompensas',
      icon: Gift,
      children: [
        { label: 'Disponíveis', to: '/recompensas' },
        { label: 'Minhas recompensas', to: '/minhas-recompensas', match: ['/detalhes-recompensas'] },
      ],
    },
    { label: 'Histórico', to: '/historico', match: ['/detalhes-coleta', '/minhas-doacoes', '/avaliar-coletor'], icon: Clock },
    { label: 'Perfil', to: '/perfil', match: ['/editar-perfil', '/meus-enderecos', '/novo-endereco'], icon: User },
  ],
  COLETOR: [
    { label: 'Início', to: '/dashboard-coletor', icon: Home },
    { label: 'Coletas disponíveis', to: '/coletas-disponiveis', icon: Truck },
    { label: 'Guia prático', to: '/guia', icon: BookOpen },
    { label: 'Histórico', to: '/minhas-coletas', match: ['/detalhes-coleta', '/visualizar-rota'], icon: Clock },
    { label: 'Perfil', to: '/perfil', match: ['/editar-perfil', '/meus-enderecos', '/novo-endereco', '/minhas-avaliacoes'], icon: User },
  ],
  ADMINISTRADOR: [
    { label: 'Início', to: '/admin-dashboard', icon: Home },
    { label: 'Recompensas', to: '/gerenciar-recompensa', match: ['/recompensas-retirada'], icon: Gift },
    { label: 'Associações', to: '/gerenciar-associacao', icon: Users },
    { label: 'Validar coletores', to: '/validar-coletores', icon: UserCheck },
    { label: 'Perfil', to: '/perfil', match: ['/editar-perfil', '/meus-enderecos', '/novo-endereco'], icon: User },
  ],
};

export function estaAtivo(item, pathname) {
  return [item.to, ...(item.match ?? [])].includes(pathname);
}
