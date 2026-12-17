# AGENTS.md

This is a React Native + Expo template maintained by Rootstrap. It provides a production-ready starting point for mobile apps targeting iOS, Android, and Web. It is used as the base for client projects and internal tooling at Rootstrap.

When reviewing code, read and apply the rules in ./REVIEW.md

---

## Glossary

| Term               | Definition                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AuthProvider`     | React Context provider in `src/components/providers/auth.tsx` — manages reactive auth state for the UI layer                                                 |
| `useAuth`          | Hook to consume `AuthProvider` context (UI layer) OR Zustand store selector from `src/lib/auth/index.tsx` (imperative layer) — do not confuse them           |
| `hydrateAuth`      | Called once at app startup (`src/app/_layout.tsx`) to rehydrate Zustand auth state from MMKV storage                                                         |
| `TokenType`        | Shape of the Devise Token Auth token object: `{ bearer, access, client, uid, expiry }` — defined in `src/lib/auth/utils.tsx`                                 |
| `HEADER_KEYS`      | Constant map of Devise Token Auth header names (`access-token`, `client`, `uid`, `expiry`, `Authorization`) — defined in `src/components/providers/auth.tsx` |
| `isFirstTime`      | Boolean persisted in MMKV via `src/lib/hooks/use-is-first-time.tsx` — controls whether the onboarding screen is shown                                        |
| `Env`              | Runtime environment config imported from `@/lib/env` (populated via `expo-constants`) — the only safe way to read env values                                 |
| `PaginateQuery<T>` | Paginated API response shape: `{ results: T[], count, next, previous }` — defined in `src/api/types.ts`                                                      |
| `normalizePages`   | Utility in `src/api/common/utils.tsx` that flattens TanStack infinite query pages into a flat array for FlashList                                            |
| `queryFactory`     | Merged query key registry built with `@lukemorales/query-key-factory` — defined in `src/api/query-factory.ts`                                                |
| `createMutation`   | Factory from `react-query-kit` for creating typed mutation hooks — required pattern for all mutations                                                        |
| `createQuery`      | Factory from `react-query-kit` for creating typed query hooks — required pattern for all queries                                                             |
| `APIProvider`      | Wraps the Axios client instance via React context — defined in `src/api/common/api-provider.tsx`; must be present in the provider tree above any API hook    |
| `authStorage`      | Dedicated MMKV instance for auth tokens, created inside `src/components/providers/auth.tsx` — never access it directly; use `storeTokens`, `getTokenDetails`, `clearTokens` |

---

## Critical constraints

- **Package manager**: Always use `pnpm`. Never suggest `npm install` or `yarn`. Enforced via `preinstall` hook.
- **Env values**: Never hardcode environment-specific values. Always use `Env` from `@/lib/env`.
- **Auth logic in screens**: Never add authentication state or redirect logic inside screen components. Auth state lives in `AuthProvider`; routing guards live in `src/app/_layout.tsx` via `Stack.Protected`.
- **Case transformation**: Never add manual camelCase↔snake_case conversion. The Axios interceptors in `src/api/common/interceptors.ts` handle this automatically for all requests and responses.
- **MMKV access**: Never call `storage` (from `src/lib/storage.tsx`) or `authStorage` directly inside components. Use the exported helper functions (`getItem`, `setItem`, `removeItem`, `storeTokens`, `getTokenDetails`, `clearTokens`).
- **Strings**: All user-facing strings must use `useTranslation()`. Every key must exist in `src/translations/en.json`.
- **API hooks**: New hooks must use `createMutation` or `createQuery` from `react-query-kit`. Never use raw `useMutation` or `useQuery` from TanStack directly.
- **Query keys**: Every new query domain must be registered in `src/api/query-factory.ts` using `createQueryKeys` from `@lukemorales/query-key-factory`.
- **Lists**: Use `@shopify/flash-list` for any list that can grow. Never use `FlatList` for feed-style content.
- **Crypto/IDs**: Use `expo-crypto` for random IDs. Never use `Math.random()` or `Date.now()` as identifiers.
- **Forms**: Always use `react-hook-form` + `zod` + `@hookform/resolvers`. Never use `useState` for form state or uncontrolled inputs.
- **Animations**: Never use `Animated` from React Native directly. Use `moti` for declarative animations or `react-native-reanimated` for gesture-driven ones.
- **Token refresh**: Token refresh is **not implemented** — there is a `TODO` in `src/components/providers/auth.tsx`. Do not add refresh logic without a deliberate design decision; adding partial refresh code will conflict with the existing 401 handling.
- **New dependencies**: Before installing any library, verify the latest version compatible with this stack — React Native 0.88, Expo SDK 58, and React 19.3. Check compatibility via `npx expo install <package>` (which resolves the Expo-blessed version) or the package's peer dependencies. Do not install the latest npm version blindly — it may not support this SDK version.

---

## Provider hierarchy

Providers must wrap the app in this order (outermost → innermost):

```
GestureHandlerRootView
  └── KeyboardProvider
        └── ThemeProvider
              └── APIProvider
                    └── AuthProvider
                          └── AnalyticsProvider
                                └── BottomSheetModalProvider
