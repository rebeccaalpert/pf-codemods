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
  'size values "sm" and "lg" are now "small" and "large" on FeltButton. Use FeltButtonSize.small and FeltButtonSize.large.';

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: { fixable: "code" },
  create: function (context: Rule.RuleContext) {
    const packageName = "@rh-felt/react-core";
    const { imports } = getFromPackage(context, packageName);
    const feltButtonImport = imports.find(
      (specifier) => specifier.imported.name === "FeltButton"
    );

    if (!feltButtonImport) {
      return {};
    }

    let needsSizeEnum = false;

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== feltButtonImport.local.name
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
              `size={FeltButtonSize.${newSize}}`
            );
          },
        });
      },
      "Program:exit"() {
        if (!needsSizeEnum) {
          return;
        }
        const importDeclaration = (feltButtonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            "FeltButtonSize",
          ]);
        }
      },
    };
  },
};
