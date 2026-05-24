/**
 * Task Management System
 * Level 1: Basic operations (add, update, retrieve)
 * Level 2: Search and sort (by priority and creation order)
 * Level 3: Users, TTL expiration, and quota management
 * Level 4: Completion tracking and historical analysis
 */

/**
 * TaskManager Class - Levels 1, 2, 3, and 4 Implementation
 */
class TaskManager {
  constructor() {
    this.tasks = [];
    this.startIndex = 1;
    
    // Level 3: Users management
    this.users = [];
    this.userStartIndex = 1;
    
    // Level 4: Historical task archive
    this.taskHistory = [];
  }

  /**
   * Add a new task
   * @param {string} title - Task title
   * @param {number} priority - Task priority
   * @param {string} userId - User ID to assign task (optional for Level 3)
   * @param {number} ttlHours - Time to live in hours (optional for Level 3)
   * @param {string|Date} timestamp - Task creation timestamp (optional, defaults to current time)
   * @returns {Object} - The created task
   */
  addTask(title, priority, userId = null, ttlHours = null, timestamp = new Date().toISOString()) {
    // Level 3: Check if user can accept task
    if (userId) {
      const user = this.users.find(u => u.id === userId);
      if (!user) {
        throw new Error(`User ${userId} not found`);
      }
      if (user.currentTasks >= user.maxTasks) {
        throw new Error(`User ${user.name} has reached maximum task quota (${user.maxTasks})`);
      }
    }
    
    const currentTime = timestamp;
    const task = {
      id: `task_id_${this.startIndex++}`,
      title: title,
      priority: priority,
      createdAt: currentTime,
      updatedAt: currentTime,
      // Level 3 fields
      assignedTo: userId,
      status: 'active',  // 'active' or 'expired'
      ttl: ttlHours,
      expiresAt: ttlHours ? new Date(new Date(currentTime).getTime() + ttlHours * 60 * 60 * 1000).toISOString() : null
    };
    
    // Level 3: Increment user's task count
    if (userId) {
      const user = this.users.find(u => u.id === userId);
      user.currentTasks++;
    }
    
    this.tasks.push(task);
    return task;
  }

  /**
   * Update an existing task
   * @param {string} id - Task ID (e.g., 'task_id_1')
   * @param {string} title - Updated title
   * @param {number} priority - Updated priority
   * @param {string|Date} timestamp - Task update timestamp (optional, defaults to current time)
   * @returns {Object} - The updated task or null if not found
   */
  updateTask(id, title, priority, timestamp = new Date().toISOString()) {
    const taskIndex = this.tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null; // Task not found
    }
    
    // Update the existing task
    this.tasks[taskIndex].title = title;
    this.tasks[taskIndex].priority = priority;
    this.tasks[taskIndex].updatedAt = timestamp;
    // createdAt remains unchanged
    
