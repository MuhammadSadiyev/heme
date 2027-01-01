# Live External Service Integration Tests (`services_ci`)

Kept outside the root `workspace.blood` so all `packages/*` and `v2/*` modules remain 100% pure Blood zero-FFI.

`.github/workflows/services-ci.yml` assembles an isolated workspace under `/tmp/heme-services-ci/` combining:
- `integration/services/` (`sql.pg`, `pg`, `redis`, `s3.sigv4`, `crypto.awslc`, `tls.awslc`)
- `v2/data`, `v2/auth`, `v2/ops`
- Their 9 zero-dep pure-Blood `packages/*` (`paginate`, `kdf`, `password`, `totp`, `oauth`, `session`, `queue`, `webhook`, `template`)

and runs them live against `postgres:16`, `redis:7`, and `minio/minio` service containers.
