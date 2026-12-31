## Summary
<!-- Briefly describe what changed and why. -->

## Verification Checklist
- [ ] `blood check` passes across the workspace
- [ ] `blood lint packages/<name>` reports `0 lint findings`
- [ ] `blood test` passes (`0 failed`, `0 refused`)
- [ ] `wasm32-unknown-unknown --release` build checked (for `caps: []` packages)
- [ ] No duplicate helpers with Blood `std.*` or existing `heme` packages
- [ ] README / benchmark notes updated honestly
