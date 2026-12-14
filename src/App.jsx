import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // 1. Importação adicionada aqui

import { Dashboard } from './modules/dashboard/pages/Dashboard.jsx';
import { ColetorDashboard } from './modules/dashboard/pages/ColetorDashboard.jsx';
import Login from './modules/auth/pages/login.jsx';
import CriarConta from './modules/auth/pages/CriarConta.jsx';
import ProfilePage from './modules/profile/pages/ProfilePage.jsx';
import AvaliarColetor from './modules/feedback/pages/Avaliarcoletor.jsx';
import RecuperarSenha from './modules/auth/pages/RecuperarSenha.jsx';
import EditarPerfil from './modules/profile/pages/EditarPerfil.jsx';
import AlterarSenha from './modules/profile/pages/AlterarSenha.jsx';
import AgendarDoacao from './modules/collections/pages/AgendarDoacao.jsx';
import MinhasAvaliacoes from './modules/feedback/pages/MinhasAvaliacoes.jsx';
import Recompensas from './modules/rewards/pages/Recompensas.jsx';
import MinhasColetas from './modules/collections/pages/MinhasColetas.jsx';
import Historico from './modules/collections/pages/Historico.jsx';
import DetalhesColeta from './modules/collections/pages/DetalhesColeta.jsx';
import VisualizarRota from './modules/maps/pages/VisualizarRota.jsx';
import MinhasRecompensas from './modules/rewards/pages/MinhasRecompensas.jsx'
import DetalhesRecompensa from './modules/rewards/pages/DetalhesRecompensa.jsx';
import MeusEnderecos from './modules/profile/pages/MeusEnderecos.jsx';
import GerenciarRecompensa from './modules/rewards/pages/GerenciarRecompensa.jsx';
import GerenciarAssociacao from './modules/associacao/pages/GerenciarAssociacao.jsx';
import ValidarColetores from "./modules/auth/pages/ValidarColetores.jsx";
import ColetasDisponiveis from "./modules/collections/pages/ColetasDisponiveis.jsx";
import AdminDashboard from './modules/dashboard/pages/AdminDashboard.jsx';
import GuiaPratico from './modules/guia/pages/GuiaPratico.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './shared/components';

function App() {
  return (
    <BrowserRouter>
      {/* 2. Container do Toast renderizado aqui */}
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/criar-conta" element={<CriarConta />} />
        </Route>

        <Route path="/recuperar-senha" element={<RecuperarSenha />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/editar-perfil" element={<EditarPerfil />} />
          <Route path="/alterar-senha" element={<AlterarSenha />} />
          <Route path="/meus-enderecos" element={<MeusEnderecos />} />
          <Route path="/novo-endereco" element={<Navigate to="/meus-enderecos" replace />} />
        </Route>

        <Route element={<ProtectedRoute perfis={['DOADOR', 'COLETOR']} />}>
          <Route path="/guia" element={<GuiaPratico />} />
        </Route>

        <Route element={<ProtectedRoute perfis={['DOADOR']} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/agendar-doacao" element={<AgendarDoacao />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/minhas-doacoes" element={<Navigate to="/historico" replace />} />
          <Route path="/detalhes-coleta" element={<DetalhesColeta />} />
          <Route path="/recompensas" element={<Recompensas />} />
          <Route path="/minhas-recompensas" element={<MinhasRecompensas />} />
          <Route path="/detalhes-recompensas" element={<DetalhesRecompensa />} />
          <Route path="/avaliar-coletor" element={<AvaliarColetor />} />
        </Route>

        <Route element={<ProtectedRoute perfis={['COLETOR']} />}>
          <Route path="/dashboard-coletor" element={<ColetorDashboard />} />
          <Route path="/coletas-disponiveis" element={<ColetasDisponiveis />} />
          <Route path="/minhas-coletas" element={<MinhasColetas />} />
          <Route path="/visualizar-rota" element={<VisualizarRota />} />
          <Route path="/minhas-avaliacoes" element={<MinhasAvaliacoes />} />
        </Route>

        <Route element={<ProtectedRoute perfis={['ADMINISTRADOR']} />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/gerenciar-recompensa" element={<GerenciarRecompensa />} />
          <Route path="/recompensas-retirada" element={<Navigate to="/gerenciar-recompensa?aba=retirada" replace />} />
          <Route path="/gerenciar-associacao" element={<GerenciarAssociacao />} />
          <Route path="/validar-coletores" element={<ValidarColetores />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;