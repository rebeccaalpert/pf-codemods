import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute } from "../../helpers";

const message =
  'FeltButton is an action button and does not support link/anchor behavior (component or href). Use a Felt link or CTA component instead.';

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: {},
  create: function (context: Rule.RuleContext) {
    const { imports } = getFromPackage(context, "@rh-felt/react-core");
    const feltButtonImport = imports.find(
      (specifier) => specifier.imported.name === "FeltButton"
    );

    if (!feltButtonImport) {
      return {};
    }

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== feltButtonImport.local.name
        ) {
          return;
        }

        const hasComponent = !!getAttribute(opening, "component");
        const hasHref = !!getAttribute(opening, "href");

        if (hasComponent || hasHref) {
          context.report({ node, message });
        }
      },
    };
  },
};
