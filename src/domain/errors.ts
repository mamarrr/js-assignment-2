export class DomainError extends Error {
  public readonly code: string;

  public constructor(message: string, code = 'DOMAIN_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
  }
}

export class ValidationError extends DomainError {
  public constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
  }
}

export class DependencyError extends DomainError {
  public constructor(message: string) {
    super(message, 'DEPENDENCY_ERROR');
  }
}

export class ReferentialIntegrityError extends DomainError {
  public constructor(message: string) {
    super(message, 'REFERENTIAL_INTEGRITY_ERROR');
  }
}

export class NotFoundError extends DomainError {
  public constructor(message: string) {
    super(message, 'NOT_FOUND');
  }
}

export class PersistenceError extends DomainError {
  public constructor(message: string) {
    super(message, 'PERSISTENCE_ERROR');
  }
}

