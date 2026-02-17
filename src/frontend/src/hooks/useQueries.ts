import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfileDto,
  Project,
  ProjectId,
  WordpressCredentials,
  ProjectStep,
  Report,
  Metrics,
  Backup,
  BackupStatus,
  OptimizationStepState,
  WP_Credentials,
  OptimizationLog,
  SafeOptimizationRun,
  LogEntry,
  SafeOptimizationResult,
} from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfileDto | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfileDto) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Authorization Queries
export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['callerUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Project Queries
export function useListProjects() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listProjects();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProject(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Project | null>({
    queryKey: ['project', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return null;
      return actor.getProject(projectId);
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

export function useCreateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProject(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// WordPress Connection
export function useConnectWordPress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, creds }: { projectId: ProjectId; creds: WordpressCredentials }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.connectWordpress(projectId, creds);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// WP Credentials Management
export function useSaveWPCredentials() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (creds: WP_Credentials) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveWPCredentials(creds);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['wpCredentials', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['wpCredential', variables.id] });
    },
  });
}

export function useGetWPCredentials(credentialsId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<WP_Credentials | null>({
    queryKey: ['wpCredential', credentialsId],
    queryFn: async () => {
      if (!actor || !credentialsId) return null;
      return actor.getWPCredentials(credentialsId);
    },
    enabled: !!actor && !actorFetching && !!credentialsId,
  });
}

export function useListWPCredentialsByProject(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<WP_Credentials[]>({
    queryKey: ['wpCredentials', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return [];
      return actor.listWPCredentialsByProject(projectId);
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

// Optimization Logs Management
export function useAddOptimizationLog() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (log: OptimizationLog) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addOptimizationLog(log);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['optimizationLogs', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['optimizationLog', variables.id] });
    },
  });
}

export function useGetOptimizationLog(logId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<OptimizationLog | null>({
    queryKey: ['optimizationLog', logId],
    queryFn: async () => {
      if (!actor || !logId) return null;
      return actor.getOptimizationLog(logId);
    },
    enabled: !!actor && !actorFetching && !!logId,
  });
}

export function useListOptimizationLogsByProject(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<OptimizationLog[]>({
    queryKey: ['optimizationLogs', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return [];
      return actor.listOptimizationLogsByProject(projectId);
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

// Safe Optimization Engine Queries
export function useStartSafeOptimizationRun() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: ProjectId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.startSafeOptimizationRun(projectId);
    },
    onSuccess: (runId, projectId) => {
      queryClient.invalidateQueries({ queryKey: ['safeOptimizationRun', runId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
  });
}

export function useGetSafeOptimizationRun(runId: string | undefined, enablePolling = false) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<SafeOptimizationRun | null>({
    queryKey: ['safeOptimizationRun', runId],
    queryFn: async () => {
      if (!actor || !runId) return null;
      try {
        return await actor.getSafeOptimizationRun(runId);
      } catch (error) {
        console.error('Failed to fetch optimization run:', error);
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!runId,
    refetchInterval: (query) => {
      if (!enablePolling || !query.state.data) return false;
      const run = query.state.data;
      // Poll every 2 seconds while run is active (any step queued or running)
      const isActive = run.steps.some(
        (step) => step.state === 'queued' || step.state === 'running'
      );
      return isActive ? 2000 : false;
    },
  });
}

export function useAddLogEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ runId, entry }: { runId: string; entry: LogEntry }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addLogEntry(runId, entry);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['safeOptimizationRun', variables.runId] });
    },
  });
}

export function useUpdateWorkflowStep() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      runId,
      stepName,
      state,
    }: {
      runId: string;
      stepName: string;
      state: OptimizationStepState;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateWorkflowStep(runId, stepName, state);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['safeOptimizationRun', variables.runId] });
    },
  });
}

export function useUpdateRunResult() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ runId, result }: { runId: string; result: SafeOptimizationResult }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRunResult(runId, result);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['safeOptimizationRun', variables.runId] });
    },
  });
}

// Optimization Progress Tracking
export function useGetProjectSteps(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectStep[]>({
    queryKey: ['projectSteps', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return [];
      return actor.getProjectSteps(projectId);
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

export function useUpdateStepStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      stepName,
      state,
    }: {
      projectId: ProjectId;
      stepName: string;
      state: OptimizationStepState;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStepStatus(projectId, stepName, state);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projectSteps', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
    },
  });
}

// Reports
export function useGetReport(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Report | null>({
    queryKey: ['report', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return null;
      try {
        return await actor.getReport(projectId);
      } catch (error) {
        // Report might not exist yet
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

export function useCreateReport() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, before, after }: { projectId: ProjectId; before: Metrics; after: Metrics }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createReport(projectId, before, after);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['report', variables.projectId] });
    },
  });
}

// Backups
export function useGetProjectBackups(projectId: ProjectId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Backup[]>({
    queryKey: ['backups', projectId],
    queryFn: async () => {
      if (!actor || !projectId) return [];
      return actor.getProjectBackups(projectId);
    },
    enabled: !!actor && !actorFetching && !!projectId,
  });
}

export function useAddBackup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, step, status }: { projectId: ProjectId; step: string; status: BackupStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addBackup(projectId, step, status);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['backups', variables.projectId] });
    },
  });
}

export function useRestoreBackup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, timestamp }: { projectId: ProjectId; timestamp: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.restoreBackup(projectId, timestamp);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['backups', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
    },
  });
}

// Tenant User Management (Admin only)
export function useListTenantUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['tenantUsers'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listTenantUsers();
      } catch (error) {
        // Not admin or error
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetUserProfile(user: Principal | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfileDto | null>({
    queryKey: ['userProfile', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserProfile(user);
    },
    enabled: !!actor && !actorFetching && !!user,
  });
}

export function useAddTenantUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, profile }: { user: Principal; profile: UserProfileDto }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTenantUser(user, profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
    },
  });
}

export function useRemoveTenantUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeTenantUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
    },
  });
}

export function useAssignCallerUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, role }: { user: Principal; role: any }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
    },
  });
}
