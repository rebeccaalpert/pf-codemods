import { Rule } from "eslint";
import { ExportNamedDeclaration, ImportDeclaration, Literal } from "estree-jsx";
import { pfPackageMatches } from "../../helpers";

const oldPackage = "@patternfly/react-core";
const newPackage = "@rh-felt/react-core";
const message = `Felt replaces ${oldPackage}. Update imports to use "${newPackage}" instead.`;

// Runs as a setup rule (before the other felt-v1 rules) so that, when run
// with --fix, the remaining Felt codemods see the rewritten imports in the
// same run and can migrate the newly imported components.
module.exports = {
  meta: { fixable: "code" },
  create: function (context: Rule.RuleContext) {
    const checkSource = (sourceNode?: Literal | null) => {
      const source = sourceNode?.value;
      if (
        !sourceNode ||
        typeof source !== "string" ||
        !pfPackageMatches(oldPackage, source)
      ) {
        return;
      }
      context.report({
        node: sourceNode,
        message,
        fix(fixer) {
          const newSource = source.replace(
            /^@patternfly\/react-core/,
            newPackage
          );
          return fixer.replaceText(sourceNode, `"${newSource}"`);
        },
      });
    };

    return {
      ImportDeclaration(node: ImportDeclaration) {
        checkSource(node.source);
      },
      ExportNamedDeclaration(node: ExportNamedDeclaration) {
        checkSource(node.source);
      },
    };
  },
};
