import { Rule, Scope } from "eslint";
import { ImportDeclaration } from "estree-jsx";
import { ensureImports, getFromPackage, pfPackageMatches } from "./index";
import { ImportSpecifierWithParent } from "./interfaces";

/** Finds a module-level variable binding by name, if one exists. */
function findModuleBinding(
  context: Rule.RuleContext,
  name: string
): Scope.Variable | undefined {
  const globalScope = context.sourceCode.scopeManager?.globalScope;
  const scopes = [globalScope, ...(globalScope?.childScopes ?? [])];
  for (const scope of scopes) {
    const variable = scope?.set?.get(name);
    if (variable) {
      return variable;
    }
  }
  return undefined;
}

/**
 * Ensures the given enum names (e.g. ButtonDisplay, ButtonStatus) can be
 * referenced in the current file.
 *
 * Unlike calling ensureImports directly on the Button import's declaration,
 * this prefers adding the enums to an import declaration from the package
 * root — component subpath modules may not re-export the enums. When no root
 * import exists, a new one is created rather than inserting into a subpath.
 *
 * Names are skipped when they are already imported from the package, or when
 * adding them would collide with an existing module-level binding of the
 * same name (e.g. a local variable or an import from another package).
 */
export function ensureEnumImports(
  context: Rule.RuleContext,
  buttonImport: ImportSpecifierWithParent,
  packageName: string,
  enumNames: string[]
) {
  const { imports } = getFromPackage(context, packageName);
  const alreadyImported = new Set(imports.map((imp) => imp.imported.name));

  const missing = enumNames.filter((name) => {
    if (alreadyImported.has(name)) {
      return false;
    }
    const binding = findModuleBinding(context, name);
    if (!binding) {
      return true;
    }
    // Only safe to add when every definition of this name is an import from
    // the target package (so the enum resolves to it). A local declaration
    // or an import from another package of the same name would collide with
    // a new import, so leave those for manual resolution.
    return binding.defs.some(
      (def) =>
        def.type === "ImportBinding" &&
        pfPackageMatches(
          packageName,
          (def.parent as ImportDeclaration)?.source?.value
        )
    );
  });

  if (!missing.length) {
    return;
  }

  const rootImport = context.sourceCode.ast.body.find(
    (node): node is ImportDeclaration =>
      node.type === "ImportDeclaration" && node.source.value === packageName
  );

  if (rootImport) {
    ensureImports(context, rootImport, packageName, missing);
    return;
  }

  // No package-root import exists; add a new one next to the Button import
  // instead of inserting into the subpath declaration the Button came from.
  const buttonImportDeclaration = buttonImport.parent as ImportDeclaration;
  if (!buttonImportDeclaration) {
    return;
  }
  context.report({
    node: buttonImportDeclaration,
    message: `add missing imports ${missing.join(", ")} from ${packageName}`,
    fix(fixer) {
      return fixer.insertTextBefore(
        buttonImportDeclaration,
        `import { ${missing.join(", ")} } from "${packageName}";\n`
      );
    },
  });
}
