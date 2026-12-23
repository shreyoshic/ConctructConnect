
import {
  workers,
  projects,
  requests
} from '../data/mockData';

// WORKER FUNCTIONS

export async function getWorkers() {
  return workers;
}

export async function getWorkerById(id) {
  return workers.find(worker => worker.id === Number(id));
}

// PROJECT FUNCTIONS

export async function getProjects() {
  return projects;
}

export async function createProject(projectData) {
  const newProject = {
    id: Date.now(),
    ...projectData
  };

  projects.push(newProject);
  return newProject;
}

// REQUEST FUNCTIONS

export async function getRequests() {
  return requests;
}

export async function updateRequestStatus(id, status) {
  const request = requests.find(item => item.id === Number(id));

  if (!request) {
    throw new Error('Request not found');
  }

  request.status = status;
  return request;
}

// AUTHENTICATION FUNCTIONS

export async function loginUser(credentials) {
  return {
    success: true,
    message: 'Backend authentication is pending.'
  };
}

export async function registerUser(userData) {
  return {
    success: true,
    message: 'Backend registration is pending.'
  };
}
