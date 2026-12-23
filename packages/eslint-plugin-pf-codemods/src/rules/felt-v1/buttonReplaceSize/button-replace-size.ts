import { Rule } from "eslint";
import { JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const sizeMap: Record<string, string> = { sm: "small", lg: "large" };
const message =
  'size values "sm" and "lg" are now "small" and "large" on Button. Use ButtonSize.small and ButtonSize.large.';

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

    // When the enum is imported under an alias, emit the alias' local name.
    const sizeImport = imports.find(
      (specifier) => specifier.imported.name === "ButtonSize"
    );
    const buttonSizeName = sizeImport?.local.name ?? "ButtonSize";

    let needsSizeEnum = false;
    let sizeEnumReferenced = false;

    return {
      MemberExpression(node: MemberExpression) {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a reference while this rule's import fix was deferred
        // (insertions at the same import conflict per pass), so fall back to
        // scanning the AST for enum references as well.
        if (
          node.object.type === "Identifier" &&
          node.object.name === buttonSizeName
        ) {
          sizeEnumReferenced = true;
        }
      },
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const sizeProp = getAttribute(opening, "size");
        if (!sizeProp) {
          return;
        }

        const resolved = getAttributeValue(context, sizeProp.value);
        if (resolved.type !== "string" || !(resolved.value in sizeMap)) {
          return;
        }

        needsSizeEnum = true;
        const newSize = sizeMap[resolved.value];
        context.report({
          node,
          message,
          fix(fixer) {
            return fixer.replaceText(
              sizeProp,
              `size={${buttonSizeName}.${newSize}}`
            );
          },
        });
      },
      "Program:exit"() {
        if (!needsSizeEnum && !sizeEnumReferenced) {
          return;
        }
        ensureEnumImports(context, buttonImport, packageName, [
          "ButtonSize",
        ]);
      },
    };
  },
};
