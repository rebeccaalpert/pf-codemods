import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureImports,
} from "../../helpers";
import { ImportSpecifierWithParent } from "../../helpers/interfaces";

const statusByVariant: Record<string, string> = {
  danger: "danger",
  warning: "warning",
};
const message =
  'The "danger" and "warning" variants are now expressed via the status prop (ButtonStatus) on Button.';

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: { fixable: "code" },
  create: function (context: Rule.RuleContext) {
    const packageName = "@rh-felt/react-core";
    const { imports } = getFromPackage(context, packageName);
    const buttonImport = imports.find(
      (specifier) => specifier.imported.name === "Button"
    );

    if (!buttonImport) {
      return {};
    }

    let needsStatusEnum = false;

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const variantProp = getAttribute(opening, "variant");
        if (!variantProp) {
          return;
        }

        const resolved = getAttributeValue(context, variantProp.value);
        if (
          resolved.type !== "string" ||
          !(resolved.value in statusByVariant)
        ) {
          return;
        }

        const status = statusByVariant[resolved.value];
        const willAddStatus = !getAttribute(opening, "status");
        if (willAddStatus) {
          needsStatusEnum = true;
        }
        context.report({
          node,
          message,
          fix(fixer) {
            if (willAddStatus) {
              return fixer.replaceText(
                variantProp,
                `status={ButtonStatus.${status}}`
              );
            }
            const prevToken = context.sourceCode.getTokenBefore(variantProp);
            const start = prevToken
              ? prevToken.range[1]
              : variantProp.range![0];
            return fixer.removeRange([start, variantProp.range![1]]);
          },
        });
      },
      "Program:exit"() {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a `ButtonStatus.` reference while this import fix was
        // deferred (insertions at the same import conflict per pass), so
        // fall back to scanning the source text as well.
        const enumReferenced = context.sourceCode
          .getText()
          .includes("ButtonStatus.");
        if (!needsStatusEnum && !enumReferenced) {
          return;
        }
        const importDeclaration = (buttonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            "ButtonStatus",
          ]);
        }
      },
    };
  },
};
