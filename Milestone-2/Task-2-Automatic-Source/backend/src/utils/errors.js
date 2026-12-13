'use strict';

class AppError extends Error {
  constructor(message, { status = 500, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }
}

class ValidationError extends AppError {
  constructor(message = 'The refresh payload failed validation. No records were saved.', details = []) {
    super(message, { status: 422, code: 'VALIDATION_FAILED', details });
  }
}

class DatabaseUnavailableError extends AppError {
  constructor() {
    super('The database is unavailable, so the refresh was not applied. Try again once PostgreSQL is reachable.', {
      status: 503,
      code: 'DATABASE_UNAVAILABLE',
    });
  }
}

class RefreshFailedError extends AppError {
  constructor() {
    super('The refresh failed while saving records. The transaction was rolled back and no partial refresh is kept.', {
      status: 500,
      code: 'REFRESH_FAILED',
    });
  }
}

module.exports = {
  AppError,
  ValidationError,
  DatabaseUnavailableError,
  RefreshFailedError,
};
