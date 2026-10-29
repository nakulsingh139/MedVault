# 🔒 MedVault Security Documentation

## Implemented Security Measures

### Authentication & Authorization
- **Password Hashing**: bcrypt with cost factor 12 (adaptive, resistant to brute-force)
- **JWT Access Tokens**: Short-lived (15 minutes), signed with HS256
- **JWT Refresh Tokens**: Longer-lived (7 days), stored in httpOnly cookies, rotated on each use
- **Role-Based Access Control (RBAC)**: Three roles (patient, doctor, admin) with middleware enforcement
- **IDOR Prevention**: All data queries filter by the authenticated user's ownership (profile_id derived from user_id, never from client input)
- **Session Management**: Secure logout clears httpOnly cookies; refresh token rotation prevents replay

### Data Encryption
- **At-Rest Encryption**: AES-256-GCM for sensitive fields (allergies, medical_conditions, current_medications, notes)
- **Key Management**: 32-byte key from `ENCRYPTION_KEY` environment variable
- **IV**: Random 16-byte IV per encryption operation
- **Authentication Tag**: 16-byte GCM tag prevents tampering
- **Format**: `iv:authTag:ciphertext` (all hex-encoded)

### Input Validation & Sanitization
- **Zod Schemas**: Every API endpoint validates request body, query params, and URL params
- **Strict Types**: Email format, password complexity (upper + lower + digit + special), date format, phone format
- **SQL Injection Prevention**: All queries use parameterized statements (`$1, $2, ...`) via the `pg` driver
- **File Upload Validation**:
  - MIME type whitelist (PDF, JPEG, PNG only)
  - Extension whitelist
  - Magic number (file signature) verification
  - Random UUID filenames (no original filename stored on disk)
  - 10MB size limit
  - No direct static serving (files served only through authenticated endpoint)

### Network Security
- **Helmet**: Sets security headers (X-Content-Type-Options, X-Frame-Options, CSP, etc.)
- **CORS**: Whitelist-based origin checking (configurable via `FRONTEND_URL`)
- **Rate Limiting**:
  - Global: 100 requests per 15 minutes
  - Login: 5 attempts per 15 minutes
  - Registration: 10 per hour
  - Password reset: 5 per hour
  - Emergency endpoint: 10 per minute
- **Cookie Security**: httpOnly, secure (in production), sameSite=lax

### Emergency Endpoint Security
- **No Authentication Required** (by design — paramedics can't log in)
- **Token Validation**: Must be 32+ hex characters
- **Generic 404**: Invalid/expired/deactivated tokens all return the same "Not found" message (no information leakage)
- **Rate Limited**: 10 requests per minute per IP
- **Access Logged**: Scans of valid profiles are logged with IP, user agent, timestamp
- **Minimal Data**: Returns ONLY name, age, blood group, allergies, conditions, medications, organ donor status, and emergency contacts. Does NOT return email, phone, notes, reports, or file paths.

### AI Security
- **Consent-Gated**: All AI features check `ai_consent` flag before sending any data
- **No PII in Prompts**: QR tokens, passwords, and email addresses are never included in AI prompts
- **Graceful Degradation**: Features work with mock provider if no API key configured
- **Disclaimers**: All AI outputs include medical disclaimers
- **Drug Checker Fallback**: Local rules engine runs even without AI

### Error Handling
- **Centralized Error Handler**: Catches all errors, prevents stack traces in production
- **Operational vs Programming Errors**: `AppError` class for expected errors, generic 500 for unexpected
- **No Sensitive Data in Responses**: Error messages are user-friendly and don't leak internals

---

## Intentionally Out of Scope

The following security features are **NOT** implemented and would be needed for a real production healthcare system:

| Feature | Why Not |
|---------|---------|
| **HIPAA Compliance** | Requires BAA with hosting provider, specific audit controls, and legal review |
| **Blockchain Audit Trail** | Overkill for this use case; PostgreSQL audit logs are sufficient |
| **ABAC (Attribute-Based Access Control)** | RBAC is sufficient for the current 3-role model |
| **Dynamic QR Rotation** | QR tokens are static until manually regenerated; time-based rotation adds complexity without proportional benefit |
| **IoT Hardware Integration** | Out of scope for a web application |
| **End-to-End Encryption (E2EE)** | Server needs to decrypt for emergency access; true E2EE would prevent this |
| **Multi-Factor Authentication (MFA)** | Recommended for production but not implemented in this version |
| **HSM Key Management** | Encryption keys are in environment variables; production should use AWS KMS, HashiCorp Vault, etc. |
| **WAF (Web Application Firewall)** | Should be deployed at infrastructure level (Cloudflare, AWS WAF) |
| **SOC 2 / ISO 27001** | Organizational certifications, not code features |
| **Data Residency Controls** | Important for GDPR/DPDP but requires infrastructure-level configuration |
| **Automatic Data Retention/Deletion** | Should be implemented per local regulations |

---

## Production Deployment Recommendations

1. **Use HTTPS everywhere** (Let's Encrypt, Cloudflare, or load balancer TLS termination)
2. **Store secrets in a vault** (AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager)
3. **Use managed PostgreSQL** (RDS, Cloud SQL, Supabase) with encryption at rest enabled
4. **Enable MFA** for all accounts, especially admin and doctor roles
5. **Set up monitoring and alerting** (Datadog, New Relic, Sentry)
6. **Implement log aggregation** (ELK stack, CloudWatch) for access logs
7. **Run behind a WAF** (Cloudflare, AWS WAF)
8. **Regular penetration testing** by a qualified security firm
9. **Implement data backup and disaster recovery** procedures
10. **Review and comply** with local health data regulations (HIPAA, GDPR, DPDP Act)

---

## Reporting Vulnerabilities

If you discover a security vulnerability, please report it responsibly.
Do NOT open a public GitHub issue. Instead, contact the maintainers directly.
