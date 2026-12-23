import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureImports,
} from "../../helpers";
import { ImportSpecifierWithParent } from "../../helpers/interfaces";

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

    let needsSizeEnum = false;

    return {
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
              `size={ButtonSize.${newSize}}`
            );
          },
        });
      },
      "Program:exit"() {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a `ButtonSize.` reference while this import fix was
        // deferred (insertions at the same import conflict per pass), so
        // fall back to scanning the source text as well.
        const enumReferenced = context.sourceCode
          .getText()
          .includes("ButtonSize.");
        if (!needsSizeEnum && !enumReferenced) {
          return;
        }
        const importDeclaration = (buttonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            "ButtonSize",
          ]);
        }
      },
    };
  },
};
