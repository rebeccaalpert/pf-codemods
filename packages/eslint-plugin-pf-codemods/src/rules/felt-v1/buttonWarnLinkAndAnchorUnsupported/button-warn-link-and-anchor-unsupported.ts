import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute, getAttributeValue } from "../../helpers";

const message =
  'Button is an action button and does not support link/anchor behavior (component or href). Use a Felt link or CTA component instead.';

// Values that still render the default button (or an equivalent non-anchor)
// and therefore don't indicate link/anchor behavior.
const nonAnchorComponents = ["button", "span"];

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

        const hasHref = !!getAttribute(opening, "href");
        let indicatesAnchorBehavior = hasHref;

        const componentProp = getAttribute(opening, "component");
        if (componentProp) {
          if (componentProp.value === null) {
            // Bare component attribute — non-default, flag it.
            indicatesAnchorBehavior = true;
          } else {
            const value = componentProp.value;
            const expression =
              value.type === "JSXExpressionContainer" ? value.expression : value;
            if (expression.type === "JSXEmptyExpression") {
              // component={} — falls back to the default button rendering.
            } else if (
              expression.type === "Identifier" &&
              expression.name === "undefined"
            ) {
              // component={undefined} — falls back to the default button
              // rendering.
            } else if (expression.type === "Literal" && expression.value == null) {
              // component={null} — falls back to the default button rendering.
            } else {
              const resolved = getAttributeValue(context, value);
              if (resolved.type === "string") {
                indicatesAnchorBehavior ||= !nonAnchorComponents.includes(
                  resolved.value
                );
              } else {
                // Non-static value — may be a link component.
                indicatesAnchorBehavior = true;
              }
            }
          }
        }

        if (indicatesAnchorBehavior) {
          context.report({ node, message });
        }
      },
    };
  },
};
