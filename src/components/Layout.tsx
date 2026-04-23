import type { ElementType, ReactNode } from 'react';
import { LayoutDashboard, TrendingUp, PieChart, ShieldCheck, Settings, LogOut } from 'lucide-react';
// test
interface SidebarItemProps {
  icon: ElementType;
  label: string;
  active?: boolean;
}

const SidebarItem = ({ icon: Icon, label, active = false }: SidebarItemProps) => (
  <div className={`sidebar-item ${active ? 'active' : ''}`}>
    <Icon size={20} />
    <span>{label}</span>
  </div>
);

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-box">
            <TrendingUp size={24} color="#3b82f6" />
          </div>
          <h1>TradeHub</h1>
        </div>
        
        <nav className="sidebar-nav">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active />
          <SidebarItem icon={PieChart} label="Analytics" />
          <SidebarItem icon={ShieldCheck} label="Admin" />
          <SidebarItem icon={Settings} label="Settings" />
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">PS</div>
            <div className="user-info">
              <p className="user-name">Pritam Sharma</p>
              <p className="user-role">Administrator</p>
            </div>
          </div>
          <button className="logout-btn">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <div className="search-bar glass">
            <input type="text" placeholder="Search markets, news, analytics..." />
          </div>
          <div className="market-status">
            <div className="status-dot"></div>
            <span>Market Open</span>
          </div>
        </header>
        <div className="content-inner">{children}</div>
      </main>

      <style>{`
        .layout-container {
          display: flex;
          min-height: 100vh;
        }

        .sidebar {
          width: var(--sidebar-width);
          background-color: var(--bg-secondary);
          border-right: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          padding: 24px 0;
          position: fixed;
          height: 100vh;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 24px 32px;
        }

        .logo-box {
          width: 40px;
          height: 40px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-header h1 {
          font-size: 1.25rem;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 0 12px;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 8px;
          color: var(--text-secondary);
          transition: all 0.2s;
          font-weight: 500;
        }

        .sidebar-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }

        .sidebar-item.active {
          background: var(--accent-primary);
          color: white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .sidebar-footer {
          margin-top: auto;
          padding: 24px 16px 0;
          border-top: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1px solid var(--glass-border);
        }

        .user-info p {
          font-size: 0.8rem;
        }

        .user-name {
          font-weight: 600;
        }

        .user-role {
          color: var(--text-secondary);
          font-size: 0.7rem !important;
        }

        .logout-btn {
          color: var(--text-secondary);
          padding: 6px;
          border-radius: 6px;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          color: var(--accent-danger);
        }

        .main-content {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: 24px 32px;
        }

        .main-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 32px;
        }

        .search-bar {
          width: 400px;
          padding: 10px 16px;
        }

        .search-bar input {
          background: none;
          border: none;
          color: white;
          width: 100%;
          outline: none;
        }

        .market-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--accent-success);
          box-shadow: 0 0 8px var(--accent-success);
        }
      `}</style>
    </div>
  );
};

export default Layout;
