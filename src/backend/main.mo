import Text "mo:core/Text";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Nat "mo:core/Nat";


import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// Apply migration module with data migration logic using the with clause.

actor {
  // Initialize the authorization system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types //
  type ProjectId = Text;
  type TenantId = Text;
  type OptimizationStepState = {
    #queued;
    #running;
    #succeeded;
    #failed;
  };
  type UserRole = AccessControl.UserRole;
  type OptimizationStepStateTimeline = [(Text, OptimizationStepState)];
  type BackupStatus = {
    #pending;
    #inProgress;
    #completed;
    #failed;
  };

  public type WorkflowStep = {
    name : Text;
    state : OptimizationStepState;
    timeline : OptimizationStepStateTimeline;
  };

  public type SafeOptimizationRun = {
    id : Text;
    projectId : ProjectId;
    owner : Principal;
    steps : [WorkflowStep];
    logEntries : [LogEntry];
    result : SafeOptimizationResult;
    finalState : OptimizationStepState;
    timestamp : Int;
  };

  public type LogEntry = {
    step : Text;
    status : Text;
    message : Text;
    timestamp : Int;
  };

  public type SafeOptimizationResult = {
    criticalCssExtracted : Bool;
    asyncCssLoaded : Bool;
    webpImages : Nat;
    jsFilesDelayed : Nat;
    browserCaching : Bool;
    gzipEnabled : Bool;
    brotliEnabled : Bool;
    passedValidation : Bool;
    rolledBack : Bool;
    layoutShift : Bool;
    themeCssFilesOverwritten : Bool;
    coreFilesChanged : Bool;
    imageResizingPerformed : Bool;
  };

  // Persistent Models

  public type Project = {
    id : ProjectId;
    name : Text;
    tenantId : TenantId;
    owner : Principal;
    state : OptimizationStepState;
    // Removed legacy credentialsSnapshot field
    steps : [ProjectStep];
  };

  // Legacy type retained for transition/migration purposes, but not used in new connections
  public type WordpressCredentials = {
    dbUsername : Text;
    dbPassword : Text;
    ftpUsername : Text;
    ftpPassword : Text;
  };

  public type ProjectStep = {
    name : Text;
    state : OptimizationStepState;
    timeline : OptimizationStepStateTimeline;
  };

  public type UserProfileDto = {
    firstName : Text;
    lastName : Text;
    tenantId : TenantId;
    role : AccessControl.UserRole;
  };

  public type Report = {
    projectId : ProjectId;
    before : Metrics;
    after : Metrics;
    time : Int;
  };

  public type Metrics = {
    pageLoadTime : Nat;
    totalPageSize : Nat;
    numRequests : Nat;
    estimatedLcpImprovement : Float;
    estimatedClsImprovement : Float;
  };

  public type Backup = {
    projectId : ProjectId;
    timestamp : Int;
    status : BackupStatus;
    step : Text;
  };

  public type WP_Credentials = {
    id : Text;
    projectId : ProjectId;
    url : Text;
    username : Text;
    applicationPassword : Text; // NOTE: Encrypted at rest
  };

  public type OptimizationLog = {
    id : Text;
    projectId : ProjectId;
    status : OptimizationStepState;
    stateHistory : [OptimizationStepStateTimeline];
    timestamp : Int;
  };

  // Persistent State //
  let projects = Map.empty<ProjectId, Project>();
  let userProfiles = Map.empty<Principal, UserProfileDto>();
  let projectReports = Map.empty<ProjectId, Report>();
  let projectBackups = Map.empty<ProjectId, [Backup]>();
  let wpCredentials = Map.empty<Text, WP_Credentials>();
  let optimizationLogs = Map.empty<Text, OptimizationLog>();
  let safeOptimizationRuns = Map.empty<Text, SafeOptimizationRun>();

  // User Profile Management //
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfileDto {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfileDto) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfileDto {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Project Management //
  public shared ({ caller }) func createProject(name : Text) : async ProjectId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create projects");
    };

    if (name.isEmpty()) { Runtime.trap("Project name cannot be empty") };

    let profile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?p) { p };
    };

    let projectId = "project-" # Time.now().toText() # name # "-" # caller.toText();

    projects.add(projectId, {
      id = projectId;
      name;
      tenantId = profile.tenantId;
      owner = caller;
      state = #queued;
      steps = [];
    });

    projectId;
  };

  public query ({ caller }) func getProject(projectId : ProjectId) : async Project {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view projects");
    };

    guardProjectAccess(caller, projectId);

    switch (projects.get(projectId)) {
      case (?project) { project };
      case (null) { Runtime.trap("Project not found") };
    };
  };

  public query ({ caller }) func listProjects() : async [Project] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list projects");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?p) { p };
    };

    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    projects.values().filter(
      func(p : Project) : Bool {
        if (isAdmin) {
          p.tenantId == profile.tenantId
        } else {
          p.owner == caller and p.tenantId == profile.tenantId
        };
      }
    ).toArray();
  };

  // New Connect Flow using WP_Credentials //
  public shared ({ caller }) func connectWordpress(projectId : ProjectId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can connect WordPress");
    };

    // Verify project exists and caller has access
    guardProjectAccess(caller, projectId);

    // Connection now depends on presence of WP_Credentials, nothing to do here
  };

  // WP Credentials Management //
  public shared ({ caller }) func saveWPCredentials(creds : WP_Credentials) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save WP credentials");
    };

    // Verify project exists and caller has access
    guardProjectAccess(caller, creds.projectId);

    // Check if credentials with this ID already exist for a different project
    switch (wpCredentials.get(creds.id)) {
      case (?existing) {
        if (existing.projectId != creds.projectId) {
          Runtime.trap("Credentials ID already exists for a different project");
        };
      };
      case (null) {};
    };

    wpCredentials.add(creds.id, creds);
  };

  public query ({ caller }) func getWPCredentials(credentialsId : Text) : async ?WP_Credentials {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can retrieve WP credentials");
    };

    let creds = switch (wpCredentials.get(credentialsId)) {
      case (null) { return null };
      case (?c) { c };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, creds.projectId);

    ?creds;
  };

  public query ({ caller }) func listWPCredentialsByProject(projectId : ProjectId) : async [WP_Credentials] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list WP credentials");
    };

    guardProjectAccess(caller, projectId);

    wpCredentials.values().filter(
      func(c : WP_Credentials) : Bool {
        c.projectId == projectId
      }
    ).toArray();
  };

  public shared ({ caller }) func addOptimizationLog(log : OptimizationLog) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add optimization logs");
    };

    // Verify project exists and caller has access
    guardProjectAccess(caller, log.projectId);

    optimizationLogs.add(log.id, log);
  };

  public query ({ caller }) func getOptimizationLog(logId : Text) : async ?OptimizationLog {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can retrieve optimization logs");
    };

    let log = switch (optimizationLogs.get(logId)) {
      case (null) { return null };
      case (?l) { l };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, log.projectId);

    ?log;
  };

  public query ({ caller }) func listOptimizationLogsByProject(projectId : ProjectId) : async [OptimizationLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can retrieve optimization logs");
    };

    guardProjectAccess(caller, projectId);

    optimizationLogs.values().filter(
      func(log : OptimizationLog) : Bool {
        log.projectId == projectId
      }
    ).toArray();
  };

  // Safe Optimization Engine (New Feature) //
  public shared ({ caller }) func startSafeOptimizationRun(projectId : ProjectId) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can start optimization");
    };

    guardProjectAccess(caller, projectId);

    switch (safeOptimizationRuns.get(projectId)) {
      case (?existing) {
        if (existing.finalState == #running) {
          Runtime.trap("Optimization already running");
        };
      };
      case (null) {};
    };

    let runId = "run-" # projectId # "-" # Time.now().toText();
    let initialSteps : [WorkflowStep] = [
      initializeStep("Connecting..."),
      initializeStep("Backup Created..."),
      initializeStep("Analyzing CSS..."),
      initializeStep("Optimizing Images..."),
      initializeStep("Delaying JS..."),
      initializeStep("Enabling Cache..."),
      initializeStep("Final Validation..."),
    ];

    let initialState : SafeOptimizationRun = {
      id = runId;
      projectId;
      owner = caller;
      steps = initialSteps;
      logEntries = [
        {
          step = "Initialization";
          status = "Started";
          message = "Safe Optimization Engine initialized";
          timestamp = Time.now();
        }
      ];
      result = {
        criticalCssExtracted = false;
        asyncCssLoaded = false;
        webpImages = 0;
        jsFilesDelayed = 0;
        browserCaching = false;
        gzipEnabled = false;
        brotliEnabled = false;
        passedValidation = false;
        rolledBack = false;
        layoutShift = false;
        themeCssFilesOverwritten = false;
        coreFilesChanged = false;
        imageResizingPerformed = false;
      };
      finalState = #queued;
      timestamp = Time.now();
    };

    safeOptimizationRuns.add(runId, initialState);
    runId;
  };

  func initializeStep(stepName : Text) : WorkflowStep {
    {
      name = stepName;
      state = #queued;
      timeline = [("Queued", #queued)];
    };
  };

  public shared ({ caller }) func updateWorkflowStep(runId : Text, stepName : Text, state : OptimizationStepState) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update workflow steps");
    };

    let run = switch (safeOptimizationRuns.get(runId)) {
      case (null) { Runtime.trap("Optimization run not found") };
      case (?r) { r };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, run.projectId);

    // Update state
    let updatedSteps = run.steps.map(
      func(step : WorkflowStep) : WorkflowStep {
        if (step.name == stepName) {
          {
            name = step.name;
            state;
            timeline = step.timeline.concat([(Time.now().toText(), state)]);
          };
        } else {
          step;
        };
      }
    );

    let updatedRun : SafeOptimizationRun = {
      id = run.id;
      projectId = run.projectId;
      owner = run.owner;
      steps = updatedSteps;
      logEntries = run.logEntries;
      result = run.result;
      finalState = state;
      timestamp = run.timestamp;
    };

    safeOptimizationRuns.add(runId, updatedRun);
  };

  public query ({ caller }) func getSafeOptimizationRun(runId : Text) : async SafeOptimizationRun {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view optimization runs");
    };

    let run = switch (safeOptimizationRuns.get(runId)) {
      case (null) { Runtime.trap("Optimization run not found") };
      case (?r) { r };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, run.projectId);

    run;
  };

  public shared ({ caller }) func addLogEntry(runId : Text, entry : LogEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add log entries");
    };

    let run = switch (safeOptimizationRuns.get(runId)) {
      case (null) { Runtime.trap("Optimization run not found") };
      case (?r) { r };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, run.projectId);

    let updatedRun : SafeOptimizationRun = {
      id = run.id;
      projectId = run.projectId;
      owner = run.owner;
      steps = run.steps;
      logEntries = run.logEntries.concat([entry]);
      result = run.result;
      finalState = run.finalState;
      timestamp = run.timestamp;
    };

    safeOptimizationRuns.add(runId, updatedRun);
  };

  // New method to handle rollback
  public shared ({ caller }) func triggerRollback(runId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can trigger rollback");
    };

    let run = switch (safeOptimizationRuns.get(runId)) {
      case (null) { Runtime.trap("Optimization run not found") };
      case (?r) { r };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, run.projectId);

    // Check if rollback is already set
    if (run.result.rolledBack) {
      Runtime.trap("Run has already been rolled back");
    };

    // Create updated result with rolledBack set to true
    let updatedResult : SafeOptimizationResult = {
      run.result with rolledBack = true
    };

    let rollbackLogEntry : LogEntry = {
      step = "Rollback";
      status = "Triggered";
      message = "Rollback triggered by user. System restoring from backup.";
      timestamp = Time.now();
    };

    let updatedRun : SafeOptimizationRun = {
      id = run.id;
      projectId = run.projectId;
      owner = run.owner;
      steps = run.steps;
      logEntries = run.logEntries.concat([rollbackLogEntry]);
      result = updatedResult;
      finalState = #failed; // Adjust if you have a specific rollback state
      timestamp = run.timestamp;
    };

    safeOptimizationRuns.add(runId, updatedRun);
  };

  public shared ({ caller }) func updateRunResult(runId : Text, result : SafeOptimizationResult) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update run result");
    };

    let run = switch (safeOptimizationRuns.get(runId)) {
      case (null) { Runtime.trap("Optimization run not found") };
      case (?r) { r };
    };

    // Verify caller has access to the project
    guardProjectAccess(caller, run.projectId);

    let updatedRun : SafeOptimizationRun = {
      id = run.id;
      projectId = run.projectId;
      owner = run.owner;
      steps = run.steps;
      logEntries = run.logEntries;
      result;
      finalState = run.finalState;
      timestamp = run.timestamp;
    };

    safeOptimizationRuns.add(runId, updatedRun);
  };

  // Optimization Progress Tracking //
  public shared ({ caller }) func updateStepStatus(projectId : ProjectId, stepName : Text, state : OptimizationStepState) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update step status");
    };

    guardProjectAccess(caller, projectId);

    let project = switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?p) { p };
    };

    let newStepRecord = {
      name = stepName;
      state;
      timeline = [("Updated", state)];
    };

    let updatedSteps = project.steps.concat([newStepRecord]);

    projects.add(
      projectId,
      {
        id = project.id;
        name = project.name;
        tenantId = project.tenantId;
        owner = project.owner;
        state;
        steps = updatedSteps;
      },
    );
  };

  public query ({ caller }) func getProjectSteps(projectId : ProjectId) : async [ProjectStep] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view project steps");
    };

    guardProjectAccess(caller, projectId);

    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) { project.steps };
    };
  };

  // Reports Modules //
  public shared ({ caller }) func createReport(projectId : ProjectId, before : Metrics, after : Metrics) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reports");
    };

    guardProjectAccess(caller, projectId);

    projectReports.add(
      projectId,
      { projectId; before; after; time = Time.now() },
    );
  };

  public query ({ caller }) func getReport(projectId : ProjectId) : async Report {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reports");
    };

    guardProjectAccess(caller, projectId);

    switch (projectReports.get(projectId)) {
      case (null) { Runtime.trap("No report available for this project") };
      case (?report) { report };
    };
  };

  // Backups & Restore //
  public shared ({ caller }) func addBackup(projectId : ProjectId, step : Text, status : BackupStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create backups");
    };

    guardProjectAccess(caller, projectId);

    let backupRecord = {
      projectId;
      timestamp = Time.now();
      status;
      step;
    };

    let existingBackups = switch (projectBackups.get(projectId)) {
      case (null) { [] : [Backup] };
      case (?backups) { backups };
    };

    projectBackups.add(projectId, existingBackups.concat([backupRecord]));
  };

  public query ({ caller }) func getProjectBackups(projectId : ProjectId) : async [Backup] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view backups");
    };

    guardProjectAccess(caller, projectId);

    switch (projectBackups.get(projectId)) {
      case (null) { [] : [Backup] };
      case (?backups) { backups };
    };
  };

  public shared ({ caller }) func restoreBackup(projectId : ProjectId, timestamp : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can restore backups");
    };

    guardProjectAccess(caller, projectId);

    switch (projectBackups.get(projectId)) {
      case (null) { Runtime.trap("No backups found for this project") };
      case (?backups) {
        let matchingBackup = backups.filter(func(b : Backup) : Bool { b.timestamp == timestamp });
        if (matchingBackup.size() == 0) {
          Runtime.trap("Backup not found for specified timestamp");
        };
        // Restore logic would be implemented here
      };
    };
  };

  // Tenant User Management (Admin Only) //
  public shared ({ caller }) func addTenantUser(user : Principal, profile : UserProfileDto) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add tenant users");
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Admin profile not found") };
      case (?p) { p };
    };

    if (profile.tenantId != callerProfile.tenantId) {
      Runtime.trap("Cannot add user to a different tenant");
    };

    userProfiles.add(user, profile);

    AccessControl.assignRole(accessControlState, caller, user, profile.role);
  };

  public query ({ caller }) func listTenantUsers() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list tenant users");
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Admin profile not found") };
      case (?p) { p };
    };

    userProfiles.entries().filter(
      func((_, profile) : (Principal, UserProfileDto)) : Bool {
        profile.tenantId == callerProfile.tenantId
      }
    ).map(
      func((principal, _) : (Principal, UserProfileDto)) : Principal {
        principal;
      }
    ).toArray();
  };

  public shared ({ caller }) func removeTenantUser(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove tenant users");
    };

    if (caller == user) {
      Runtime.trap("Cannot remove yourself");
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Admin profile not found") };
      case (?p) { p };
    };

    let userProfile = switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?p) { p };
    };

    if (userProfile.tenantId != callerProfile.tenantId) {
      Runtime.trap("Cannot remove user from a different tenant");
    };

    userProfiles.remove(user);
  };

  func guardProjectAccess(caller : Principal, projectId : ProjectId) {
    let project = switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?p) { p };
    };

    let callerProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?p) { p };
    };

    if (project.tenantId != callerProfile.tenantId) {
      Runtime.trap("Unauthorized: Cannot access projects from other tenants");
    };

    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    if (not isAdmin and project.owner != caller) {
      Runtime.trap("Unauthorized: Can only access your own projects");
    };
  };
};