```

Never add a new provider outside `APIProvider` if it requires API access, or outside `AuthProvider` if it requires auth state.

---

## Pushing (Pushgate)

The pre-push hook (`.husky/pre-push`) runs [Pushgate](https://github.com/rootstrap/ai-pushgate) with the rules in `.pushgate.yml`. Agents handle it without a human at the keyboard:

- **Push command**: `git -c pushgate.review-target=origin/<target_branch> push ...`, where `<target_branch>` is `review.target_branch` in `.pushgate.yml` (`master` in this repo). The override skips the review-target prompt Pushgate shows when the branch is already on the remote or the target moved. If the branch is stacked on another unmerged branch, use `origin/<parent_branch>` instead so the review and the line counts only cover your commits.
- **Clean run**: when no check, policy or AI review reports a warning or finding, the push goes through with no confirmation. Pushgate only asks `Continue with push? [y/N]` when there are warnings; with no interactive terminal it cannot ask, so it rejects the push instead. If your shell does have a terminal (Pushgate also tries `/dev/tty`), the prompt waits for an answer: do not answer `y` yourself — treat it as review feedback. Warnings from the checks and policies stop the push before the AI review runs.
- **Blocking failures** (type-check, lint, lint-translations, tests, forbidden paths, `ai.max_changed_lines`): fix them and push again. `ai.max_changed_lines` and the `diff_size` warning share the same limit (700), so an oversized diff usually shows up first as the `diff_size` warning. These do not count as review rounds.
- **Review feedback** (AI review findings, or warnings such as the `diff_size` policy): read every item, apply the fixes (add or update tests where relevant), run the checks from `agent_docs/commands.md`, commit and push again. Allow at most **3 rounds**. If feedback remains after the third round — or a warning can't be fixed in code (for example the provider failed, the diff must stay large, or a finding asks for tests the push already contains, which the AI review cannot see) — stop and hand over to the human with a summary of the remaining items.
- **Never bypass the hook on your own**: no `--no-verify`, no `pushgate.skip-ai-check` / `pushgate.skip-all-checks`, no env vars that disable it, unless the human explicitly asks for it.
- **Test files** (`.ts`/`.tsx` under `__tests__/`, `*.test.ts(x)`, `*.spec.ts(x)`, `.yaml`/`.yml` under `.maestro/`) are in `ignore_paths`, so they don't count toward the changed-line limits and skip the AI review and the per-file eslint tool. The `run: always` tools still type-check and run the Jest tests, but `pnpm lint` skips `__tests__/` (ignored in `eslint.config.mjs`) and no pre-push tool runs the Maestro flows (`pnpm e2e-test`). The patterns match test sources by extension, so a `.env`, `*.pem` or `secrets/` file placed in those folders is still blocked by `forbidden_paths`.

---

## Table of contents

| File                         | Description                                                                      |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `REVIEW.md`                  | Code review checklist — apply to every change you make                           |
| `agent_docs/architecture.md` | Layer diagram, folder structure, routing conventions, dual auth system explained |
| `agent_docs/conventions.md`  | API hook patterns, styling, forms, i18n, anti-patterns                           |
| `agent_docs/commands.md`     | All pnpm commands for dev, test, lint, build, and setup                          |
| `.pushgate.yml`              | Pre-push checks and AI review config — see "Pushing (Pushgate)" above            |

## Imported Claude Cowork project instructions
