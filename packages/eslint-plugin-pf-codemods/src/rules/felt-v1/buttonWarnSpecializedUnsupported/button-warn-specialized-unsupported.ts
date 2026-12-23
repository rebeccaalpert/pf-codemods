import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getFromPackage, getAttribute, getAttributeValue } from "../../helpers";

const specializedProps = [
  "isFavorite",
  "isFavorited",
  "isSettings",
  "isHamburger",
  "hamburgerVariant",
  "countOptions",
  "isDocked",
  "isExpanded",
  "state",
];
const specializedVariants = ["stateful"];
const message =
  "This Button feature (favorite, settings, hamburger, stateful, count, docked, or expanded) is not supported on Button. Migrate it manually.";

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

        const hasSpecializedProp = specializedProps.some((prop) =>
          getAttribute(opening, prop)
        );

        const variantProp = getAttribute(opening, "variant");
        const variantIsSpecialized =
          !!variantProp &&
          (() => {
            const resolved = getAttributeValue(context, variantProp.value);
            return (
              resolved.type === "string" &&
              specializedVariants.includes(resolved.value)
            );
          })();

        if (hasSpecializedProp || variantIsSpecialized) {
          context.report({ node, message });
        }
      },
    };
  },
};
