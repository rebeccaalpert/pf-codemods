import { Rule } from "eslint";
import { JSXAttribute, JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const message =
  "The isDanger prop is now expressed via status={ButtonStatus.danger} on Button.";
const conflictMessage =
  'The isDanger prop maps to status={ButtonStatus.danger}, which conflicts with the "warning" variant (status={ButtonStatus.warning}) on this Button. Migrate this Button manually.';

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
    const statusImport = imports.find(
      (specifier) => specifier.imported.name === "ButtonStatus"
    );
    const buttonStatusName = statusImport?.local.name ?? "ButtonStatus";

    let needsStatusEnum = false;
    let statusEnumReferenced = false;

    const resolvesToTrue = (attribute?: JSXAttribute) => {
      if (!attribute) {
        return false;
      }
      if (attribute.value === null) {
        return true;
      }
      const resolved = getAttributeValue(context, attribute.value);
      return resolved.type === "Literal" && resolved.value === true;
    };

    const removeAttribute = (attribute: JSXAttribute) => (
      fixer: Rule.RuleFixer
    ) => {
      const prevToken = context.sourceCode.getTokenBefore(attribute);
      const start = prevToken ? prevToken.range[1] : attribute.range![0];
      return fixer.removeRange([start, attribute.range![1]]);
    };

    return {
      MemberExpression(node: MemberExpression) {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a reference while this rule's import fix was deferred
        // (insertions at the same import conflict per pass), so fall back to
        // scanning the AST for enum references as well.
        if (
          node.object.type === "Identifier" &&
          node.object.name === buttonStatusName
        ) {
          statusEnumReferenced = true;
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

        if (boolValue === undefined) {
          // Non-static value — report only.
          context.report({ node, message });
          return;
        }

        const statusAlreadySet = getAttribute(opening, "status");

        if (boolValue === false || statusAlreadySet) {
          // No status value is needed from this prop — remove it.
          context.report({
            node,
            message,
            fix: removeAttribute(isDangerProp),
          });
          return;
        }

        // button-replace-danger-warning-variant-with-status also writes
        // status; when the values agree (variant="danger" + isDanger) it
        // writes status and this rule just removes isDanger, but when they
        // conflict (variant="warning" + isDanger) neither rule autofixes.
        const variantProp = getAttribute(opening, "variant");
        const variantResolved = variantProp
          ? getAttributeValue(context, variantProp.value)
          : undefined;

        if (variantResolved?.type === "string") {
          if (variantResolved.value === "warning") {
            context.report({ node, message: conflictMessage });
            return;
          }
          if (variantResolved.value === "danger") {
            // The variant rule writes status — just remove isDanger.
            context.report({
              node,
              message,
              fix: removeAttribute(isDangerProp),
            });
            return;
          }
        }

        needsStatusEnum = true;
        context.report({
          node,
          message,
          fix(fixer) {
            return fixer.replaceText(
              isDangerProp,
              `status={${buttonStatusName}.danger}`
            );
          },
        });
      },
      "Program:exit"() {
        if (!needsStatusEnum && !statusEnumReferenced) {
          return;
        }
        ensureEnumImports(context, buttonImport, packageName, [
          "ButtonStatus",
        ]);
      },
    };
  },
};
