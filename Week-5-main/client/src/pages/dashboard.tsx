import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Task } from '@shared/schema';
import { TaskModal } from '@/components/TaskModal';
import { DeleteModal } from '@/components/DeleteModal';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

type FilterType = 'all' | 'pending' | 'completed';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['/api/tasks', currentUser?.uid],
    enabled: !!currentUser,
    queryFn: async () => {
      const token = await currentUser?.getIdToken();
      const response = await fetch('/api/tasks', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (task: Partial<Task>) => {
      const token = await currentUser?.getIdToken();
      const response = await apiRequest('POST', '/api/tasks', {
        data: task,
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', currentUser?.uid] });
      setShowTaskModal(false);
      setEditingTask(null);
      toast({
        title: "Success",
        description: "Task created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: async (task: Partial<Task>) => {
      const token = await currentUser?.getIdToken();
      const response = await apiRequest('PUT', `/api/tasks/${task.id}`, {
        data: task,
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', currentUser?.uid] });
      setShowTaskModal(false);
      setEditingTask(null);
      toast({
        title: "Success",
        description: "Task updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const token = await currentUser?.getIdToken();
      await apiRequest('DELETE', `/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', currentUser?.uid] });
      setShowDeleteModal(false);
      setDeletingTask(null);
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleTaskSubmit = async (task: Partial<Task>) => {
    if (editingTask) {
      await updateTaskMutation.mutateAsync(task);
    } else {
      await createTaskMutation.mutateAsync(task);
    }
  };

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await updateTaskMutation.mutateAsync({
      ...task,
      status: newStatus,
    });
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = (task: Task) => {
    setDeletingTask(task);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingTask) {
      await deleteTaskMutation.mutateAsync(deletingTask.id);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (activeFilter === 'all') return true;
    return task.status === activeFilter;
  });

  const taskCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  const completionRate = tasks.length > 0 ? Math.round((taskCounts.completed / tasks.length) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-spinner fa-spin text-primary text-xl"></i>
          </div>
          <p className="text-gray-600 font-medium">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
                <i className="fas fa-tasks text-white text-sm"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900">TaskFlow</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-gray-600 text-sm"></i>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {currentUser?.email}
                </span>
              </div>
              
              <Button variant="ghost" size="sm" onClick={logout}>
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
                
                <div className="space-y-2">
                  <button 
                    className={`w-full text-left px-3 py-2 rounded-lg font-medium flex items-center justify-between ${
                      activeFilter === 'all' ? 'bg-primary/10 text-primary' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => setActiveFilter('all')}
                  >
                    <span>
                      <i className="fas fa-list mr-2"></i>
                      All Tasks
                    </span>
                    <Badge variant={activeFilter === 'all' ? 'default' : 'secondary'}>
                      {taskCounts.all}
                    </Badge>
                  </button>
                  
                  <button 
                    className={`w-full text-left px-3 py-2 rounded-lg font-medium flex items-center justify-between ${
                      activeFilter === 'pending' ? 'bg-primary/10 text-primary' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => setActiveFilter('pending')}
                  >
                    <span>
                      <i className="fas fa-clock mr-2 text-amber-500"></i>
                      Pending
                    </span>
                    <Badge variant={activeFilter === 'pending' ? 'default' : 'secondary'}>
                      {taskCounts.pending}
                    </Badge>
                  </button>
                  
                  <button 
                    className={`w-full text-left px-3 py-2 rounded-lg font-medium flex items-center justify-between ${
                      activeFilter === 'completed' ? 'bg-primary/10 text-primary' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => setActiveFilter('completed')}
                  >
                    <span>
                      <i className="fas fa-check-circle mr-2 text-emerald-500"></i>
                      Completed
                    </span>
                    <Badge variant={activeFilter === 'completed' ? 'default' : 'secondary'}>
                      {taskCounts.completed}
                    </Badge>
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="mt-8">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Quick Stats</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Completion Rate</span>
                      <span className="text-sm font-medium text-gray-900">{completionRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-emerald-500 h-2 rounded-full transition-all" 
                        style={{ width: `${completionRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 sm:mb-0">My Tasks</h2>
              <Button onClick={() => setShowTaskModal(true)}>
                <i className="fas fa-plus mr-2"></i>
                Add New Task
              </Button>
            </div>

            {/* Task List */}
            <div className="space-y-4">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-tasks text-gray-400 text-3xl"></i>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                  <p className="text-gray-500 mb-6">
                    {activeFilter === 'all' 
                      ? "Get started by creating your first task"
                      : `No ${activeFilter} tasks at the moment`
                    }
                  </p>
                  <Button onClick={() => setShowTaskModal(true)}>
                    <i className="fas fa-plus mr-2"></i>
                    Add Your First Task
                  </Button>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <Card key={task.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                          <button 
                            className={`mt-1 w-5 h-5 border-2 rounded flex items-center justify-center ${
                              task.status === 'completed' 
                                ? 'bg-emerald-500 border-emerald-500' 
                                : 'border-gray-300 hover:border-primary'
                            }`}
                            onClick={() => handleToggleStatus(task)}
                          >
                            {task.status === 'completed' && (
                              <i className="fas fa-check text-white text-xs"></i>
                            )}
                          </button>
                          
                          <div className="flex-1">
                            <h3 className={`text-lg font-semibold mb-2 ${
                              task.status === 'completed' 
                                ? 'text-gray-600 line-through' 
                                : 'text-gray-900'
                            }`}>
                              {task.title}
                            </h3>
                            
                            {task.description && (
                              <p className={`mb-3 ${
                                task.status === 'completed' ? 'text-gray-500' : 'text-gray-600'
                              }`}>
                                {task.description}
                              </p>
                            )}
                            
                            <div className="flex items-center space-x-4 text-sm">
                              <Badge variant={task.status === 'completed' ? 'default' : 'secondary'}>
                                <i className={`mr-1 ${
                                  task.status === 'completed' 
                                    ? 'fas fa-check-circle' 
                                    : 'fas fa-clock'
                                }`}></i>
                                {task.status === 'completed' ? 'Completed' : 'Pending'}
                              </Badge>
                              
                              <span className="text-gray-500 flex items-center">
                                <i className="fas fa-calendar mr-1"></i>
                                Due: {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                              
                              <span className="text-gray-400 flex items-center">
                                <i className="fas fa-clock mr-1"></i>
                                Created: {new Date(task.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditTask(task)}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTask(task)}
                          >
                            <i className="fas fa-trash text-red-500"></i>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingTask(null);
        }}
        onConfirm={handleConfirmDelete}
        isLoading={deleteTaskMutation.isPending}
      />
    </div>
  );
}
