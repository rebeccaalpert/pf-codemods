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
  "The isDanger prop is now expressed via status={ButtonStatus.danger} on Button.";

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

    let needsStatusEnum = false;

    return {
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const isDangerProp = getAttribute(opening, "isDanger");
        if (!isDangerProp) {
          return;
        }

        // Resolve the boolean value: bare `isDanger` is true; `isDanger={true|false}`
        // resolves to the literal; anything non-static (e.g. a member expression)
        // is left for manual migration (report only, no fix).
        let boolValue: boolean | undefined;
        if (isDangerProp.value === null) {
          boolValue = true;
        } else {
          const resolved = getAttributeValue(context, isDangerProp.value);
          boolValue =
            resolved.type === "Literal" && typeof resolved.value === "boolean"
              ? resolved.value
              : undefined;
        }

        const statusAlreadySet = getAttribute(opening, "status");
        const shouldReplace = boolValue === true && !statusAlreadySet;
        const shouldRemove =
          boolValue === false || (boolValue === true && !!statusAlreadySet);

        if (shouldReplace) {
          needsStatusEnum = true;
        }

        context.report({
          node,
          message,
          fix(fixer) {
            if (shouldReplace) {
              return fixer.replaceText(
                isDangerProp,
                "status={ButtonStatus.danger}"
              );
            }
            if (shouldRemove) {
              const prevToken = context.sourceCode.getTokenBefore(isDangerProp);
              const start = prevToken
                ? prevToken.range[1]
                : isDangerProp.range![0];
              return fixer.removeRange([start, isDangerProp.range![1]]);
            }
            // Non-static value — report only.
            return null;
          },
        });
      },
      "Program:exit"() {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a `ButtonStatus.` reference while this import fix was
        // deferred (insertions at the same import conflict per pass), so
        // fall back to scanning the source text as well.
        const enumReferenced = context.sourceCode
          .getText()
          .includes("ButtonStatus.");
        if (!needsStatusEnum && !enumReferenced) {
          return;
        }
        const importDeclaration = (buttonImport as ImportSpecifierWithParent)
          .parent;
        if (importDeclaration) {
          ensureImports(context, importDeclaration, packageName, [
            "ButtonStatus",
          ]);
        }
      },
    };
  },
};
