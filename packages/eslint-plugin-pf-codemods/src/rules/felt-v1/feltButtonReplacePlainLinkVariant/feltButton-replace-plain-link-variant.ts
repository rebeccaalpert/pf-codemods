import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureImports,
} from "../../helpers";
import { ImportSpecifierWithParent } from "../../helpers/interfaces";

const plainMessage =
  'The "plain" variant is now "ghost" on FeltButton. Use variant={FeltButtonVariant.ghost}.';
const linkMessage =
  'The "link" variant is now expressed with display={FeltButtonDisplay.inline} on FeltButton.';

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

    const neededImports = new Set<string>();

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== feltButtonImport.local.name
        ) {
          return;
        }

        const variantProp = getAttribute(opening, "variant");
        if (!variantProp) {
          return;
        }

        const resolved = getAttributeValue(context, variantProp.value);
        if (resolved.type !== "string") {
          return;
        }

        if (resolved.value === "plain") {
          neededImports.add("FeltButtonVariant");
          context.report({
            node,
            message: plainMessage,
            fix: (fixer) =>
              fixer.replaceText(
                variantProp,
                "variant={FeltButtonVariant.ghost}"
              ),
          });
        } else if (resolved.value === "link") {
          // Only rewrite when the button is not already an anchor; those are
          // flagged by feltButton-warn-link-and-anchor-unsupported.
          if (getAttribute(opening, "component") || getAttribute(opening, "href")) {
            return;
          }
          const displayAlreadySet = getAttribute(opening, "display");
          if (!displayAlreadySet) {
            neededImports.add("FeltButtonDisplay");
          }
          context.report({
            node,
            message: linkMessage,
            fix(fixer) {
              if (!displayAlreadySet) {
                return fixer.replaceText(
                  variantProp,
                  "display={FeltButtonDisplay.inline}"
                );
              }
              const prevToken = context.sourceCode.getTokenBefore(variantProp);
              const start = prevToken ? prevToken.range[1] : variantProp.range![0];
              return fixer.removeRange([start, variantProp.range![1]]);
            },
          });
        }
      },
      "Program:exit"() {
        if (neededImports.size === 0) {
          return;
        }
        const importDeclaration = (feltButtonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            ...neededImports,
          ]);
        }
      },
    };
  },
};
