# Git Workflow & Branch Protection Rules

## Branch Strategy

```
main (production)
  └─ Protected branch
     ├─ Requires pull request review
     ├─ Requires status checks to pass
     ├─ Requires branches to be up to date
     └─ Requires dismissal of stale reviews

develop (integration)
  └─ Protected branch
     ├─ Requires pull request review
     ├─ Requires status checks to pass
     └─ Requires branches to be up to date

feature/* (feature branches)
  └─ Unprotected
     └─ Direct commits allowed during development
```

## Branch Protection Rules Setup

### For Main Branch (`main`)

1. **Navigate to Repository Settings**
   - Go to: GitHub.com → Your Repository → Settings

2. **Access Branch Protection Rules**
   - Left sidebar → Branches → Branch protection rules → Add rule

3. **Configure Branch Pattern**
   ```
   Branch name pattern: main
   ```

4. **Enable Protection Rules**

   ✅ **Require a pull request before merging**
   - Require approvals: 2
   - Require review from code owners: Yes
   - Dismiss stale pull request approvals when new commits are pushed: Yes
   - Require approval of the most recent reviewable push: Yes

   ✅ **Require status checks to pass before merging**
   - Require branches to be up to date before merging: Yes
   - Required status checks:
     - `build` - GitHub Actions build job
     - `test` - Jest test suite (60%+ coverage)
     - `lint` - ESLint validation
     - `security` - Security scanning

   ✅ **Additional Restrictions**
   - Include administrators: Yes
   - Require conversation resolution before merging: Yes
   - Require code owner reviews: Yes
   - Restrict who can push to matching branches: No (allow admins)

### For Develop Branch (`develop`)

1. **Branch name pattern:**
   ```
   develop
   ```

2. **Configuration** (similar to main, but less strict)
   - Require a pull request before merging: Yes
   - Require approvals: 1
   - Require review from code owners: No
   - Require status checks to pass: Yes
   - Require branches to be up to date: Yes

### For Feature Branches (Optional)

1. **Branch name pattern:**
   ```
   feature/*
   ```

2. **Configuration** (minimal protection)
   - Require a pull request before merging: No (allow direct commits)
   - Dismiss stale pull request approvals: N/A
   - Require status checks: No

## GitHub CODEOWNERS File

Create `.github/CODEOWNERS` to define code ownership:

```
# Backend API
/backend/                          @dev-backend-team
/backend/src/api/                  @dev-backend-lead
/backend/src/auth/                 @dev-security-team

# Frontend
/frontend/                         @dev-frontend-team
/frontend/src/components/          @dev-frontend-lead

# DevOps & Infrastructure
/docker/                           @devops-team
/.github/workflows/                @devops-team
/infrastructure/                   @devops-infrastructure-lead
/scripts/                          @devops-team

# Tests
/tests/                            @qa-team

# Documentation
/docs/                             @tech-lead
README.md                          @tech-lead

# Root files
Dockerfile                         @devops-team
docker-compose*.yml                @devops-team
.gitignore                         @tech-lead
package.json                       @tech-lead
```

## GitHub Actions Status Checks

Configure required status checks in `.github/workflows/`:

1. **Build Job** (`ci-build.yml`)
   ```yaml
   - Runs: npm install && npm run build
   - Output: build/ directory
   ```

2. **Test Job** (`ci-test.yml`)
   ```yaml
   - Runs: npm test -- --coverage
   - Requirements: 60%+ coverage
   - Output: coverage report
   ```

3. **Lint Job** (`ci-lint.yml`)
   ```yaml
   - Runs: npm run lint
   - Requirements: No errors
   ```

4. **Security Job** (`ci-security.yml`)
   ```yaml
   - Runs: npm audit
   - Requirements: No vulnerabilities
   ```

## Commit Message Convention

### Format
```
type(scope): subject

body

footer
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style (no functional changes)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Test additions/changes
- `chore`: Build process, dependencies
- `ci`: CI/CD changes
- `infra`: Infrastructure changes
- `devops`: DevOps configuration

### Examples
```
feat(auth): add JWT token refresh mechanism
fix(api): resolve database connection pooling issue
docs(readme): update installation instructions
test(booking): add tests for cancellation workflow
chore(deps): upgrade express to 4.18.2
ci(github-actions): add security scanning
infra(terraform): create S3 bucket for backups
devops(docker): optimize multi-stage build
```

## Pull Request Process

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/description-of-feature
   ```

2. **Make Changes**
   ```bash
   git add .
   git commit -m "type(scope): commit message"
   ```

3. **Push to Remote**
   ```bash
   git push origin feature/description-of-feature
   ```

4. **Create Pull Request**
   - Title: Use same format as commits
   - Description: Fill out PR template completely
   - Assign reviewers from CODEOWNERS
   - Link related issues
   - Wait for status checks to pass

5. **Code Review**
   - Address reviewer feedback
   - Push additional commits for changes
   - Request re-review after updates

6. **Merge**
   - Squash commits for feature branches (keeps main history clean)
   - Use "Create a merge commit" for develop branches
   - Delete branch after merge

## Branch Naming Conventions

```
main/              # Production branch (protected)
develop/           # Integration branch (protected)
feature/*          # Feature development
bugfix/*           # Bug fixes
hotfix/*           # Production hotfixes
release/*          # Release preparation
docs/*             # Documentation updates
test/*             # Testing & experiments
```

### Examples
```
feature/user-authentication
feature/booking-cancellation
bugfix/database-connection-timeout
hotfix/security-vulnerability-patch
release/v1.0.0
docs/api-documentation
test/load-testing-kubernetes
```

## Reverting Changes

### Revert Last Commit (not pushed)
```bash
git reset --soft HEAD~1
```

### Revert Pushed Commit (safe)
```bash
git revert <commit-hash>
git push origin <branch-name>
```

### Force Reset (use with caution!)
```bash
git reset --hard <commit-hash>
git push origin <branch-name> --force
```

## Syncing Branches

### Update Local Branch with Upstream
```bash
git fetch origin
git rebase origin/develop
# or
git merge origin/develop
```

### Keep Fork in Sync
```bash
git remote add upstream <original-repo-url>
git fetch upstream
git rebase upstream/main
git push origin main --force
```

## Status Check Requirements

All PRs to `main` must pass:

| Check | Tool | Status | Requirement |
|-------|------|--------|-------------|
| **Build** | npm/webpack | ✅ Pass | Yes |
| **Tests** | Jest | ✅ Pass | Yes |
| **Coverage** | Codecov | ✅ 60%+ | Yes |
| **Lint** | ESLint | ✅ Pass | Yes |
| **Security** | npm audit | ✅ Pass | Yes |
| **Docker** | Docker build | ✅ Pass | No |
| **Terraform** | terraform plan | ✅ Pass | No |

---

**For questions or issues with branch protection rules, contact the DevOps team.**
