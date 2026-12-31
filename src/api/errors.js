export class ApiError extends Error {
  constructor(message, status, code, department) {
    super(message);
    this.status = status; // 0 means "could not reach the server" (offline)
    this.department = department; // which department is not ready, for DEPARTMENT_NOT_READY
    this.code = code; // extra label from the backend, for example DEPARTMENT_NEEDED
  }
}
