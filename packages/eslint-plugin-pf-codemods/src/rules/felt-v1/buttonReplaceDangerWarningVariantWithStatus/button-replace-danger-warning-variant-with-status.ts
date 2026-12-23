import { Rule } from "eslint";
import { JSXAttribute, JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const statusByVariant: Record<string, string> = {
  danger: "danger",
  warning: "warning",
};
const message =
  'The "danger" and "warning" variants are now expressed via the status prop (ButtonStatus) on Button.';
const conflictMessage =
  'The "warning" variant maps to status={ButtonStatus.warning}, which conflicts with the isDanger prop (status={ButtonStatus.danger}) on this Button. Migrate this Button manually.';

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

        const variantProp = getAttribute(opening, "variant");
        if (!variantProp) {
          return;
        }

        const resolved = getAttributeValue(context, variantProp.value);
        if (
          resolved.type !== "string" ||
          !(resolved.value in statusByVariant)
        ) {
          return;
        }

        const status = statusByVariant[resolved.value];
        const statusAlreadySet = getAttribute(opening, "status");

        if (statusAlreadySet) {
          // The author's status value wins — just remove the variant.
          context.report({
            node,
            message,
            fix: removeAttribute(variantProp),
          });
          return;
        }

        // button-replace-isDanger-with-status also writes status; when the
        // values would agree (variant="danger" + isDanger) it removes its
        // prop and this rule writes status, but when they conflict
        // (variant="warning" + isDanger) neither rule autofixes.
        const isDangerProp = getAttribute(opening, "isDanger");
        if (status === "warning" && resolvesToTrue(isDangerProp)) {
          context.report({ node, message: conflictMessage });
          return;
        }

        needsStatusEnum = true;
        context.report({
          node,
          message,
          fix(fixer) {
            return fixer.replaceText(
              variantProp,
              `status={${buttonStatusName}.${status}}`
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
