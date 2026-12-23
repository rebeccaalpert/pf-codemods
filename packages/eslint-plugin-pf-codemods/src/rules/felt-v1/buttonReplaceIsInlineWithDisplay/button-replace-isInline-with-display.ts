import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureImports,
} from "../../helpers";
import { ImportSpecifierWithParent } from "../../helpers/interfaces";

const message =
  "isInline prop is no longer supported on Button. Use display={ButtonDisplay.inline} instead.";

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

    let needsDisplayEnum = false;

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const isInlineProp = getAttribute(opening, "isInline");
        if (!isInlineProp) {
          return;
        }

        let boolValue: boolean | undefined;
        if (isInlineProp.value === null) {
          boolValue = true;
        } else {
          const resolved = getAttributeValue(context, isInlineProp.value);
          boolValue =
            resolved.type === "Literal" && typeof resolved.value === "boolean"
              ? resolved.value
              : undefined;
        }

        const displayAlreadySet = getAttribute(opening, "display");
        const shouldReplace = boolValue === true && !displayAlreadySet;
        const shouldRemove =
          boolValue === false || (boolValue === true && !!displayAlreadySet);

        if (shouldReplace) {
          needsDisplayEnum = true;
        }

        context.report({
          node,
          message,
          fix(fixer) {
            if (shouldReplace) {
              return fixer.replaceText(
                isInlineProp,
                "display={ButtonDisplay.inline}"
              );
            }
            if (shouldRemove) {
              const prevToken = context.sourceCode.getTokenBefore(isInlineProp);
              const start = prevToken
                ? prevToken.range[1]
                : isInlineProp.range![0];
              return fixer.removeRange([start, isInlineProp.range![1]]);
            }
            return null;
          },
        });
      },
      "Program:exit"() {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a `ButtonDisplay.` reference while this import fix was
        // deferred (insertions at the same import conflict per pass), so
        // fall back to scanning the source text as well.
        const enumReferenced = context.sourceCode
          .getText()
          .includes("ButtonDisplay.");
        if (!needsDisplayEnum && !enumReferenced) {
          return;
        }
        const importDeclaration = (buttonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            "ButtonDisplay",
          ]);
        }
      },
    };
  },
};
