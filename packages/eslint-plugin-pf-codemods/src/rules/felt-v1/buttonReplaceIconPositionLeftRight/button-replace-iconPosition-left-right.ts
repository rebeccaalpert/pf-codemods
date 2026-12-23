import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute, getAttributeValue } from "../../helpers";

const valueMap: Record<string, string> = { left: "start", right: "end" };
const message = `iconPosition values "left" and "right" are not supported on Button. Use "start" and "end".`;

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

        const iconPositionProp = getAttribute(opening, "iconPosition");
        if (!iconPositionProp) {
          return;
        }

        const resolved = getAttributeValue(context, iconPositionProp.value);
        if (resolved.type !== "string" || !(resolved.value in valueMap)) {
          return;
        }

        const newValue = valueMap[resolved.value];

        context.report({
          node,
          message,
          fix(fixer) {
            // Replace the whole attribute rather than the node the value
            // originates from, so that a shared variable (e.g.
            // `const pos = "left"`) is never rewritten, and so that
            // expression-container values (iconPosition={"left"}) are fixed
            // as well.
            return fixer.replaceText(
              iconPositionProp,
              `iconPosition="${newValue}"`
            );
          },
        });
      },
    };
  },
};
