import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  isIconOnlyButton,
} from "../../helpers";

const message =
  "This Button is icon-only and has no accessible name. Icon-only Buttons are rendered round in Felt; give them an accessible name via aria-label or aria-labelledby.";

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

    const attributeProvidesName = (
      attribute: ReturnType<typeof getAttribute>
    ) => {
      if (!attribute || attribute.value === null) {
        // Bare attribute — no usable value.
        return false;
      }
      const value = attribute.value;
      const expression =
        value.type === "JSXExpressionContainer" ? value.expression : value;
      if (expression.type === "JSXEmptyExpression") {
        return false;
      }
      if (expression.type === "Identifier" && expression.name === "undefined") {
        return false;
      }
      if (expression.type === "Literal" && expression.value == null) {
        return false;
      }
      const resolved = getAttributeValue(context, value);
      if (resolved.type === "string") {
        return resolved.value.trim() !== "";
      }
      // Non-static values (member expressions, identifiers we can't resolve)
      // get the benefit of the doubt; only statically-empty names warn.
      return true;
    };

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        if (!isIconOnlyButton(context, node)) {
          return;
        }

        const hasAccessibleName =
          attributeProvidesName(getAttribute(opening, "aria-label")) ||
          attributeProvidesName(getAttribute(opening, "aria-labelledby"));

        if (!hasAccessibleName) {
          context.report({ node, message });
        }
      },
    };
  },
};
