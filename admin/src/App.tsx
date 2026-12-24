import { useState, useEffect, useRef, useCallback } from 'react';
import Login from './components/Login';
import { projectsAPI, blogAPI, servicesAPI, contactsAPI, proposalsAPI, usersAPI, getErrorMessage, authAPI, setOnAuthError, setAuthToken } from './services/api';
import type { Project, BlogPost, Service, ContactMessage, Proposal, ProposalStatus, User, AuthUser } from './services/api';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ProjectsManagement from './components/ProjectsManagement';
import BlogManagement from './components/BlogManagement';
import ServicesManagement from './components/ServicesManagement';
import ContactsManagement from './components/ContactsManagement';
import ProposalsManagement from './components/ProposalsManagement';
import UsersManagement from './components/UsersManagement';
import LicensesManagement from './components/LicensesManagement';
import SiteSettings from './components/SiteSettings';
import PortfolioContent from './components/PortfolioContent';
import MediaLibrary from './components/MediaLibrary';

const TAB_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  blog: 'Blog Posts',
  services: 'Services',
  contacts: 'Contact Messages',
  proposals: 'Proposals',
  licenses: 'Licenses',
  users: 'Users',
  settings: 'Site settings',
  content: 'Portfolio content',
  media: 'Media library',
};

/* Idle timeout — auto-logout after 15 minutes of inactivity.
 * The JWT cookie lives 24h, but we don't want an unlocked laptop
 * to give an attacker 24h of access. This resets the timer on any
 * user activity (mouse, keyboard, scroll, touch) and logs out
 * when the timer expires. */

/* Helper: strip Sequelize-managed fields from a payload before
 * sending to the backend. These fields are auto-managed by the DB
 * and cause 'X is not allowed' errors when included in create/update
 * requests: id, createdAt, updatedAt, deletedAt */
function stripManagedFields<T>(data: T): T {
  const clean = { ...data } as Record<string, unknown>;
  delete clean.id;
  delete clean.createdAt;
  delete clean.updatedAt;
  delete clean.deletedAt;
  return clean as T;
}
const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

