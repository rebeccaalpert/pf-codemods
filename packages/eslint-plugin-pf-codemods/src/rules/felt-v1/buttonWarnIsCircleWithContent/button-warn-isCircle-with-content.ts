import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute, isIconOnlyButton } from "../../helpers";

const message =
  "This Button has isCircle but is not icon-only. Felt renders icon-only Buttons round automatically, so a Button with content will change shape once isCircle is removed. Review this usage manually.";

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: {},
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

        if (!getAttribute(opening, "isCircle")) {
          return;
        }

        // Icon-only Buttons are rendered round automatically, so removing
        // isCircle from them is a clean migration. Buttons with content
        // beyond an icon will change shape and need a manual decision.
        if (isIconOnlyButton(context, node)) {
          return;
        }

        context.report({ node, message });
      },
    };
  },
};
