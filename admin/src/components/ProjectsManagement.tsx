import React from 'react';
import { FaPlus, FaEdit, FaTrash, FaArrowUp, FaArrowDown, FaExternalLinkAlt } from 'react-icons/fa';
import Modal from './Modal';
import ProjectForm from './ProjectForm';
import type { Project } from '../services/api';

interface ProjectsManagementProps {
  projects: Project[];
  loading: boolean;
  error: string;
  searchProjects: string;
  setSearchProjects: (value: string) => void;
  openAddModal: () => void;
  openEditModal: (project: Project) => void;
  handleDeleteProject: (id: number) => void;
  isModalOpen: boolean;
  closeModal: () => void;
  editingProject: Project | null;
  handleSaveProject: (project: Project) => void;
  handleTogglePublished: (project: Project) => void;
  handleMoveProject: (id: number, direction: -1 | 1) => void;
}

const SITE_URL = 'https://nayanray.com';

const ProjectsManagement: React.FC<ProjectsManagementProps> = ({
  projects,
  loading,
  error,
  searchProjects,
  setSearchProjects,
  openAddModal,
  openEditModal,
  handleDeleteProject,
  isModalOpen,
  closeModal,
  editingProject,
  handleSaveProject,
  handleTogglePublished,
  handleMoveProject,
}) => {
  const query = searchProjects.toLowerCase();
  const visible = projects.filter(
    (p) => p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
  );
  // Moving only makes sense against the full list, so it's off while searching.
  const canMove = !query && !loading;
  const hiddenCount = projects.filter((p) => p.published === false).length;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Projects</h2>
        <button
          onClick={openAddModal}
          className="bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 shadow-glow flex items-center space-x-2 transition-colors"
        >
          <FaPlus />
          <span>Add Project</span>
        </button>
      </div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search projects..."
          value={searchProjects}
          onChange={(e) => setSearchProjects(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
        />
      </div>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
        The site shows published projects in this order. Use the arrows to move one, and Hide to take one off the site without deleting it.
        {hiddenCount > 0 && ` ${hiddenCount} hidden.`}
      </p>
      {loading && <p className="text-gray-600 dark:text-gray-300">Loading...</p>}
      {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Featured
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                On site
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Order
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {visible.map((project, index) => {
              const published = project.published !== false;
              return (
              <tr key={project.id} className={published ? '' : 'opacity-60'}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {project.title}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                  {project.category}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                  {project.featured ? 'Yes' : 'No'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleTogglePublished(project)}
                    disabled={loading}
                    title={published ? 'Take this project off the site' : 'Show this project on the site'}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      published
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/10 dark:text-gray-300'
                    }`}
                  >
                    {published ? 'Published' : 'Hidden'}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMoveProject(project.id!, -1)}
                      disabled={!canMove || index === 0}
                      aria-label={`Move ${project.title} up`}
                      className="rounded-md p-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-300 dark:hover:bg-white/10"
                    >
                      <FaArrowUp size={12} />
                    </button>
                    <button
                      onClick={() => handleMoveProject(project.id!, 1)}
                      disabled={!canMove || index === visible.length - 1}
                      aria-label={`Move ${project.title} down`}
                      className="rounded-md p-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-300 dark:hover:bg-white/10"
                    >
                      <FaArrowDown size={12} />
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => openEditModal(project)}
                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4 flex items-center space-x-1"
                  >
                    <FaEdit />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project.id!)}
                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 flex items-center space-x-1"
                  >
                    <FaTrash />
                    <span>Delete</span>
                  </button>
                  {published && (
                    <a
                      href={`${SITE_URL}/projects/${project.slug || project.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center space-x-1 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                    >
                      <FaExternalLinkAlt size={11} />
                      <span>View on site</span>
                    </a>
                  )}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingProject ? 'Edit Project' : 'Add Project'}>
        <ProjectForm
          key={editingProject?.id ?? 'new'}
          initialData={editingProject || undefined}
          onSubmit={handleSaveProject}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  );
};

export default ProjectsManagement;
