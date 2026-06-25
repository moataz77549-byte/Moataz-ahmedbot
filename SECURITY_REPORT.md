# Security Report: Moataz AI Platform

## 1. Secrets Management
The platform uses the `VaultService` to store third-party credentials (like GitHub, Railway, and Telegram tokens) in the PostgreSQL database.
*   **Cryptographic Standard**: AES-256-CBC with an Initialization Vector (IV) randomized per record.
*   **Key Derivation**: Keys are derived from `VAULT_MASTER_KEY` using `crypto.scryptSync`.
*   **Vulnerability**: If `VAULT_MASTER_KEY` is not provided in environment variables, it defaults to `'default-secret'`. This is a critical security risk.
*   **Mitigation**: Enforce that the application refuses to start in production if `VAULT_MASTER_KEY` is undefined or set to `'default-secret'`.

---

## 2. Authentication & Authorization
*   **Framework**: Passport.js with JWT Strategy.
*   **Token Expiration**: Access tokens are signed for 15 minutes and refresh tokens for 7 days (via `JwtService.signAsync`).
*   **Secret Management**: `JWT_SECRET` is loaded via `ConfigService`. Like the vault key, it must be randomized and strictly kept secret in production.

---

## 3. Database Security
*   **SQL Injection Prevention**: Prisma ORM is utilized for all database interactions. Since it uses parameterized queries, the risk of SQL injection is mitigated.
*   **Password Hashing**: User passwords are saved as hashes using `bcrypt` (with salt rounds set to 10), protecting them in case of database leakage.

---

## 4. API Exposure & Protection
*   **CORS Configuration**: Configured in `main.ts` with origins parsed from `CORS_ORIGIN` environment variable.
*   **Access Control**: Critical controllers like `AiGatewayController` are decorated with `@UseGuards(JwtAuthGuard)` to prevent unauthorized access.
*   **Auditing**: Actions are logged via the `AuditLog` table containing:
    *   User ID
    *   Action description
    *   Resource target
    *   IP Address & User Agent.
