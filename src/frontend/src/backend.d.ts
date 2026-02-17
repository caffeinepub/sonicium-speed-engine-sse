import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Metrics {
    score: bigint;
    loadTime: bigint;
}
export interface ProjectStep {
    name: string;
    state: OptimizationStepState;
    timeline: OptimizationStepStateTimeline;
}
export interface Backup {
    status: BackupStatus;
    step: string;
    projectId: ProjectId;
    timestamp: bigint;
}
export interface WP_Credentials {
    id: string;
    url: string;
    username: string;
    projectId: ProjectId;
    applicationPassword: string;
}
export interface OptimizationLog {
    id: string;
    status: OptimizationStepState;
    stateHistory: Array<OptimizationStepStateTimeline>;
    projectId: ProjectId;
    timestamp: bigint;
}
export interface SafeOptimizationResult {
    browserCaching: boolean;
    asyncCssLoaded: boolean;
    layoutShift: boolean;
    coreFilesChanged: boolean;
    gzipEnabled: boolean;
    imageResizingPerformed: boolean;
    passedValidation: boolean;
    themeCssFilesOverwritten: boolean;
    jsFilesDelayed: bigint;
    brotliEnabled: boolean;
    webpImages: bigint;
    rolledBack: boolean;
    criticalCssExtracted: boolean;
}
export interface Report {
    after: Metrics;
    time: bigint;
    projectId: ProjectId;
    before: Metrics;
}
export interface WorkflowStep {
    name: string;
    state: OptimizationStepState;
    timeline: OptimizationStepStateTimeline;
}
export interface SafeOptimizationRun {
    id: string;
    result: SafeOptimizationResult;
    owner: Principal;
    steps: Array<WorkflowStep>;
    projectId: ProjectId;
    timestamp: bigint;
    finalState: OptimizationStepState;
    logEntries: Array<LogEntry>;
}
export type OptimizationStepStateTimeline = Array<[string, OptimizationStepState]>;
export interface LogEntry {
    status: string;
    step: string;
    message: string;
    timestamp: bigint;
}
export type ProjectId = string;
export interface WordpressCredentials {
    dbPassword: string;
    ftpUsername: string;
    dbUsername: string;
    ftpPassword: string;
}
export interface Project {
    id: ProjectId;
    owner: Principal;
    name: string;
    credentialsSnapshot?: WordpressCredentials;
    tenantId: TenantId;
    state: OptimizationStepState;
    steps: Array<ProjectStep>;
}
export interface UserProfileDto {
    role: UserRole;
    tenantId: TenantId;
    lastName: string;
    firstName: string;
}
export type TenantId = string;
export enum BackupStatus {
    pending = "pending",
    completed = "completed",
    inProgress = "inProgress",
    failed = "failed"
}
export enum OptimizationStepState {
    queued = "queued",
    failed = "failed",
    running = "running",
    succeeded = "succeeded"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBackup(projectId: ProjectId, step: string, status: BackupStatus): Promise<void>;
    addLogEntry(runId: string, entry: LogEntry): Promise<void>;
    addOptimizationLog(log: OptimizationLog): Promise<void>;
    addTenantUser(user: Principal, profile: UserProfileDto): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    connectWordpress(projectId: ProjectId, creds: WordpressCredentials): Promise<void>;
    createProject(name: string): Promise<ProjectId>;
    createReport(projectId: ProjectId, before: Metrics, after: Metrics): Promise<void>;
    getCallerUserProfile(): Promise<UserProfileDto | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOptimizationLog(logId: string): Promise<OptimizationLog | null>;
    getProject(projectId: ProjectId): Promise<Project>;
    getProjectBackups(projectId: ProjectId): Promise<Array<Backup>>;
    getProjectSteps(projectId: ProjectId): Promise<Array<ProjectStep>>;
    getReport(projectId: ProjectId): Promise<Report>;
    getSafeOptimizationRun(runId: string): Promise<SafeOptimizationRun>;
    getUserProfile(user: Principal): Promise<UserProfileDto | null>;
    getWPCredentials(credentialsId: string): Promise<WP_Credentials | null>;
    isCallerAdmin(): Promise<boolean>;
    listOptimizationLogsByProject(projectId: ProjectId): Promise<Array<OptimizationLog>>;
    listProjects(): Promise<Array<Project>>;
    listTenantUsers(): Promise<Array<Principal>>;
    listWPCredentialsByProject(projectId: ProjectId): Promise<Array<WP_Credentials>>;
    removeTenantUser(user: Principal): Promise<void>;
    restoreBackup(projectId: ProjectId, timestamp: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfileDto): Promise<void>;
    saveWPCredentials(creds: WP_Credentials): Promise<void>;
    startSafeOptimizationRun(projectId: ProjectId): Promise<string>;
    updateRunResult(runId: string, result: SafeOptimizationResult): Promise<void>;
    updateStepStatus(projectId: ProjectId, stepName: string, state: OptimizationStepState): Promise<void>;
    updateWorkflowStep(runId: string, stepName: string, state: OptimizationStepState): Promise<void>;
}
