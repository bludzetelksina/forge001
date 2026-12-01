## Technical details
- Stdin: Developer panel gets a textarea bound to the existing `stdin` state (already sent to Paiza `input`); persist to `localStorage` key `forge:stdin:<projectId>`, load in `useEffect`.
- README excerpt: dashboard query reads README.md content from `project_files` for listed projects; strip markdown, ~140 chars.
- Migration (additive): `projects.tags text[] not null default '{}'` + GIN index; `public.shares_project_with(uuid)` SECURITY DEFINER (revoke anon/public, grant authenticated); drop `USING (true)` profiles select policy, add "self or collaborators".
- Tags normalized lowercase, max 8 per project, 24 chars each; filtering client-side.
- Mark security finding fixed after the migration applies; add changelog release entry.