function App() {
  // Auth state — no longer uses localStorage. The JWT is in an httpOnly
  // cookie. On mount, we call /auth/me to check if the cookie is valid
  // and populate the user object. If it fails, we show the login screen.
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = checking
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    () => localStorage.getItem('admin-sidebar-collapsed') === '1'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('admin-sidebar-collapsed', sidebarCollapsed ? '1' : '0');
  }, [sidebarCollapsed]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [viewingContact, setViewingContact] = useState<ContactMessage | null>(null);
  const [viewingProposal, setViewingProposal] = useState<Proposal | null>(null);
  const [searchProjects, setSearchProjects] = useState('');
  const [searchBlog, setSearchBlog] = useState('');
  const [searchServices, setSearchServices] = useState('');
  const [searchContacts, setSearchContacts] = useState('');
  const [searchProposals, setSearchProposals] = useState('');
  const [searchUsers, setSearchUsers] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Idle timeout refs
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Prevents double-logout race when idle timer fires + user clicks logout
  const isLoggingOutRef = useRef(false);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const handleLogout = useCallback(async (reason?: 'manual' | 'idle' | 'expired') => {
    // Prevent double-logout — if already logging out, bail.
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    clearIdleTimer();

    // Clear the in-memory token (cross-origin fallback)
    setAuthToken(null);

    // Only call the backend logout if this is a manual logout.
    // For 'idle' and 'expired', the cookie is already invalid/expired,
    // so calling /auth/logout is unnecessary (and may fail if the
    // network is down, which would hang the logout).
    if (reason === 'manual') {
      try {
        await authAPI.logout();
      } catch {
        // Ignore errors — the cookie may already be expired
      }
    }

    setIsAuthenticated(false);
    setUser(null);
    setProjects([]);
    setBlogPosts([]);
    setServices([]);
    setContacts([]);
    setProposals([]);
    setUsers([]);
    setError(reason === 'idle' ? 'You were logged out due to inactivity.' : reason === 'expired' ? 'Your session has expired. Please log in again.' : '');
    isLoggingOutRef.current = false;
  }, [clearIdleTimer]);

  // Register the auth-error callback so the response interceptor can
  // trigger logout without a full page reload (which loses React state).
  useEffect(() => {
    setOnAuthError(() => handleLogout('expired'));
    return () => setOnAuthError(null);
  }, [handleLogout]);

  // Reset the idle timer on any user activity
  const resetIdleTimer = useCallback(() => {
    clearIdleTimer();
    idleTimerRef.current = setTimeout(() => {
      handleLogout('idle');
    }, IDLE_TIMEOUT_MS);
  }, [clearIdleTimer, handleLogout]);

  // Check auth on mount — calls /auth/me to validate the httpOnly cookie
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { user: fetchedUser } = await authAPI.me();
        setUser(fetchedUser);
        setIsAuthenticated(true);
      } catch {
        // Not authenticated (401) or network error
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Fetch data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated]);

  // Idle timeout — set up activity listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach((evt) => {
      window.addEventListener(evt, resetIdleTimer, { passive: true });
    });

    // Start the initial timer
    resetIdleTimer();

    return () => {
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, resetIdleTimer);
      });
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [isAuthenticated, resetIdleTimer]);

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    try {
      const [projectsData, blogData, servicesData, contactsData, proposalsData, usersData] = await Promise.all([
        projectsAPI.getAll(),
        blogAPI.getAll(),
        servicesAPI.getAll(),
        contactsAPI.getAll(),
        proposalsAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setProjects(projectsData);
      setBlogPosts(blogData);
      setServices(servicesData);
      setContacts(contactsData);
      setProposals(proposalsData);
      setUsers(usersData);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch data'));
    } finally {
      setLoading(false);
    }
  };

  // handleLogin no longer takes a token — the backend set the httpOnly
  // cookie. We just need the user object.
  const handleLogin = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setIsAuthenticated(true);
  };

  const openAddModal = (type: string) => {
    if (type === 'project') setEditingProject(null);
    if (type === 'blog') setEditingBlogPost(null);
    if (type === 'service') setEditingService(null);
    if (type === 'user') setEditingUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (type: string, item: any) => {
    if (type === 'project') setEditingProject(item);
    if (type === 'blog') setEditingBlogPost(item);
    if (type === 'service') setEditingService(item);
    if (type === 'contact') {
      setViewingContact(item);
      // Opening a message counts as reading it.
      if (item && !item.isRead) handleSetContactRead(item, true);
    }
    if (type === 'proposal') setViewingProposal(item);
    if (type === 'user') setEditingUser(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
    setEditingBlogPost(null);
    setEditingService(null);
    setViewingContact(null);
    setViewingProposal(null);
    setEditingUser(null);
  };

  const handleSaveProject = async (project: Project) => {
    setLoading(true);
    setError('');
    try {
      let savedProject: Project;
      // Strip Sequelize-managed fields (id, createdAt, updatedAt)
      const projectData = stripManagedFields(project);
      if (editingProject) {
        savedProject = await projectsAPI.update(editingProject.id!, projectData);
        setProjects(projects.map(p => p.id === editingProject.id ? savedProject : p));
      } else {
        savedProject = await projectsAPI.create(projectData);
        setProjects([...projects, savedProject]);
      }
      closeModal();
      // Optionally fetch all data in background to sync
      fetchAllData().catch(err => console.error('Failed to sync data:', err));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save project'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    setLoading(true);
    setError('');
    try {
      await projectsAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete project'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBlogPost = async (blogPost: BlogPost) => {
    setLoading(true);
    setError('');
    try {
      let savedBlogPost: BlogPost;
      const blogData = stripManagedFields(blogPost);
      if (editingBlogPost) {
        savedBlogPost = await blogAPI.update(editingBlogPost.id!, blogData);
        setBlogPosts(blogPosts.map(b => b.id === editingBlogPost.id ? savedBlogPost : b));
      } else {
        savedBlogPost = await blogAPI.create(blogData);
        setBlogPosts([...blogPosts, savedBlogPost]);
      }
      closeModal();
      // Optionally fetch all data in background to sync
      fetchAllData().catch(err => console.error('Failed to sync data:', err));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save blog post'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBlogPost = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    setLoading(true);
    setError('');
    try {
      await blogAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete blog post'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveService = async (service: Service) => {
    setLoading(true);
    setError('');
    try {
      let savedService: Service;
      const serviceData = stripManagedFields(service);
      if (editingService) {
        savedService = await servicesAPI.update(editingService.id!, serviceData);
        setServices(services.map(s => s.id === editingService.id ? savedService : s));
      } else {
        savedService = await servicesAPI.create(serviceData);
        setServices([...services, savedService]);
      }
      closeModal();
      // Optionally fetch all data in background to sync
      fetchAllData().catch(err => console.error('Failed to sync data:', err));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save service'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    setLoading(true);
    setError('');
    try {
      await servicesAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete service'));
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublished = async (project: Project) => {
    setError('');
    const published = project.published === false;
    try {
      const updated = await projectsAPI.setPublished(project.id!, published);
      setProjects((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to update the project'));
    }
  };

  // Swaps a project with its neighbour and saves the whole order, so the
  // site shows projects exactly as listed here.
  const handleMoveProject = async (id: number, direction: -1 | 1) => {
    const index = projects.findIndex((p) => p.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    const previous = projects;
    setProjects(next);
    setError('');
    try {
      setProjects(await projectsAPI.reorder(next.map((p) => p.id!)));
    } catch (err: unknown) {
      setProjects(previous);
      setError(getErrorMessage(err, 'Failed to save the project order'));
    }
  };

  const handleSetContactRead = async (contact: ContactMessage, isRead: boolean) => {
    setContacts((list) => list.map((c) => (c.id === contact.id ? { ...c, isRead } : c)));
    try {
      await contactsAPI.setRead(contact.id!, isRead);
    } catch (err: unknown) {
      setContacts((list) => list.map((c) => (c.id === contact.id ? { ...c, isRead: contact.isRead } : c)));
      setError(getErrorMessage(err, 'Failed to update the message'));
    }
  };

  const handleMarkAllRead = async () => {
    setError('');
    try {
      await contactsAPI.markAllRead();
      setContacts((list) => list.map((c) => ({ ...c, isRead: true })));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to mark messages read'));
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this contact message?')) return;
    setLoading(true);
    setError('');
    try {
      await contactsAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete contact message'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProposalStatus = async (id: number, status: ProposalStatus) => {
    setError('');
    try {
      const updated = await proposalsAPI.updateStatus(id, status);
      setProposals(proposals.map((p) => (p.id === id ? updated : p)));
      setViewingProposal((prev) => (prev && prev.id === id ? updated : prev));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to update proposal status'));
    }
  };

  const handleDeleteProposal = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this proposal?')) return;
    setLoading(true);
    setError('');
    try {
      await proposalsAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete proposal'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUser = async (user: User) => {
    setLoading(true);
    setError('');
    try {
      const userData = stripManagedFields(user);
      if (editingUser) {
        await usersAPI.update(editingUser.id!, userData);
      } else {
        await usersAPI.create(userData);
      }
      await fetchAllData();
      closeModal();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save user'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setLoading(true);
    setError('');
    try {
      await usersAPI.delete(id);
      await fetchAllData();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete user'));
    } finally {
      setLoading(false);
    }
  };

  // Show a loading spinner while checking auth status (on mount).
  // This prevents a flash of the Login screen for authenticated users
  // who reload the page.
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950">
        <div className="w-10 h-10 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} error={error} />;
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="flex">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          contactsCount={contacts.filter((c) => !c.isRead).length}
          proposalsCount={proposals.filter((p) => p.status === 'new').length}
        />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <Header
            user={user}
            onLogout={() => handleLogout('manual')}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            activeLabel={TAB_LABELS[activeTab] || 'Dashboard'}
            notifications={contacts.filter((c) => !c.isRead).length}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
              {error && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">
                  {error}
                </div>
              )}
            {activeTab === 'dashboard' && (
              <DashboardOverview
                projects={projects}
                blogPosts={blogPosts}
                services={services}
                contacts={contacts}
                proposals={proposals}
                users={users}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'projects' && (
              <ProjectsManagement
                projects={projects}
                loading={loading}
                error={error}
                searchProjects={searchProjects}
                setSearchProjects={setSearchProjects}
                openAddModal={() => openAddModal('project')}
                openEditModal={(project) => openEditModal('project', project)}
                handleDeleteProject={handleDeleteProject}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                editingProject={editingProject}
                handleSaveProject={handleSaveProject}
                handleTogglePublished={handleTogglePublished}
                handleMoveProject={handleMoveProject}
              />
            )}
            {activeTab === 'blog' && (
              <BlogManagement
                blogPosts={blogPosts}
                loading={loading}
                error={error}
                searchBlog={searchBlog}
                setSearchBlog={setSearchBlog}
                openAddModal={() => openAddModal('blog')}
                openEditModal={(post) => openEditModal('blog', post)}
                handleDeleteBlogPost={handleDeleteBlogPost}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                editingBlogPost={editingBlogPost}
                handleSaveBlogPost={handleSaveBlogPost}
              />
            )}
            {activeTab === 'services' && (
              <ServicesManagement
                services={services}
                loading={loading}
                error={error}
                searchServices={searchServices}
                setSearchServices={setSearchServices}
                openAddModal={() => openAddModal('service')}
                openEditModal={(service) => openEditModal('service', service)}
                handleDeleteService={handleDeleteService}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                editingService={editingService}
                handleSaveService={handleSaveService}
              />
            )}
            {activeTab === 'contacts' && (
              <ContactsManagement
                contacts={contacts}
                loading={loading}
                error={error}
                searchContacts={searchContacts}
                setSearchContacts={setSearchContacts}
                openEditModal={(contact) => openEditModal('contact', contact)}
                handleDeleteContact={handleDeleteContact}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                viewingContact={viewingContact}
                handleSetRead={handleSetContactRead}
                handleMarkAllRead={handleMarkAllRead}
              />
            )}
            {activeTab === 'proposals' && (
              <ProposalsManagement
                proposals={proposals}
                loading={loading}
                error={error}
                searchProposals={searchProposals}
                setSearchProposals={setSearchProposals}
                openViewModal={(proposal) => openEditModal('proposal', proposal)}
                handleDeleteProposal={handleDeleteProposal}
                handleUpdateProposalStatus={handleUpdateProposalStatus}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                viewingProposal={viewingProposal}
              />
            )}
            {activeTab === 'users' && (
              <UsersManagement
                users={users}
                loading={loading}
                error={error}
                searchUsers={searchUsers}
                setSearchUsers={setSearchUsers}
                openAddModal={() => openAddModal('user')}
                openEditModal={(user) => openEditModal('user', user)}
                handleDeleteUser={handleDeleteUser}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
                editingUser={editingUser}
                handleSaveUser={handleSaveUser}
              />
            )}
            {activeTab === 'licenses' && (
              <LicensesManagement />
            )}
            {activeTab === 'settings' && <SiteSettings />}
            {activeTab === 'content' && <PortfolioContent />}
            {activeTab === 'media' && <MediaLibrary />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