    return this.tasks[taskIndex];
  }

  /**
   * Get a task by ID
   * @param {string} id - Task ID (e.g., 'task_id_1')
   * @returns {object} The task with id, title, priority, createdAt, and updatedAt or null if not found
   */
  getTask(id) {
    const task = this.tasks.find(task => task.id === id);
    
    if (!task) {
      return null; // Task not found
    }
    
    return {
      id: task.id,
      title: task.title,
      priority: task.priority,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };
  }

  // ==================== LEVEL 2: SEARCH AND SORT ====================

  /**
   * Search tasks by priority
   * @param {number} priority - Priority level to search for
   * @returns {Array} - Array of tasks matching the priority
   */
  searchByPriority(priority) {
    return this.tasks.filter(task => task.priority === priority);
  }

  /**
   * Sort tasks by priority
   * @param {string} order - Sort order: 'asc' for ascending, 'desc' for descending (default: 'asc')
   * @returns {Array} - Sorted array of tasks
   */
  sortByPriority(order = 'asc') {
    const sortedTasks = [...this.tasks];
    
    if (order === 'desc') {
      return sortedTasks.sort((a, b) => b.priority - a.priority);
    }
    return sortedTasks.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Sort tasks by creation date
   * @param {string} order - Sort order: 'asc' for oldest first, 'desc' for newest first (default: 'asc')
   * @returns {Array} - Sorted array of tasks
   */
  sortByCreationDate(order = 'asc') {
    const sortedTasks = [...this.tasks];
    
    if (order === 'desc') {
      return sortedTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return sortedTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  // ==================== LEVEL 3: USERS, TTL, QUOTA ====================

  /**
   * Add a new user
   * @param {string} name - User name
   * @param {number} maxTasks - Maximum number of tasks user can have (default: 5)
   * @returns {Object} - The created user
   */
  addUser(name, maxTasks = 5) {
    const user = {
      id: `user_${this.userStartIndex++}`,
      name: name,
      maxTasks: maxTasks,
      currentTasks: 0  // How many tasks user currently has
    };
    
    this.users.push(user);
    return user;
  }

  /**
   * Get a user by ID
   * @param {string} userId - User ID
   * @returns {Object|null} - User object or null if not found
   */
  getUser(userId) {
    const user = this.users.find(u => u.id === userId);
    return user || null;
  }

  /**
   * Update user's task quota (maximum tasks they can have)
   * @param {string} userId - User ID
   * @param {number} newMaxTasks - New maximum task limit
   * @returns {Object|null} - Updated user or null if not found
   */
  updateUserQuota(userId, newMaxTasks) {
    const user = this.users.find(u => u.id === userId);
    
    if (!user) {
      return null;
    }
    
    // Can't set quota below current task count
    if (newMaxTasks < user.currentTasks) {
      throw new Error(`Cannot set quota to ${newMaxTasks}. User currently has ${user.currentTasks} tasks.`);
    }
    
    user.maxTasks = newMaxTasks;
    return user;
  }

  /**
   * Check if a user can accept more tasks
   * @param {string} userId - User ID
   * @returns {boolean} - True if user can accept more tasks
   */
  canUserAcceptTask(userId) {
    const user = this.users.find(u => u.id === userId);
    
    if (!user) {
      return false;
    }
    
    return user.currentTasks < user.maxTasks;
  }

  /**
   * Get all tasks assigned to a specific user
   * @param {string} userId - User ID
   * @returns {Array} - Array of tasks assigned to the user
   */
  getUserTasks(userId) {
    return this.tasks.filter(task => task.assignedTo === userId && task.status === 'active');
  }

  /**
   * Check for expired tasks and mark them as expired
   * This should be called periodically to find tasks that have passed their TTL
   * @returns {Array} - Array of newly expired tasks
   */
  checkExpiredTasks() {
    const now = new Date();
    const expiredTasks = [];
    
    this.tasks.forEach(task => {
      // Skip if task has no expiration or is already expired
      if (!task.expiresAt || task.status === 'expired') {
        return;
      }
      
      // Check if task has expired
      const expirationDate = new Date(task.expiresAt);
      if (now > expirationDate) {
        // Mark task as expired
        task.status = 'expired';
        
        // Level 4: Track if task expired without being completed
        task.expiredWithoutCompletion = true;
        
        // Archive the expired task
        this.archiveTask(task);
        
        // Free up user's quota
        if (task.assignedTo) {
          const user = this.users.find(u => u.id === task.assignedTo);
          if (user && user.currentTasks > 0) {
            user.currentTasks--;
          }
        }
        
        expiredTasks.push(task);
      }
    });
    
    // Remove expired tasks from active list
    this.tasks = this.tasks.filter(task => task.status !== 'expired');
    
    return expiredTasks;
  }

  /**
   * Get tasks that will expire soon
   * @param {number} hours - Number of hours to look ahead (default: 24)
   * @returns {Array} - Array of tasks expiring within the specified hours
   */
  getTasksExpiringSoon(hours = 24) {
    const now = new Date();
    const futureTime = new Date(now.getTime() + hours * 60 * 60 * 1000);
    
    return this.tasks.filter(task => {
      if (!task.expiresAt || task.status === 'expired') {
        return false;
      }
      
      const expirationDate = new Date(task.expiresAt);
      return expirationDate <= futureTime && expirationDate > now;
    });
  }

  /**
   * Get all active (non-expired) tasks
   * @returns {Array} - Array of active tasks
   */
  getActiveTasks() {
    return this.tasks.filter(task => task.status === 'active');
  }

  /**
   * Get all expired tasks
   * @returns {Array} - Array of expired tasks
   */
  getExpiredTasks() {
    return this.tasks.filter(task => task.status === 'expired');
  }

  // ==================== LEVEL 4: COMPLETION TRACKING & ANALYSIS ====================

  /**
   * Mark a task as completed
   * @param {string} taskId - Task ID
   * @returns {Object} - Completed task or null if not found
   */
  completeTask(taskId) {
    const taskIndex = this.tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex === -1) {
      throw new Error(`Task ${taskId} not found`);
    }
    
    const task = this.tasks[taskIndex];
    
    // Don't allow completing already expired tasks
    if (task.status === 'expired') {
      throw new Error(`Task ${taskId} has already expired and cannot be completed`);
    }
    
    // Mark as completed
    task.status = 'completed';
    task.completedAt = new Date().toISOString();
    task.expiredWithoutCompletion = false;  // Task was completed
    
    // Archive the completed task
    this.archiveTask(task);
    
    // Free up user's quota
    if (task.assignedTo) {
      const user = this.users.find(u => u.id === task.assignedTo);
      if (user && user.currentTasks > 0) {
        user.currentTasks--;
      }
    }
    
    // Remove from active tasks
    this.tasks.splice(taskIndex, 1);
    
    return task;
  }

  /**
   * Archive a task to historical records
   * @param {Object} task - Task to archive
   */
  archiveTask(task) {
    // Create a copy to avoid reference issues
    const archivedTask = {
      ...task,
      archivedAt: new Date().toISOString()
    };
    
    this.taskHistory.push(archivedTask);
  }

  /**
   * Get task history (archived tasks)
   * @returns {Array} - Array of archived tasks
   */
  getTaskHistory() {
    return [...this.taskHistory];
  }

  /**
   * Get all completed tasks from history
   * @returns {Array} - Array of completed tasks
   */
  getCompletedTasks() {
    return this.taskHistory.filter(task => task.status === 'completed');
  }

  /**
   * Get tasks that expired without being completed (overdue tasks)
   * @returns {Array} - Array of overdue tasks
   */
  getExpiredWithoutCompletion() {
    return this.taskHistory.filter(task => task.expiredWithoutCompletion === true);
  }

  /**
   * Analyze completion rates across all historical tasks
   * @returns {Object} - Completion statistics
   */
  analyzeCompletionRates() {
    const totalTasks = this.taskHistory.length;
    
    if (totalTasks === 0) {
      return {
        totalTasks: 0,
        completedTasks: 0,
        expiredWithoutCompletion: 0,
        completionRate: '0%',
        expirationRate: '0%'
      };
    }
    
    const completedTasks = this.taskHistory.filter(task => task.status === 'completed').length;
    const expiredTasks = this.taskHistory.filter(task => task.expiredWithoutCompletion === true).length;
    
    const completionRate = ((completedTasks / totalTasks) * 100).toFixed(2);
    const expirationRate = ((expiredTasks / totalTasks) * 100).toFixed(2);
    
    return {
      totalTasks,
      completedTasks,
      expiredWithoutCompletion: expiredTasks,
      completionRate: `${completionRate}%`,
      expirationRate: `${expirationRate}%`
    };
  }

  /**
   * Get performance statistics for a specific user
   * @param {string} userId - User ID
   * @returns {Object} - User performance statistics
   */
  getUserPerformance(userId) {
    const user = this.users.find(u => u.id === userId);
    
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }
    
    // Get all historical tasks for this user
    const userHistoricalTasks = this.taskHistory.filter(task => task.assignedTo === userId);
    const totalAssigned = userHistoricalTasks.length;
    
    if (totalAssigned === 0) {
      return {
        user: {
          id: user.id,
          name: user.name
        },
        totalAssignedTasks: 0,
        completedTasks: 0,
        expiredTasks: 0,
        completionRate: '0%',
        currentActiveTasks: user.currentTasks
      };
    }
    
    const completed = userHistoricalTasks.filter(task => task.status === 'completed').length;
    const expired = userHistoricalTasks.filter(task => task.expiredWithoutCompletion === true).length;
    const completionRate = ((completed / totalAssigned) * 100).toFixed(2);
    
    return {
      user: {
        id: user.id,
        name: user.name
      },
      totalAssignedTasks: totalAssigned,
      completedTasks: completed,
      expiredTasks: expired,
      completionRate: `${completionRate}%`,
      currentActiveTasks: user.currentTasks
    };
  }

  /**
   * Get comprehensive analytics summary
   * @returns {Object} - Complete analytics including active tasks, history, and users
   */
  getAnalyticsSummary() {
    // Active tasks breakdown
    const activeTasks = this.tasks.filter(task => task.status === 'active');
    const pendingTasks = this.tasks.filter(task => task.status === 'pending' || !task.status);
    const inProgressTasks = this.tasks.filter(task => task.status === 'in_progress');
    const expiredTasks = this.tasks.filter(task => task.status === 'expired');
    
    // Historical performance
    const historicalAnalysis = this.analyzeCompletionRates();
    
    // Users statistics
    const userStats = this.users.map(user => ({
      id: user.id,
      name: user.name,
      currentTasks: user.currentTasks,
      maxQuota: user.maxTasks,
      utilizationRate: `${((user.currentTasks / user.maxTasks) * 100).toFixed(2)}%`
    }));
    
    // Tasks expiring soon
    const expiringSoon = this.getTasksExpiringSoon(1).length; // Within 1 hour
    
    return {
      active: {
        total: this.tasks.length,
        pending: pendingTasks.length,
        inProgress: inProgressTasks.length,
        expired: expiredTasks.length
      },
      historical: {
        totalTasks: historicalAnalysis.totalTasks,
        completionRate: historicalAnalysis.completionRate,
        expirationRate: historicalAnalysis.expirationRate
      },
      users: {
        total: this.users.length,
        userStats
      },
      expiringSoon
    };
  }

  /**
   * Get all users
   * @returns {Array} - Array of all users
   */
  getAllUsers() {
    return [...this.users];
  }
}

// Export the class
module.exports = { TaskManager };
