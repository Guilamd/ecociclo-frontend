const INICIO_POR_PERFIL = {
  DOADOR: '/dashboard',
  COLETOR: '/dashboard-coletor',
  ADMINISTRADOR: '/admin-dashboard',
};

export function inicioDoPerfil(perfil) {
  return INICIO_POR_PERFIL[String(perfil ?? '').toUpperCase()] ?? '/login';
}
