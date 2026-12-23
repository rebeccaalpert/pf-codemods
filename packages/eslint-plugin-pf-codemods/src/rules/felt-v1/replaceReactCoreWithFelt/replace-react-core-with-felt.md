### replace-react-core-with-felt

Felt replaces `@patternfly/react-core`. Update imports to use `"@rh-felt/react-core"` instead. Subpath imports (e.g. `/dist/esm/components/...`) are rewritten to the equivalent Felt subpath. This rule runs before the other Felt codemods, so with `--fix` the imported components can be migrated in the same run.

#### Examples

In:

```jsx
%inputExample%
```

Out:

```jsx
%outputExample%
```
