import { Sidebar } from '../Sidebar/Sidebar';
import './AppLayout.css';

export function AppLayout({ children, fullWidth = false }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className={`app-layout__content${fullWidth ? ' app-layout__content--full-width' : ''}`}>
        {children}
      </main>
    </div>
  );
}
