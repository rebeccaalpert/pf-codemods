import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute } from "../../helpers";

const message =
  "isCircle is no longer needed on Button. Icon-only buttons are rendered round automatically.";

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: { fixable: "code" },
  create: function (context: Rule.RuleContext) {
    const { imports } = getFromPackage(context, "@rh-felt/react-core");
    const buttonImport = imports.find(
      (specifier) => specifier.imported.name === "Button"
    );

    if (!buttonImport) {
      return {};
    }

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const isCircleProp = getAttribute(opening, "isCircle");
        if (!isCircleProp) {
          return;
        }

        context.report({
          node,
          message,
          fix(fixer) {
            // Remove the attribute together with the preceding whitespace so
            // the fixed tag doesn't keep a double space.
            const prevToken = context.sourceCode.getTokenBefore(isCircleProp);
            const start = prevToken
              ? prevToken.range[1]
              : isCircleProp.range![0];
            return fixer.removeRange([start, isCircleProp.range![1]]);
          },
        });
      },
    };
  },
};
