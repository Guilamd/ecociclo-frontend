import { Sidebar } from '../Sidebar/Sidebar';
import './AppLayout.css';

export function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-layout__content">{children}</main>
    </div>
  );
}
